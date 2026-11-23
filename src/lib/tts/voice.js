// Voz "Dora" (pf_dora.bin) para o Kokoro-82M no navegador.
//
// O arquivo é um pool de 510 vetores de estilo de 256 dimensões (float32),
// no mesmo formato dos .bin do kokoro.js. O vetor usado para uma fala é
// escolhido pela posição derivada do número de tokens (mesma heurística do
// kokoro.js: numTokens = clamp(len(ids) - 2, 0, 509)), o que dá leve
// variação de timbre sem o usuário escolher nada.

export const STYLE_DIM = 256;
export const VOICE_POOL_SLOTS = 510;

/** Converte os bytes do .bin de voz em Float32Array plano (510×256). */
export function loadVoicePool(bytes) {
  if (!bytes || bytes.byteLength < VOICE_POOL_SLOTS * STYLE_DIM * 4) {
    throw new Error('Arquivo de voz inválido (tamanho menor que 510×256×4 bytes).');
  }
  // VIEW (não cópia) — e o contagem de elementos é bytes/4, nunca "bytes".
  return new Float32Array(bytes, 0, (VOICE_POOL_SLOTS * STYLE_DIM * 4) / 4);
}

/** Posição do slot de estilo para um dado número de tokens (heurística do kokoro.js). */
export function styleSlotForTokenCount(tokenCount) {
  return Math.min(Math.max(tokenCount - 2, 0), VOICE_POOL_SLOTS - 1);
}

/**
 * Vetor de estilo (256 f32) para sintetizar uma fala com N tokens.
 * `pool` é o Float32Array de loadVoicePool. Retorna uma cópia própria.
 */
export function styleForTokens(pool, tokenCount) {
  const slot = styleSlotForTokenCount(tokenCount);
  const start = slot * STYLE_DIM;
  return pool.slice(start, start + STYLE_DIM);
}
