import { describe, expect, it } from 'vitest';
import { ASSETS, ASSET_BASE, TOTAL_ASSET_BYTES, assetUrl, formatBytes } from './assets.js';

describe('assets', () => {
  it('manifesto completo e consistente (todos os tamanhos > 0)', () => {
    expect(Object.keys(ASSETS).sort()).toEqual([
      'espeakData', 'espeakManifest', 'espeakWasm', 'model', 'voice',
    ]);
    for (const asset of Object.values(ASSETS)) {
      expect(asset.size).toBeGreaterThan(0);
      expect(asset.file.length).toBeGreaterThan(0);
      expect(asset.label.length).toBeGreaterThan(0);
    }
  });

  it('TOTAL_ASSET_BYTES = soma dos tamanhos', () => {
    const sum = Object.values(ASSETS).reduce((acc, a) => acc + a.size, 0);
    expect(TOTAL_ASSET_BYTES).toBe(sum);
    // sanity: ~169 MB na primeira vez
    expect(TOTAL_ASSET_BYTES).toBeGreaterThan(160 * 1024 * 1024);
    expect(TOTAL_ASSET_BYTES).toBeLessThan(200 * 1024 * 1024);
  });

  it('assetUrl monta a URL do arquivo sobre a base', () => {
    const url = assetUrl('model');
    expect(url).toBe(`${ASSET_BASE}/kokoro-fp16-fixed.onnx`);
    // o caminho (após o host) não pode ter barra dupla
    expect(url.replace(/^https?:\/\//, '')).not.toMatch(/\/\//);
  });

  it('assetUrl desconhecido lança', () => {
    expect(() => assetUrl('nada')).toThrow(/desconhecido/i);
  });
});

describe('formatBytes', () => {
  it('MB com vírgula decimal e KB para arquivos pequenos', () => {
    expect(formatBytes(163020448)).toBe('155,5 MB');
    expect(formatBytes(522240)).toBe('510 KB');
    expect(formatBytes(9015)).toBe('9 KB');
    expect(formatBytes(0)).toBe('0 MB');
  });
});
