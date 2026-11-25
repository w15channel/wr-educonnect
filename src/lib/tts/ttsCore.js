// Motores da voz local (Kokoro-82M) — lógica COMUM entre o Web Worker
// (ttsWorker.js, o caminho normal) e o fallback na main thread
// (localTts.js, para ambientes sem Worker).
//
// Este módulo NÃO conhece onde está rodando: lê os assets via idbStore
// (que usa globalThis.indexedDB, válido em worker) e usa apenas fetch/
// WASM — nada de DOM. A main thread nem carrega este módulo por acaso;
// ele só é importado por quem vai sintetizar.

import { ASSETS } from './assets.js';
import { getAssetBlob } from './idbStore.js';
import { textToIdChunks } from './g2p.js';
import { loadVoicePool, styleForTokens } from './voice.js';
import { loadOrt, createModelSessions, synthesizeChunk } from './engine.js';
import { concatSamples } from './wav.js';

/** Ordem em que os assets existem no IndexedDB (e o download os salva). */
export const TTS_ASSET_ORDER = [
  'modelA', 'modelB', 'modelC', 'voice', 'espeakWasm', 'espeakManifest', 'espeakData', 'ortWasm',
];

/**
 * Assets OBRIGATÓRIOS para a voz existir. `ortWasm` (kernel do runtime ORT)
 * fica de fora: sem ele no IndexedDB (download anterior a essa versão),
 * o ORT busca o kernel de ASSET_BASE (cache HTTP) — a voz continua.
 */
export const TTS_CORE_ASSETS = TTS_ASSET_ORDER.filter((key) => key !== 'ortWasm');

let enginesPromise = null;
let engines = null; // { ort, sessions, espeak, pool }

async function initEngines() {
  const blobs = await Promise.all(TTS_ASSET_ORDER.map((key) => getAssetBlob(key)));
  const blobOf = (key) => blobs[TTS_ASSET_ORDER.indexOf(key)];
  // Valida o TAMANHO do que está guardado: asset truncado/corrompido no
  // IndexedDB (download antigo interrompido, store danificado) não pode
  // virar um erro criptográfico do ORT — devolve null e o chamador faz o
  // fallback limpo (backend/voz nativa), como quando não há assets.
  const broken = TTS_CORE_ASSETS.find((key) => {
    const blob = blobOf(key);
    return !blob || blob.size !== ASSETS[key].size;
  });
  if (broken) return null; // assets incompletos (ou com tamanho errado)

  const [modelABlob, modelBBlob, modelCBlob, voiceBlob, espeakWasmBlob, espeakManifestBlob, espeakDataBlob] = blobs;

  // Kernel do runtime ORT — OPCIONAL (offline bonus): se está no IndexedDB
  // com o tamanho certo, entregamos o binário direto ao ORT
  // (env.wasm.wasmBinary) e o kernel NUNCA sai daqui (nem da rede). Ausente
  // (download antigo) ou com tamanho errado (truncado — nesse caso o
  // re-download substitui) → o ORT busca de ASSET_BASE (cache HTTP), como
  // sempre. Um kernel ruim não derruba a voz: o caminho de rede cobre.
  let ortWasmBinary = null;
  const ortWasmBlob = blobOf('ortWasm');
  if (ortWasmBlob && ortWasmBlob.size === ASSETS.ortWasm.size) {
    ortWasmBinary = await ortWasmBlob.arrayBuffer();
  }
  const ort = await loadOrt(ortWasmBinary);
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

/**
 * Motores prontos (ou null se os assets não estão no dispositivo).
 * Falha transitória não é memoizada: a próxima chamada tenta de novo.
 */
export function ensureEngines() {
  if (engines) return Promise.resolve(engines);
  if (!enginesPromise) {
    enginesPromise = initEngines().then(
      (result) => {
        if (!result) enginesPromise = null;
        return result;
      },
      (error) => {
        enginesPromise = null;
        throw error;
      },
    );
  }
  return enginesPromise;
}

/** Reset do estado (apenas para testes). */
export function resetEnginesForTest() {
  engines = null;
  enginesPromise = null;
}

/**
 * Texto → amostras (Float32Array, 24 kHz mono) ou null.
 * `speed` é limitado ao intervalo de treino do Kokoro (0.5–2): fora disso
 * o áudio degrada. Puro em relação ao chamador — lança se algo falha.
 */
export async function generateSamples(engine, text, { speed = 1 } = {}) {
  const modelSpeed = Math.min(Math.max(Number(speed) || 1, 0.5), 2);
  const normalized = String(text || '').trim();
  if (!normalized) return null;
  const chunks = await textToIdChunks(normalized, {
    getPhonemes: (t) => engine.espeak.getPhonemes(t),
  });
  if (!chunks.length) return null;
  const parts = [];
  for (const chunk of chunks) {
    const style = styleForTokens(engine.pool, chunk.length);
    const samples = await synthesizeChunk(engine.ort, engine.sessions, {
      ids: chunk,
      style,
      speed: modelSpeed,
    });
    if (samples.length) parts.push(samples);
  }
  if (!parts.length) return null;
  return concatSamples(parts);
}
