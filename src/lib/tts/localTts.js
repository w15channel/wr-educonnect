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
//      (baixados agora ou numa visita anterior), inicializa os motores e
//      sintetiza; caso contrário devolve null na hora (o chamador usa o
//      backend ou a voz nativa).
//
// Este módulo NUNCA lança para o chamador: qualquer falha vira null, e o
// leitor da apostila mantém seu fallback existente.

import { ASSETS, assetUrl, TOTAL_ASSET_BYTES, formatBytes } from './assets.js';
import { getAssetBlob, putAssetBlob, deleteAssetBlob } from './idbStore.js';
import { textToIdChunks } from './g2p.js';
import { loadVoicePool, styleForTokens } from './voice.js';
import { loadOrt, createModelSessions, synthesizeChunk } from './engine.js';
import { concatSamples, wavBlob } from './wav.js';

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

const ASSET_ORDER = ['modelA', 'modelB', 'modelC', 'voice', 'espeakWasm', 'espeakManifest', 'espeakData'];

/**
 * Baixa um arquivo com novas tentativas: falhas de rede e respostas
 * transitórias (5xx, 408, 429) são repetidas com espera crescente;
 * 4xx determinísticos (404, 403, …) falham na hora. Devolve o Blob.
 * `delayMs` controla a espera base entre tentativas (1 s em produção).
 */
export async function fetchWithRetries(url, { tries = 3, delayMs = 1000 } = {}) {
  let lastError = null;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    let response;
    try {
      response = await fetch(url, { credentials: 'omit' });
    } catch (error) {
      lastError = error; // falha de rede: repetível
    }
    if (response) {
      if (response.ok) return response.blob();
      lastError = new Error(`HTTP ${response.status}`);
      const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
      if (!retryable) break; // 4xx determinístico: não adianta repetir
    }
    if (attempt < tries) await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
  }
  throw lastError;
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
    const queue = [...ASSET_ORDER];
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
    await Promise.all([worker(), worker()]);
    if (firstError) throw firstError;
    // Versão anterior baixava um modelo único "model" (163 MB); o modelo
    // agora é dividido em modelA/B/C. Remove a chave antiga, se existir,
    // para liberar o espaço no dispositivo.
    await deleteAssetBlob('model');
    setState({ status: 'idle', detail: '', progress: 1 });
    // Aquece os motores em segundo plano (3 sessões ORT + eSpeak): a
    // primeira leitura não precisa esperar a inicialização (~10 s).
    ensureEngines().catch(() => {});
    return true;
  })();
  try {
    return await downloading;
  } finally {
    downloading = null;
  }
}

// ── Motores (espeak G2P + voz + sessão ORT) ───────────────────────────

let enginesPromise = null;
let engines = null; // { ort, sessions, espeak, pool }

async function initEngines() {
  const [modelABlob, modelBBlob, modelCBlob, voiceBlob, espeakWasmBlob, espeakManifestBlob, espeakDataBlob] =
    await Promise.all([
      getAssetBlob('modelA'),
      getAssetBlob('modelB'),
      getAssetBlob('modelC'),
      getAssetBlob('voice'),
      getAssetBlob('espeakWasm'),
      getAssetBlob('espeakManifest'),
      getAssetBlob('espeakData'),
    ]);
  if (
    !modelABlob || !modelBBlob || !modelCBlob ||
    !voiceBlob || !espeakWasmBlob || !espeakManifestBlob || !espeakDataBlob
  ) {
    return null; // assets incompletos no dispositivo
  }

  // loadOrt() também faz o ORT buscar o próprio ort-wasm-simd-threaded.* a
  // partir de ASSET_BASE (fora do IndexedDB; cache HTTP do navegador).
  const ort = await loadOrt();
  const [modelABytes, modelBBytes, modelCBytes, voiceBytes, espeakManifestText] = await Promise.all([
    modelABlob.arrayBuffer(),
    modelBBlob.arrayBuffer(),
    modelCBlob.arrayBuffer(),
    voiceBlob.arrayBuffer(),
    espeakManifestBlob.text(),
  ]);

  const espeak = await import('espeak-phonemizer');
  await espeak.initialize({
    wasm: espeakWasmBlob,
    manifest: JSON.parse(espeakManifestText),
    data: espeakDataBlob,
  });
  espeak.setVoice('pt-br');

  const sessions = await createModelSessions(ort, {
    modelA: modelABytes,
    modelB: modelBBytes,
    modelC: modelCBytes,
  });
  engines = {
    ort,
    sessions,
    espeak,
    pool: loadVoicePool(voiceBytes),
  };
  return engines;
}

function ensureEngines() {
  if (engines) return Promise.resolve(engines);
  if (!enginesPromise) {
    enginesPromise = initEngines().then(
      (result) => {
        if (!result) enginesPromise = null;
        return result;
      },
      (error) => {
        // Falha transitória (ex.: o fetch do kernel WASM tropeçou): a
        // próxima chamada tenta de novo, em vez de reutilizar o erro.
        enginesPromise = null;
        throw error;
      },
    );
  }
  return enginesPromise;
}

/**
 * Aquece os motores em segundo plano quando os assets já estão no
 * dispositivo (3 sessões ORT + eSpeak, ~10 s), para a primeira leitura
 * sair sem esperar a criação das sessões. Quem ainda não baixou não
 * sente efeito nenhum. Nunca lança.
 */
export function warmUpLocalTts() {
  return hasLocalAssets()
    .then((ready) => (ready ? ensureEngines() : null))
    .then((engines) => Boolean(engines))
    .catch(() => false);
}

/**
 * Verifica se os assets já estão no dispositivo (sem baixar nada).
 * Usa isso para exibir "voz local disponível" após um download anterior.
 */
export async function hasLocalAssets() {
  try {
    const blobs = await Promise.all(
      ASSET_ORDER.map((key) => getAssetBlob(key)),
    );
    return blobs.every((blob, i) => blob && blob.size === ASSETS[ASSET_ORDER[i]].size);
  } catch {
    return false;
  }
}

// ── Síntese ────────────────────────────────────────────────────────────

let generation = Promise.resolve();

/**
 * Texto → Blob WAV (24 kHz mono, 16-bit) com a voz local.
 * Devolve null quando os assets não estão no dispositivo ou algo falha —
 * o chamador (readingVoice) segue para o backend/voz nativa.
 */
export function generateWithLocalTts(text) {
  generation = generation
    .catch(() => {})
    .then(async () => {
      const normalized = String(text || '').trim();
      if (!normalized) return null;
      const e = await ensureEngines();
      if (!e) return null;
      const chunks = await textToIdChunks(normalized, {
        getPhonemes: (t) => e.espeak.getPhonemes(t),
      });
      if (!chunks.length) return null;
      const parts = [];
      for (const chunk of chunks) {
        const style = styleForTokens(e.pool, chunk.length);
        const samples = await synthesizeChunk(e.ort, e.sessions, {
          ids: chunk,
          style,
          speed: 1,
        });
        if (samples.length) parts.push(samples);
      }
      if (!parts.length) return null;
      return wavBlob(concatSamples(parts));
    });
  return generation.catch((error) => {
    console.warn('Voz local indisponível:', error?.message || error);
    return null;
  });
}
