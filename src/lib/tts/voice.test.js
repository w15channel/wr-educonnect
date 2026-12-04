import { describe, expect, it } from 'vitest';
import { STYLE_DIM, VOICE_POOL_SLOTS, loadVoicePool, styleForTokens, styleSlotForTokenCount } from './voice.js';

describe('voice pool (pf_dora.bin, 510×256 f32)', () => {
  it('constrói a view a partir dos bytes (NUNCA new Float32Array(bytes))', () => {
    // pool sintético: slot k, dimensão d → k*256+d
    const bytes = new ArrayBuffer(VOICE_POOL_SLOTS * STYLE_DIM * 4);
    const poolRef = new Float32Array(bytes);
    poolRef.forEach((_, i) => { poolRef[i] = i; });

    const pool = loadVoicePool(bytes);
    expect(pool).toBeInstanceOf(Float32Array);
    expect(pool.length).toBe(VOICE_POOL_SLOTS * STYLE_DIM);

    // leitura correta: slot 107, dimensão 0 deve ser 107*256
    const style = styleForTokens(pool, 109); // 109 tokens → slot 107 (109-2)
    expect(style[0]).toBe(107 * STYLE_DIM);
    expect(style[STYLE_DIM - 1]).toBe(107 * STYLE_DIM + STYLE_DIM - 1);
    expect(style).toHaveLength(STYLE_DIM);
  });

  it('rejeita arquivo pequeno demais', () => {
    expect(() => loadVoicePool(new ArrayBuffer(1024))).toThrow(/voz inválido/i);
  });

  it('retorna uma cópia (mutação não afeta o pool)', () => {
    const bytes = new ArrayBuffer(VOICE_POOL_SLOTS * STYLE_DIM * 4);
    const pool = loadVoicePool(bytes);
    const a = styleForTokens(pool, 4);
    const before = a[0];
    a[0] = 999999;
    expect(styleForTokens(pool, 4)[0]).toBe(before);
  });
});

describe('styleSlotForTokenCount (fórmula do kokoro-js — hexgrad/kokoro)', () => {
  it('clamp: 0..509', () => {
    expect(styleSlotForTokenCount(0)).toBe(0);
    expect(styleSlotForTokenCount(1)).toBe(0);
    expect(styleSlotForTokenCount(2)).toBe(0);
    expect(styleSlotForTokenCount(3)).toBe(1);
    expect(styleSlotForTokenCount(109)).toBe(107);
    expect(styleSlotForTokenCount(511)).toBe(509);
    expect(styleSlotForTokenCount(10000)).toBe(509);
  });
});
