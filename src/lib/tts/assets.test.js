import { describe, expect, it, vi } from 'vitest';
import { ASSETS, ASSET_BASE, TOTAL_ASSET_BYTES, assetUrl, formatBytes } from './assets.js';
import { PART_A_OUTPUTS, PART_B_OUTPUTS } from './modelParts.js';

describe('assets', () => {
  it('manifesto completo e consistente (todos os tamanhos > 0)', () => {
    expect(Object.keys(ASSETS).sort()).toEqual([
      'espeakData', 'espeakManifest', 'espeakWasm', 'modelA', 'modelB', 'modelC', 'ortWasm', 'voice',
    ]);
    for (const asset of Object.values(ASSETS)) {
      expect(asset.size).toBeGreaterThan(0);
      expect(asset.file.length).toBeGreaterThan(0);
      expect(asset.label.length).toBeGreaterThan(0);
    }
    // cada arquivo respeita o limite de 100 MB do git (distribuição por
    // arquivos versionados, sem release)
    for (const key of ['modelA', 'modelB', 'modelC', 'ortWasm']) {
      expect(ASSETS[key].size).toBeLessThan(100 * 1024 * 1024);
    }
  });

  it('TOTAL_ASSET_BYTES = soma dos tamanhos', () => {
    const sum = Object.values(ASSETS).reduce((acc, a) => acc + a.size, 0);
    expect(TOTAL_ASSET_BYTES).toBe(sum);
    // sanity: ~176 MB na primeira vez (modelo 163 MB + voz/eSpeak ~6,4 MB
    // + kernel ORT ~14,8 MB)
    expect(TOTAL_ASSET_BYTES).toBeGreaterThan(170 * 1024 * 1024);
    expect(TOTAL_ASSET_BYTES).toBeLessThan(200 * 1024 * 1024);
  });

  it('assetUrl monta a URL do arquivo sobre a base', () => {
    const url = assetUrl('modelA');
    expect(url).toBe(`${ASSET_BASE}/kokoro-partA.onnx`);
    // o caminho (após o host) não pode ter barra dupla
    expect(url.replace(/^https?:\/\//, '')).not.toMatch(/\/\//);
  });

  it('assetUrl desconhecido lança', () => {
    expect(() => assetUrl('nada')).toThrow(/desconhecido/i);
  });

  it('ASSET_BASE padrão aponta para os arquivos versionados (commit pinado)', async () => {
    vi.stubEnv('VITE_TTS_ASSET_BASE', '');
    vi.resetModules();
    try {
      const defaults = await import('./assets.js');
      expect(defaults.ASSET_BASE).toMatch(/raw\.githubusercontent\.com\/w15channel\/wr-educonnect\/[0-9a-f]{40}\/public\/tts-assets$/);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('permite uma base no mesmo domínio para homologação sem depender do GitHub raw', async () => {
    vi.stubEnv('VITE_TTS_ASSET_BASE', '/tts-assets/');
    vi.resetModules();
    try {
      const local = await import('./assets.js');
      expect(local.ASSET_BASE).toBe('/tts-assets');
      expect(local.assetUrl('modelA')).toBe('/tts-assets/kokoro-partA.onnx');
      expect(local.assetUrl('ortWasm')).toBe('/tts-assets/ort-wasm-simd-threaded.wasm');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

describe('modelParts (handoff do modelo dividido)', () => {
  it('listas de handoff têm o tamanho do corte validado', () => {
    expect(PART_A_OUTPUTS).toHaveLength(148);
    expect(PART_B_OUTPUTS).toHaveLength(113);
  });

  it('nomes únicos em cada lista (com a sobreposição esperada)', () => {
    expect(new Set(PART_A_OUTPUTS).size).toBe(PART_A_OUTPUTS.length);
    expect(new Set(PART_B_OUTPUTS).size).toBe(PART_B_OUTPUTS.length);
    // a parte B passa 103 dos 148 tensors adiante sem alterá-los — esses
    // nomes aparecem nas duas listas (o restante, 10, é computado por B)
    const overlap = PART_A_OUTPUTS.filter((n) => PART_B_OUTPUTS.includes(n));
    expect(overlap).toHaveLength(103);
  });
});

describe('formatBytes', () => {
  it('MB com vírgula decimal e KB para arquivos pequenos', () => {
    expect(formatBytes(TOTAL_ASSET_BYTES)).toBe('176,1 MB');
    expect(formatBytes(522240)).toBe('510 KB');
    expect(formatBytes(9015)).toBe('9 KB');
    expect(formatBytes(0)).toBe('0 MB');
  });
});
