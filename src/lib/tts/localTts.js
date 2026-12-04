// Fachada da voz local (Kokoro-82M no navegador) da Apostila.
//
// Ciclo de vida:
//   1. `downloadTtsAssets()` — baixa modelo/voz/G2P (arquivos versionados
//      em public/tts-assets → IndexedDB), com progresso e 2 arquivos em
//      paralelo, com novas tentativas em falhas transitórias. O usuário
//      decide (botão no leitor). Ao fim, os motores são aquecidos em
//      segundo plano (o ORT busca seu runtime ~15 MB de ASSET_BASE; o
//      cache HTTP do navegador o mantém para a primeira síntese).
//   2. `generateWithLocalTts(text)` — se os assets já estão no dispositivo
//      (baixados agora ou numa visita anterior), sintetiza num WEB WORKER
//      (ttsWorker.js): o ORT-WASM e os ~170 MB do modelo ficam fora da
//      main thread, então a UI não congela durante os ~14 s de cada
//      trecho. Sem suporte a Worker (ou se o worker falhar), cai no
//      fallback da main thread (mesma lógica, via ttsCore). Caso ainda
//      não haja assets, devolve null na hora (o chamador usa o backend
//      ou a voz nativa).
//
// Este módulo NUNCA lança para o chamador: qualquer falha vira null, e o
// leitor da apostila mantém seu fallback existente.

import { ASSETS, assetUrl, TOTAL_ASSET_BYTES, formatBytes } from './assets.js';
import { getAssetBlob, putAssetBlob, deleteAssetBlob } from './idbStore.js';
import { ensureEngines, generateSamples, TTS_ASSET_ORDER, TTS_CORE_ASSETS } from './ttsCore.js';
import { wavBlob } from './wav.js';

let state = { status: 'idle', detail: '', progress: 0 };
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  for (const listener of listeners) {
    try {
      listener(snapshot());
    } catch {
      // ouvinte quebrado não afeta os demais
    }
  }
}

function snapshot() {
  return { ...state };
}

/** Assina mudanças de estado. Devolve a função de desinscrição. */
export function subscribeTts(listener) {
  listeners.add(listener);
  try {
    listener(snapshot());
  } catch {
    // ignore
  }
  return () => listeners.delete(listener);
}

/** Estado atual (cópia). */
export function getTtsState() {
  return snapshot();
}

/** Total de bytes que o download usa na primeira vez. */
export function ttsDownloadInfo() {
  return { totalBytes: TOTAL_ASSET_BYTES, label: formatBytes(TOTAL_ASSET_BYTES) };
}

// ── Download dos assets ────────────────────────────────────────────────

/**
 * Baixa um arquivo com novas tentativas: falhas de rede, respostas
 * transitórias (5xx, 408, 429) e download TRAVADO (sem bytes por
 * `idleTimeoutMs`) são repetidas com espera crescente; 4xx determinísticos
 * (404, 403, …) falham na hora. Devolve o Blob.
 * `delayMs` controla a espera base entre tentativas (1 s em produção).
 */
export async function fetchWithRetries(url, {
  tries = 3,
  delayMs = 1000,
  idleTimeoutMs = 60_000,
} = {}) {
  let lastError = null;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    const controller = new AbortController();
    let idleTimer = null;
    const armIdle = () => {
      clearTimeout(idleTimer);
      if (idleTimeoutMs > 0) idleTimer = setTimeout(() => controller.abort(), idleTimeoutMs);
    };
    try {
      let response;
      armIdle(); // trava na fase de cabeçalho (servidor que não responde): aborta
      try {
        response = await fetch(url, { credentials: 'omit', signal: controller.signal });
      } catch (error) {
        lastError = error; // falha de rede ou timeout de inatividade: repetível
      }
      if (response) {
        if (response.ok) {
          armIdle(); // agora o timer protege a leitura do corpo
          try {
            return await readResponseBody(response, armIdle);
          } catch (error) {
            lastError = error; // ex.: corpo travado (abort): repetível
          }
        } else {
          lastError = new Error(`HTTP ${response.status}`);
          const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
          if (!retryable) break; // 4xx determinístico: não adianta repetir
        }
      }
      if (attempt < tries) await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    } finally {
      clearTimeout(idleTimer);
    }
  }
  throw lastError;
}

/**
 * Lê o corpo da resposta com timer de inatividade: cada chunk recebido
 * rearma o `armIdle` (o chamador aborta o fetch se a espera estourar).
 * Usa o stream do corpo quando existe (caso real em browser); sem stream
 * (mocks de teste) cai em `response.blob()`.
 */
async function readResponseBody(response, armIdle) {
  const body = response.body;
  if (!body || typeof body.getReader !== 'function') return response.blob();
  const reader = body.getReader();
  const chunks = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    armIdle();
  }
  return new Blob(chunks);
}

let downloading = null;

/**
 * Baixa (ou confirma no IndexedDB) todos os assets do TTS, com 2 arquivos
 * em paralelo. Idempotente: assets já baixados são pulados. Devolve true
 * ao final; falha (após as tentativas) rejeita com o erro do arquivo.
 */
export async function downloadTtsAssets({ onProgress } = {}) {
  if (downloading) return downloading;
  downloading = (async () => {
    const total = TOTAL_ASSET_BYTES;
    let done = 0;
    const report = (label) => {
      const progress = Math.min(1, done / total);
      setState({ status: 'downloading', detail: label, progress });
      if (onProgress) onProgress({ done, total, progress, label });
    };
    report('Preparando o download');
    const queue = [...TTS_ASSET_ORDER];
    let firstError = null;
    const worker = async () => {
      while (queue.length > 0 && !firstError) {
        const key = queue.shift();
        const asset = ASSETS[key];
        try {
          const existing = await getAssetBlob(key);
          if (!(existing && existing.size === asset.size)) {
            const blob = await fetchWithRetries(assetUrl(key));
            if (blob.size !== asset.size) {
              throw new Error(`Arquivo corrompido no download: ${asset.file} (${blob.size} ≠ ${asset.size} bytes).`);
            }
            const saved = await putAssetBlob(key, blob);
            if (!saved) {
              // Sem isso a falha de escrita no IndexedDB (cota, modo
              // privado, store corrompido) passaria despercebida: o
              // download "terminaria" com 100% e nada ficaria salvo.
              throw new Error(`Não foi possível salvar ${asset.file} no armazenamento deste dispositivo.`);
            }
          }
          done += asset.size;
          report(asset.label);
        } catch (error) {
          firstError = firstError || error;
        }
      }
    };
    try {
      await Promise.all([worker(), worker()]);
      if (firstError) throw firstError;
      // Versão anterior baixava um modelo único "model" (163 MB); o modelo
      // agora é dividido em modelA/B/C. Remove a chave antiga, se existir,
      // para liberar o espaço no dispositivo.
      await deleteAssetBlob('model');
      // Aquece os motores em segundo plano (worker, se disponível — 3
      // sessões ORT + eSpeak, ~10 s): a primeira leitura não precisa
      // esperar a criação das sessões.
      warmUpLocalTts().catch(() => {});
      return true;
    } finally {
      // Sai do estado "downloading" SEMPRE — inclusive em falha: sem isso,
      // o botão ficaria travado em "Baixando… X%" até recarregar a página.
      setState({ status: 'idle', detail: '', progress: 0 });
    }
  })();
  try {
    return await downloading;
  } finally {
    downloading = null;
  }
}

// ── Web Worker de síntese ──────────────────────────────────────────────

let worker = null;
let workerBroken = false; // worker falhou: sessão segue só na main thread
let nextMessageId = 1;
const pendingMessages = new Map(); // id → { resolve, reject }

/**
 * Cria o worker sob demanda. Sem a API Worker (ou com o worker marcado
 * como quebrado) devolve null — a síntese cai no fallback da main
 * thread. O modelo fica NA MEMÓRIA DO WORKER: se o worker quebra, o
 * fallback carrega os motores na main thread (degradado, mas funcional).
 */
function getWorker() {
  if (workerBroken) return null;
  if (typeof Worker === 'undefined') return null;
  if (!worker) {
    const w = new Worker(new URL('./ttsWorker.js', import.meta.url), { type: 'module' });
    w.onmessage = (event) => {
      const { type, id, samples, message } = event.data || {};
      const pending = id != null ? pendingMessages.get(id) : null;
      if (!pending) return;
      pendingMessages.delete(id);
      if (type === 'ready') pending.resolve(true);
      else if (type === 'samples') pending.resolve(samples);
      else pending.reject(new Error(message || 'falha no worker de voz'));
    };
    w.onerror = () => onWorkerCrash();
    worker = w;
  }
  return worker;
}

function onWorkerCrash() {
  // Worker morreu (OOM, bundle quebrado…): descarta para esta sessão —
  // recriá-lo colocaria o modelo de novo em memória ao lado do fallback
  // da main thread (2×170 MB). O fallback assume a partir de agora.
  const error = new Error('worker de voz caiu');
  for (const pending of pendingMessages.values()) pending.reject(error);
  pendingMessages.clear();
  if (worker) {
    try {
      worker.terminate();
    } catch {
      // já terminado
    }
    worker = null;
  }
  workerBroken = true;
}

/** Envia uma mensagem ao worker e devolve a Promise da resposta. */
function postToWorker(message) {
  const w = getWorker();
  if (!w) return null;
  const id = nextMessageId++;
  const reply = new Promise((resolve, reject) => {
    pendingMessages.set(id, { resolve, reject });
  });
  w.postMessage({ ...message, id });
  return reply;
}

// ── Aquecimento e disponibilidade ──────────────────────────────────────

/**
 * Verifica se os assets já estão no dispositivo (sem baixar nada).
 * Usa isso para exibir "voz local disponível" após um download anterior.
 */
export async function hasLocalAssets() {
  try {
    // Só os assets OBRIGATÓRIOS: o kernel do ORT (ortWasm) é bônus de
    // offline — download antigo (sem ele) ainda tem a voz funcionando
    // (o ORT busca o kernel de ASSET_BASE), e exigir o kernel aqui
    // forçaria re-download de 176 MB só para ganhar 14,9 MB.
    const blobs = await Promise.all(
      TTS_CORE_ASSETS.map((key) => getAssetBlob(key)),
    );
    return blobs.every((blob, i) => blob && blob.size === ASSETS[TTS_CORE_ASSETS[i]].size);
  } catch {
    return false;
  }
}

/**
 * Aquece os motores em segundo plano quando os assets já estão no
 * dispositivo (3 sessões ORT + eSpeak, ~10 s), para a primeira leitura
 * sair sem esperar a criação das sessões. Com Worker, aquece o WORKER
 * (o modelo fica lá, fora da main thread); sem, aquece na main.
 * Quem ainda não baixou não sente efeito nenhum. Nunca lança.
 */
export function warmUpLocalTts() {
  return hasLocalAssets()
    .then((ready) => {
      if (!ready) return false;
      if (getWorker()) {
        return postToWorker({ type: 'warm' }).then(() => true).catch(() => false);
      }
      return ensureEngines()
        .then((engines) => Boolean(engines))
        .catch(() => false);
    })
    .catch(() => false);
}

// ── Síntese ────────────────────────────────────────────────────────────

let mainGeneration = Promise.resolve();

/**
 * Fallback da main thread (ambientes sem Worker, ou worker quebrado).
 * Mesma lógica do worker (ttsCore), mas ocupando a UI durante a síntese.
 */
function generateOnMainThread(normalized, speed) {
  mainGeneration = mainGeneration
    .catch(() => {})
    .then(async () => {
      const engine = await ensureEngines();
      if (!engine) return null;
      const samples = await generateSamples(engine, normalized, { speed });
      return samples ? wavBlob(samples) : null;
    });
  return mainGeneration.catch((error) => {
    console.warn('Voz local indisponível:', error?.message || error);
    return null;
  });
}

/**
 * Texto → Blob WAV (24 kHz mono, 16-bit) com a voz local.
 * `speed` é a velocidade no PRÓPRIO MODELO (tensor `speed` dos inputs;
 * o worker limita a 0.5–2, a faixa de treino do Kokoro). A velocidade
 * fica embutida no áudio gerado; quem reproduz aplica só o excedente via
 * playbackRate (ver readingVoice.js).
 * Devolve null quando os assets não estão no dispositivo ou algo falha —
 * o chamador (readingVoice) segue para o backend/voz nativa.
 */
export function generateWithLocalTts(text, { speed = 1 } = {}) {
  const normalized = String(text || '').trim();
  if (!normalized) return Promise.resolve(null);
  if (getWorker()) {
    return postToWorker({ type: 'generate', text: normalized, speed })
      .then((samples) => (samples ? wavBlob(samples) : null))
      .catch((error) => {
        // Worker falhou (mensagem de erro OU crash): abandona o caminho
        // do worker para esta sessão — manter o modelo vivo nele E
        // carregar os motores na main thread seria 2×170 MB de RAM.
        console.warn('Voz local: worker indisponível, usando a main thread.', error?.message || error);
        if (worker) {
          try {
            worker.terminate();
          } catch {
            // já terminado
          }
          worker = null;
        }
        workerBroken = true;
        return generateOnMainThread(normalized, speed);
      });
  }
  return generateOnMainThread(normalized, speed);
}
