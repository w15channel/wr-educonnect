// Web Worker de síntese da voz local (Kokoro-82M).
//
// POR QUE: o ORT-WASM na main thread ocupa a UI por ~14 s a cada trecho
// de ~5 s de áudio (spinner congelado, scroll travado). Aqui o pipeline
// inteiro — G2P (eSpeak) + cadeia A→B→C + memória do modelo (~170 MB) —
// roda fora da main thread; a interface só envia o texto e recebe as
// amostras TRANSFERIDAS (sem cópia).
//
// Protocolo:
//   main → worker:  { type: 'warm', id }                 aquece os motores
//                    { type: 'generate', id, text, speed }
//   worker → main:  { type: 'ready', id }
//                    { type: 'samples', id, samples }   // Float32Array (transferida) ou null
//                    { type: 'error', id, message }
//
// As gerações são processadas EM SÉRIE, na ordem de chegada — o mesmo
// comportamento da versão antiga na main thread (uma síntese por vez).
// O worker não conhece DOM: assets vêm do IndexedDB (globalThis), kernels
// do ORT vêm de ASSET_BASE via fetch.

import { ensureEngines, generateSamples } from './ttsCore.js';

/**
 * Cria o handler de mensagens. `postMessage` é injetado (em vez de usar
 * `self` diretamente) para o teste poder exercitar o protocolo sem um
 * worker real.
 */
export function createWorkerApi(postMessage) {
  let generation = Promise.resolve();
  return {
    handle(message) {
      if (message?.type === 'warm') {
        return ensureEngines()
          .then((engines) => {
            if (!engines) throw new Error('Assets da voz local incompletos no dispositivo.');
          })
          .then(() => ({ type: 'ready', id: message.id }));
      }
      if (message?.type === 'generate') {
        const run = generation
          .catch(() => {})
          .then(async () => {
            const engines = await ensureEngines();
            if (!engines) return null;
            return generateSamples(engines, message.text, { speed: message.speed ?? 1 });
          });
        generation = run;
        return run.then((samples) => ({ type: 'samples', id: message.id, samples }));
      }
      throw new Error(`Mensagem desconhecida do worker de voz: ${message?.type}`);
    },
  };
}

// Rodando como worker dedicado? (WorkerGlobalScope existe só em worker;
// na main thread e em Node o attach não acontece — o módulo pode ser
// importado pelo teste sem efeito colateral.)
/* global WorkerGlobalScope */
const isWorkerContext =
  typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope;

if (isWorkerContext) {
  const api = createWorkerApi((data, transfer) => self.postMessage(data, transfer));
  self.onmessage = (event) => {
    const message = event?.data || {};
    api.handle(message)
      .then((result) => {
        // Transfere o buffer das amostras (zero-copy para a main thread).
        const transfer = result.samples?.buffer ? [result.samples.buffer] : [];
        self.postMessage(result, transfer);
      })
      .catch((error) => {
        self.postMessage({
          type: 'error',
          id: message.id,
          message: String(error?.message || error),
        });
      });
  };
  // Erro não capturado (ex.: OOM ao criar as sessões): avisa a main para
  // ela descartar este worker e usar o fallback.
  self.addEventListener('error', (event) => {
    try {
      self.postMessage({
        type: 'error',
        id: null,
        message: String(event?.message || 'erro interno no worker de voz'),
      });
    } catch {
      // worker já em morte: nada a fazer
    }
  });
}