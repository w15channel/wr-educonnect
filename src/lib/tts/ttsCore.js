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
  'modelA', 'modelB', 'modelC', 'voice', 'espeakWasm', 'espeakManifest', 'espeakData',
];

let enginesPromise = null;
let engines = null; // { ort, sessions, espeak, pool }

async function initEngines() {
  const blobs = await Promise.all(TTS_ASSET_ORDER.map((key) => getAssetBlob(key)));
  // Valida o TAMANHO do que está guardado: asset truncado/corrompido no
  // IndexedDB (download antigo interrompido, store danificado) não pode
  // virar um erro criptográfico do ORT — devolve null e o chamador faz o
  // fallback limpo (backend/voz nativa), como quando não há assets.
  const broken = TTS_ASSET_ORDER.find((key, i) => !blobs[i] || blobs[i].size !== ASSETS[key].size);
  if (broken) return null; // assets incompletos (ou com tamanho errado)

  const [modelABlob, modelBBlob, modelCBlob, voiceBlob, espeakWasmBlob, espeakManifestBlob, espeakDataBlob] = blobs;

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
