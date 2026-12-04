import { describe, expect, it } from 'vitest';
import { MODEL_SAMPLE_RATE, concatSamples, encodeWavPcm16, wavBlob } from './wav.js';

function readWav(buffer) {
  const view = new DataView(buffer);
  const tag = (offset) => String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
  return {
    riff: tag(0),
    wave: tag(8),
    fmt: tag(12),
    data: tag(36),
    audioFormat: view.getUint16(20, true),
    channels: view.getUint16(22, true),
    sampleRate: view.getUint32(24, true),
    byteRate: view.getUint32(28, true),
    blockAlign: view.getUint16(32, true),
    bitsPerSample: view.getUint16(34, true),
    dataSize: view.getUint32(40, true),
    samples: (n) => Array.from({ length: n }, (_, i) => view.getInt16(44 + i * 2, true)),
  };
}

describe('encodeWavPcm16', () => {
  it('escreve um cabeçalho RIFF/WAVE PCM válido', () => {
    const buf = encodeWavPcm16(new Float32Array([0, 0.5, -0.5, 1, -1]), 24000);
    const wav = readWav(buf);
    expect(wav.riff).toBe('RIFF');
    expect(wav.wave).toBe('WAVE');
    expect(wav.fmt).toBe('fmt ');
    expect(wav.data).toBe('data');
    expect(wav.audioFormat).toBe(1);
    expect(wav.channels).toBe(1);
    expect(wav.sampleRate).toBe(24000);
    expect(wav.byteRate).toBe(24000 * 2);
    expect(wav.blockAlign).toBe(2);
    expect(wav.bitsPerSample).toBe(16);
    expect(wav.dataSize).toBe(10);
    expect(buf.byteLength).toBe(44 + 10);
  });

  it('converte floats para int16 e satura picos', () => {
    const buf = encodeWavPcm16(new Float32Array([0, 1, -1, 2, -3, 0.25]), 24000);
    const [zero, one, minusOne, over, under, quarter] = readWav(buf).samples(6);
    expect(zero).toBe(0);
    expect(one).toBe(32767);
    expect(minusOne).toBe(-32767);
    expect(over).toBe(32767); // saturado
    expect(under).toBe(-32767); // saturado
    expect(quarter).toBe(Math.round(0.25 * 32767));
  });

  it('NaN vira silêncio (nunca 0x8080 nem lixo)', () => {
    const buf = encodeWavPcm16(new Float32Array([Number.NaN, 0.1]), 24000);
    const [nan, ok] = readWav(buf).samples(2);
    expect(nan).toBe(0);
    expect(ok).toBe(Math.round(0.1 * 32767));
  });

  it('usa 24 kHz por padrão (amostragem do modelo)', () => {
    const buf = encodeWavPcm16(new Float32Array([0]));
    expect(readWav(buf).sampleRate).toBe(MODEL_SAMPLE_RATE);
  });
});

describe('concatSamples', () => {
  it('junta trechos na ordem', () => {
    const out = concatSamples([new Float32Array([1, 2]), new Float32Array([]), new Float32Array([3])]);
    expect(Array.from(out)).toEqual([1, 2, 3]);
  });

  it('devolve vazio para nada', () => {
    expect(concatSamples([]).length).toBe(0);
  });
});

describe('wavBlob', () => {
  it('devolve Blob audio/wav com o tamanho exato', () => {
    const blob = wavBlob(new Float32Array(1000));
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBe(44 + 1000 * 2);
  });
});
