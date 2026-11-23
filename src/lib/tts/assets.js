// Assets do TTS in-browser e onde eles ficam hospedados.
//
// Em produção os arquivos vivem num release do próprio repositório
// (GitHub Release "tts-models-v0.1.0"); em desenvolvimento o Vite serve
// a pasta public/tts-assets (VITE_TTS_ASSET_BASE="/tts-assets").
// Após o primeiro download os bytes ficam no IndexedDB do dispositivo.
//
// O runtime do ORT (ort-wasm-simd-threaded.*) também está no release: o
// app importa `onnxruntime-web/wasm` (EP WASM puro) e, em runtime, o ORT
// busca os próprios arquivos a partir de ASSET_BASE (cache HTTP).

const DEFAULT_ASSET_BASE =
  'https://github.com/w15channel/wr-educonnect/releases/download/tts-models-v0.1.0';

/** Base de URL dos assets (sem barra no final). */
export const ASSET_BASE = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TTS_ASSET_BASE) || DEFAULT_ASSET_BASE
).replace(/\/+$/, '');

/**
 * Manifesto dos assets baixados no IndexedDB: nome lógico → arquivo no
 * release + tamanho exato (usado para validar o download). Tamanhos em
 * bytes. (Os arquivos do runtime ORT NÃO estão aqui: o ORT busca os
 * próprios a partir de ASSET_BASE em runtime.)
 */
export const ASSETS = {
  model: { file: 'kokoro-fp16-fixed.onnx', size: 163020448, label: 'Modelo de voz (Kokoro-82M)' },
  voice: { file: 'pf_dora.bin', size: 522240, label: 'Voz "Dora"' },
  espeakWasm: { file: 'espeak-ng.wasm', size: 305592, label: 'Conversor texto→fonemas' },
  espeakManifest: { file: 'espeak-manifest.json', size: 9015, label: 'Conversor texto→fonemas' },
  espeakData: { file: 'espeak-data.data', size: 5634073, label: 'Conversor texto→fonemas' },
};

/** Total de bytes baixados na primeira vez. */
export const TOTAL_ASSET_BYTES = Object.values(ASSETS).reduce((sum, a) => sum + a.size, 0);

/** URL de um asset pelo nome lógico. */
export function assetUrl(name) {
  const asset = ASSETS[name];
  if (!asset) throw new Error(`Asset desconhecido: ${name}`);
  return `${ASSET_BASE}/${asset.file}`;
}

/** Formata bytes para exibição ("163 MB", "5,9 MB"). */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  return `${Math.ceil(bytes / 1024)} KB`;
}
