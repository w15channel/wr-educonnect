// Assets do TTS in-browser e onde eles ficam hospedados.
//
// Os arquivos vivem VERSIONADOS no próprio repositório, em public/tts-assets/
// (commit dcb7147). Sem configuração, o app tenta baixá-los de
// raw.githubusercontent.com no commit pinado. Um commit fixo não garante
// acesso: o raw depende da visibilidade do repositório, que pode mudar.
// O Vite pode servir public/tts-assets com VITE_TTS_ASSET_BASE="/tts-assets",
// mas a hospedagem e os downloads devem ser validados antes de publicar.
// Após o primeiro download os bytes ficam no IndexedDB do dispositivo.
//
// O runtime do ORT (ort-wasm-simd-threaded.wasm, ~14,8 MB) também está em
// public/tts-assets e vai para o IndexedDB no download: o app entrega o
// binário diretamente ao ORT (env.wasm.wasmBinary) e a PRIMEIRA síntese
// funciona offline. Quem tem download antigo (sem o kernel no IDB) segue
// no caminho anterior — o ORT busca de ASSET_BASE (cache HTTP).
//
// Por que raw.githubusercontent.com e não um GitHub Release? O modelo FP16
// validado (163 MB) passou a ser distribuído dividido em 3 partes, cada uma
// abaixo do limite de 100 MB do git. A distribuição por raw dependia da
// visibilidade do repositório; planeje um endereço alternativo antes do corte.

const ASSET_BASE_COMMIT = 'dcb714724139c58801c830c134acffde56f191a1';

const DEFAULT_ASSET_BASE =
  `https://raw.githubusercontent.com/w15channel/wr-educonnect/${ASSET_BASE_COMMIT}/public/tts-assets`;

/** Base de URL dos assets (sem barra no final). */
export const ASSET_BASE = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TTS_ASSET_BASE) || DEFAULT_ASSET_BASE
).replace(/\/+$/, '');

/**
 * Manifesto dos assets baixados no IndexedDB: nome lógico → arquivo em
 * public/tts-assets + tamanho exato (usado para validar o download).
 * Tamanhos em bytes.
 *
 * O modelo de voz é o Kokoro-82M FP16 validado, dividido em 3 partes
 * (A: entrada→encoder/decodificador, B: decodificador→features,
 * C: HiFi-GAN→waveform). Cada parte tem menos de 100 MB, o limite do git.
 *
 * `ortWasm` é o kernel do runtime ORT: opcional para a voz existir
 * (sem ele o ORT busca de ASSET_BASE), mas baixa junto para a primeira
 * síntese funcionar offline (wasmBinary).
 */
export const ASSETS = {
  modelA: { file: 'kokoro-partA.onnx', size: 56905643, label: 'Modelo de voz — parte A (Kokoro-82M)' },
  modelB: { file: 'kokoro-partB.onnx', size: 51683991, label: 'Modelo de voz — parte B (Kokoro-82M)' },
  modelC: { file: 'kokoro-partC.onnx', size: 54710392, label: 'Modelo de voz — parte C (Kokoro-82M)' },
  voice: { file: 'pf_dora.bin', size: 522240, label: 'Voz "Dora"' },
  espeakWasm: { file: 'espeak-ng.wasm', size: 305592, label: 'Conversor texto→fonemas' },
  espeakManifest: { file: 'espeak-manifest.json', size: 9015, label: 'Conversor texto→fonemas' },
  espeakData: { file: 'espeak-data.data', size: 5634073, label: 'Conversor texto→fonemas' },
  ortWasm: { file: 'ort-wasm-simd-threaded.wasm', size: 14848852, label: 'Runtime ORT — kernels WASM (offline)' },
};

/** Total de bytes baixados na primeira vez. */
export const TOTAL_ASSET_BYTES = Object.values(ASSETS).reduce((sum, a) => sum + a.size, 0);

/** URL de um asset pelo nome lógico. */
export function assetUrl(name) {
  const asset = ASSETS[name];
  if (!asset) throw new Error(`Asset desconhecido: ${name}`);
  return `${ASSET_BASE}/${asset.file}`;
}

/** Formata bytes para exibição ("176 MB", "5,9 MB"). */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  return `${Math.ceil(bytes / 1024)} KB`;
}
