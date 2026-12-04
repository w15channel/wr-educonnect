// Sessões ORT-web (WASM) do Kokoro-82M no navegador.
//
// O ORT é carregado sob demanda (import dinâmico) para não pesar o bundle
// principal. numThreads=1: o app não controla os cabeçalhos COOP/COEP do
// host (sem SharedArrayBuffer garantido), e o caminho single-thread usa só
// ort-wasm-simd-threaded.wasm — os demais variants (.jsep/.jspi) não são
// necessários.
//
// O modelo é dividido em 3 arquivos (cada um < 100 MB, limite do git),
// cada um uma sessão ORT. A síntese encadeia A→B→C, repassando os tensors
// de handoff (PART_A_OUTPUTS / PART_B_OUTPUTS) com tipo e dimensões
// exatamente como a sessão anterior os produziu — o grafo original é
// preservado integralmente, sem nenhuma reordenação numérica.

import { ASSET_BASE } from './assets.js';
import { PART_A_OUTPUTS, PART_B_OUTPUTS } from './modelParts.js';

let ortPromise = null;

/**
 * Carrega onnxruntime-web (subpath /wasm: só o EP WASM, bundle de 77 KB)
 * uma única vez.
 *
 * `wasmBinary` (opcional): o ArrayBuffer do ort-wasm-simd-threaded.wasm,
 * quando já está no IndexedDB (baixado com os assets). Com ele o ORT NUNCA
 * faz fetch do kernel (1ª síntese funciona offline — o glue do ORT usa o
 * binário direto). Sem ele, o ORT busca de ASSET_BASE (cache HTTP).
 */
export function loadOrt(wasmBinary = null) {
  if (!ortPromise) {
    ortPromise = import('onnxruntime-web/wasm').then((ort) => {
      ort.env.wasm.wasmPaths = `${ASSET_BASE}/`;
      if (wasmBinary) ort.env.wasm.wasmBinary = wasmBinary;
      return ort;
    });
  }
  return ortPromise;
}

/**
 * Cria as 3 sessões do modelo dividido a partir dos bytes de cada parte
 * (ArrayBuffer). Devolve { sessionA, sessionB, sessionC } prontas.
 */
export async function createModelSessions(ort, { modelA, modelB, modelC }) {
  ort.env.wasm.wasmPaths = `${ASSET_BASE}/`;
  ort.env.wasm.numThreads = 1;
  // Mesmas opções usadas na validação (WASM EP, numThreads=1).
  const options = { executionProviders: ['wasm'] };
  const [sessionA, sessionB, sessionC] = await Promise.all([
    ort.InferenceSession.create(modelA, options),
    ort.InferenceSession.create(modelB, options),
    ort.InferenceSession.create(modelC, options),
  ]);
  return { sessionA, sessionB, sessionC };
}

/**
 * Converte os outputs de uma sessão (keyed pelo nome) em feeds da próxima,
 * preservando nome, tipo e dimensões de cada tensor.
 */
function toFeeds(ort, outputs, names) {
  const feeds = {};
  for (const name of names) {
    const tensor = outputs[name];
    feeds[name] = new ort.Tensor(tensor.type, tensor.data, tensor.dims);
  }
  return feeds;
}

/**
 * Sintetiza um trecho (≤ 510 ids) através da cadeia A→B→C e devolve as
 * amostras (f32, 24 kHz) em um Float32Array próprio (cópia fora da heap
 * do WASM).
 */
export async function synthesizeChunk(ort, sessions, { ids, style, speed = 1 }) {
  const { sessionA, sessionB, sessionC } = sessions;
  const inputs = {
    input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, (n) => BigInt(n)), [1, ids.length]),
    style: new ort.Tensor('float32', style, [1, style.length]),
    speed: new ort.Tensor('float32', new Float32Array([speed]), [1]),
  };
  const outA = await sessionA.run(inputs, PART_A_OUTPUTS);
  const outB = await sessionB.run(toFeeds(ort, outA, PART_A_OUTPUTS), PART_B_OUTPUTS);
  const outC = await sessionC.run(toFeeds(ort, outB, PART_B_OUTPUTS));
  const name = outC.waveform ? 'waveform' : Object.keys(outC)[0];
  const data = outC[name].data;
  return new Float32Array(data);
}
