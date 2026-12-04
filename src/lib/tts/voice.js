// Voz "Dora" (pf_dora.bin) para o Kokoro-82M no navegador.
//
// O arquivo é um pool de 510 vetores de estilo de 256 dimensões (float32),
// indexado pelo NÚMERO DE TOKENS do bloco (não há mapeamento palavra→slot
// em nenhuma implementação — pesquisa no item 4 do tts-pendencias.md).
// A fórmula usada é a da biblioteca oficial kokoro-js (hexgrad/kokoro,
// kokoro.js/src/kokoro.js): numTokens = clamp(len(ids) - 2, 0, 509) —
// o README Python usa o equivalente voices[len(tokens)] (input com 2
// pads, sem clamp — estoura em 510 tokens). Dá leve variação de timbre
// sem o usuário escolher nada.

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

/** Posição do slot de estilo para um dado número de tokens (fórmula oficial do kokoro-js, hexgrad/kokoro). */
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
