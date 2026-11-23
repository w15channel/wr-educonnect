// Fachada da voz local (Kokoro-82M no navegador) da Apostila.
//
// Ciclo de vida:
//   1. `downloadTtsAssets()` — baixa modelo/voz/G2P (release → IndexedDB),
//      com progresso. O usuário decide (botão no leitor). O runtime ORT
//      (~15 MB) não entra neste download: o próprio ORT o busca do release
//      na primeira síntese (fica no cache HTTP do navegador).
//   2. `generateWithLocalTts(text)` — se os assets já estão no dispositivo
//      (baixados agora ou numa visita anterior), inicializa os motores e
//      sintetiza; caso contrário devolve null na hora (o chamador usa o
//      backend ou a voz nativa).
//
// Este módulo NUNCA lança para o chamador: qualquer falha vira null, e o
// leitor da apostila mantém seu fallback existente.

import { ASSETS, assetUrl, TOTAL_ASSET_BYTES, formatBytes } from './assets.js';
import { getAssetBlob, putAssetBlob } from './idbStore.js';
import { textToIdChunks } from './g2p.js';
import { loadVoicePool, styleForTokens } from './voice.js';
import { loadOrt, createSession, synthesizeChunk } from './engine.js';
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

const ASSET_ORDER = ['model', 'voice', 'espeakWasm', 'espeakManifest', 'espeakData'];

let downloading = null;

/**
 * Baixa (ou confirma no IndexedDB) todos os assets do TTS.
 * Idempotente: assets já baixados são pulados. Devolve true ao final.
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
    for (const key of ASSET_ORDER) {
      const asset = ASSETS[key];
      const existing = await getAssetBlob(key);
      if (existing && existing.size === asset.size) {
        done += asset.size;
        report(asset.label);
        continue;
      }
      const response = await fetch(assetUrl(key), { credentials: 'omit' });
      if (!response.ok) {
        throw new Error(`Falha ao baixar ${asset.file} (HTTP ${response.status}).`);
      }
      const blob = await response.blob();
      if (blob.size !== asset.size) {
        throw new Error(`Arquivo corrompido no download: ${asset.file} (${blob.size} ≠ ${asset.size} bytes).`);
      }
      await putAssetBlob(key, blob);
      done += asset.size;
      report(asset.label);
    }
    setState({ status: 'idle', detail: '', progress: 1 });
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
let engines = null; // { ort, session, espeak, pool }

async function initEngines() {
  const [modelBlob, voiceBlob, espeakWasmBlob, espeakManifestBlob, espeakDataBlob] =
    await Promise.all([
      getAssetBlob('model'),
      getAssetBlob('voice'),
      getAssetBlob('espeakWasm'),
      getAssetBlob('espeakManifest'),
      getAssetBlob('espeakData'),
    ]);
  if (!modelBlob || !voiceBlob || !espeakWasmBlob || !espeakManifestBlob || !espeakDataBlob) {
    return null; // assets incompletos no dispositivo
  }

  // loadOrt() também faz o ORT buscar o próprio ort-wasm-simd-threaded.* a
  // partir de ASSET_BASE (fora do IndexedDB; cache HTTP do navegador).
  const ort = await loadOrt();
  const [modelBytes, voiceBytes, espeakManifestText] = await Promise.all([
    modelBlob.arrayBuffer(),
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

  const session = await createSession(ort, modelBytes);
  engines = {
    ort,
    session,
    espeak,
    pool: loadVoicePool(voiceBytes),
  };
  return engines;
}

function ensureEngines() {
  if (engines) return Promise.resolve(engines);
  if (!enginesPromise) {
    enginesPromise = initEngines().then((result) => {
      if (!result) enginesPromise = null;
      return result;
    });
  }
  return enginesPromise;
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
        const samples = await synthesizeChunk(e.ort, e.session, {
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
