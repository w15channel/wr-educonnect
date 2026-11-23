// Sessão ORT-web (WASM) do Kokoro-82M no navegador.
//
// O ORT é carregado sob demanda (import dinâmico) para não pesar o bundle
// principal. numThreads=1: o app não controla os cabeçalhos COOP/COEP do
// host (sem SharedArrayBuffer garantido), e o caminho single-thread usa só
// ort-wasm-simd-threaded.wasm — os demais variants (.jsep/.jspi) não são
// necessários.

import { ASSET_BASE } from './assets.js';

let ortPromise = null;

/**
 * Carrega onnxruntime-web (subpath /wasm: só o EP WASM, bundle de 77 KB)
 * uma única vez. Em runtime o ORT busca seu próprio
 * ort-wasm-simd-threaded.wasm/.mjs a partir de ASSET_BASE (o mesmo release
 * dos assets; fica no cache HTTP do navegador).
 */
export function loadOrt() {
  if (!ortPromise) {
    ortPromise = import('onnxruntime-web/wasm').then((ort) => {
      ort.env.wasm.wasmPaths = `${ASSET_BASE}/`;
      return ort;
    });
  }
  return ortPromise;
}

/**
 * Cria a sessão de inferência a partir dos bytes do modelo (ArrayBuffer).
 * Devolve a sessão pronta.
 */
export async function createSession(ort, modelBytes) {
  ort.env.wasm.wasmPaths = `${ASSET_BASE}/`;
  ort.env.wasm.numThreads = 1;
  // Mesmas opções usadas na validação em Node (WASM EP, numThreads=1):
  // a sessão já vem pronta em ~3–4 s sem opções extras.
  return ort.InferenceSession.create(modelBytes, {
    executionProviders: ['wasm'],
  });
}

/**
 * Sintetiza um trecho (≤ 510 ids) e devolve as amostras (f32, 24 kHz)
 * em um Float32Array próprio (cópia fora da heap do WASM).
 */
export async function synthesizeChunk(ort, session, { ids, style, speed = 1 }) {
  const inputs = {
    input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, (n) => BigInt(n)), [1, ids.length]),
    style: new ort.Tensor('float32', style, [1, style.length]),
    speed: new ort.Tensor('float32', new Float32Array([speed]), [1]),
  };
  const outputs = await session.run(inputs);
  const name = outputs.waveform ? 'waveform' : Object.keys(outputs)[0];
  const data = outputs[name].data;
  return new Float32Array(data);
}
