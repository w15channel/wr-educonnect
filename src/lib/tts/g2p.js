// G2P (texto → ids) para o Kokoro-82M pt-BR rodando no navegador.
//
// Pipeline: espeak-phonemizer (WASM) → fonemas → colapso de ligaduras (e2m)
// → mapa de 114 símbolos (vocab.json, os ids globais do Kokoro-82M) → int64.
//
// O mapa e2m reproduz o pós-processamento do misaki (espeak-ng com tie='^'):
// no build WASM do espeak-phonemizer a saída já vem sem as ligaduras '^',
// então aplicamos o colapso equivalente sobre os pares de caracteres.
//
// Funções puras (phonemesToIds, applyE2M, packIdChunks, textToIdChunks com
// espeak injetado) não dependem de WASM e são cobertas por teste unitário.

import VOCAB from './vocab.js';

/** Limite de ids por chamada ao modelo (máx. de fonemas do Kokoro-82M). */
export const MAX_PHONEME_LEN = 510;

/** Id do espaço (separador de palavras) no vocabulário. */
export const SPACE_ID = 16;

/** Símbolo → id do vocabulário (114 símbolos usados em pt-BR). */
export const PHONEME_TO_ID = VOCAB;

/**
 * Pares (maiores primeiro) do colapso de ligaduras, equivalentes ao e2m do
 * misaki aplicado à saída sem ligaduras do espeak-phonemizer.
 *  - aɪ→I, aʊ→W, eɪ→A, oʊ→O, əʊ→Q, ɔɪ→Y (diptongos ligados)
 *  - dz→ʣ, dʒ→ʤ, ts→ʦ, tʃ→ʧ (africadas), ss→S
 */
export const E2M_PAIRS = [
  ['aɪ', 'I'],
  ['aʊ', 'W'],
  ['eɪ', 'A'],
  ['oʊ', 'O'],
  ['əʊ', 'Q'],
  ['ɔɪ', 'Y'],
  ['dz', 'ʣ'],
  ['dʒ', 'ʤ'],
  ['ts', 'ʦ'],
  ['tʃ', 'ʧ'],
  ['ss', 'S'],
];

/** Aplica o colapso de ligaduras (e2m) sobre uma string de fonemas. */
export function applyE2M(phonemes) {
  let ps = String(phonemes || '');
  for (const [from, to] of E2M_PAIRS) {
    ps = ps.split(from).join(to);
  }
  return ps;
}

/**
 * Converte uma string de fonemas em ids do modelo.
 * Caracteres fora do vocabulário são descartados (o modelo nunca recebe
 * id inválido). Puro e determinístico.
 */
export function phonemesToIds(phonemes) {
  const collapsed = applyE2M(phonemes);
  const ids = [];
  // NFD: o vocabulário só tem bases SEM acento + marcas combinantes, então
  // entradas pré-compostas ("ã" U+00E3, "ũ" U+0169…) são decompostas antes.
  for (const char of collapsed.normalize('NFD')) {
    const id = PHONEME_TO_ID[char];
    if (id != null) ids.push(id);
  }
  return ids;
}

/** Normaliza texto para narração (quebras, espaços, pontuação final). */
export function normalizeForReading(text) {
  let normalized = String(text || '');
  normalized = normalized.replace(/[\f\x00\x0B]/g, ' ');
  normalized = normalized.replace(/\n{2,}/g, '. ');
  normalized = normalized.replace(/\n/g, ' ');
  normalized = normalized.replace(/ {2,}/g, ' ');
  normalized = normalized.replace(/\.{2,}/g, '.');
  normalized = normalized.replace(/-{2,}/g, ', ');
  normalized = normalized.trim();
  if (normalized && !/[.!?,;:]$/.test(normalized)) {
    normalized += '.';
  }
  return normalized;
}

/**
 * Segmenta o texto em pedaços prontos para o espeak: sequências de palavras
 * e, separadamente, os trechos de pontuação (que viram ids diretamente).
 * Imita o splitter do kokoro.js para manter a pontuação alinhada aos fonemas.
 */
const PUNCTUATION = ';:,.!?¡¿—…\"“”()«»';
const PUNCTUATION_PATTERN = new RegExp(`(\\s*[${PUNCTUATION.replace(/[\\\]^-]/g, '\\$&')}]+\\s*)+`, 'g');

export function splitForPhonemize(text) {
  const result = [];
  const str = String(text || '');
  let prev = 0;
  for (const match of str.matchAll(PUNCTUATION_PATTERN)) {
    if (match.index > prev) {
      result.push({ punct: false, text: str.slice(prev, match.index) });
    }
    result.push({ punct: true, text: match[0].trim() });
    prev = match.index + match[0].length;
  }
  if (prev < str.length) {
    result.push({ punct: false, text: str.slice(prev) });
  }
  return result;
}

/** Ids de uma sequência de símbolos de pontuação (mantendo a ordem). */
function punctIds(symbolRun) {
  return [...symbolRun].map((c) => PHONEME_TO_ID[c]).filter((v) => v != null);
}

/**
 * Texto → blocos de ids prontos para sintetizar (cada bloco ≤ 510 ids).
 * `espeak` é a API do espeak-phonemizer (injetável em testes):
 *   getPhonemes(text) → [{ phonemes, terminator, isSentenceEnd }]
 *
 * Alinhamento com o G2P de referência (misaki/espeak tie+e2m): a pontuação
 * fica colada na palavra anterior e o espaço segue depois dela
 * ("olˈa, tˈudʊ" → ...a , ␣ t...); a última pontuação do texto não ganha
 * espaço à direita.
 */
export async function textToIdChunks(text, espeak) {
  const normalized = normalizeForReading(text);
  if (!normalized) return [];
  const sections = splitForPhonemize(normalized);
  const units = []; // cada unidade: { ids, punct }
  for (const section of sections) {
    if (section.punct) {
      const ids = punctIds(section.text.replace(/\s/g, ''));
      if (ids.length) units.push({ ids, punct: true });
    } else {
      const segments = espeak.getPhonemes(section.text);
      const phonemes = segments.map((seg) => seg.phonemes).join(' ');
      const ids = phonemesToIds(phonemes);
      if (ids.length) units.push({ ids, punct: false });
    }
  }
  // Junta as unidades em uma sequência única com os espaços corretos.
  const sequence = [];
  units.forEach((unit, i) => {
    sequence.push(...unit.ids);
    // Espaço depois da pontuação — exceto quando ela fecha o texto.
    if (unit.punct && i < units.length - 1) sequence.push(SPACE_ID);
  });
  return packIdChunks(sequence).filter((c) => c.length);
}

/**
 * Corta uma sequência plana de ids em blocos de no máximo MAX_PHONEME_LEN.
 * Puro e determinístico.
 */
export function packIdChunks(sequence) {
  const chunks = [];
  for (let i = 0; i < sequence.length; i += MAX_PHONEME_LEN) {
    chunks.push(sequence.slice(i, i + MAX_PHONEME_LEN));
  }
  return chunks;
}

/** Texto → lista plana de ids (conveniência sobre textToIdChunks). */
export async function textToIds(text, espeak) {
  const chunks = await textToIdChunks(text, espeak);
  return chunks.flat();
}
