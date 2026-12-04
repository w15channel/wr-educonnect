// Encodificação WAV (PCM 16-bit mono) a partir de amostras float32 em [-1, 1].
// Puro e testável — sem dependência de Web Audio.

export const MODEL_SAMPLE_RATE = 24000;

/**
 * Gera um ArrayBuffer WAV (RIFF/PCM, 16-bit, mono) a partir das amostras.
 * Picos acima de 1.0 são saturados (nunca estoura o range do int16).
 */
export function encodeWavPcm16(samples, sampleRate = MODEL_SAMPLE_RATE) {
  const n = samples.length;
  const buffer = new ArrayBuffer(44 + n * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + n * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);          // tamanho do bloco fmt
  view.setUint16(20, 1, true);           // PCM
  view.setUint16(22, 1, true);           // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate (16-bit mono)
  view.setUint16(32, 2, true);           // block align
  view.setUint16(34, 16, true);          // bits por amostra
  writeStr(36, 'data');
  view.setUint32(40, n * 2, true);

  let o = 44;
  for (let i = 0; i < n; i += 1) {
    let s = samples[i];
    if (Number.isNaN(s)) s = 0;
    if (s > 1) s = 1;
    else if (s < -1) s = -1;
    view.setInt16(o, Math.round(s * 32767), true);
    o += 2;
  }
  return buffer;
}

/** Mescla vários trechos de áudio (Float32Array) em um único contíguo. */
export function concatSamples(parts) {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** Converte amostras em Blob pronto para o <audio>. */
export function wavBlob(samples, sampleRate = MODEL_SAMPLE_RATE) {
  return new Blob([encodeWavPcm16(samples, sampleRate)], { type: 'audio/wav' });
}
