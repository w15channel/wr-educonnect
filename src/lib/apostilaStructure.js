// Contrato estrutural das aulas: cabeçalho, 6 tópicos e 6 parágrafos de 60–65 palavras em cada tópico.
export const PROFESSOR_LINE = 'Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano';
export const DIVIDER_LINE = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
export const TOPIC_COUNT = 6;
export const PARAGRAPHS_PER_TOPIC = 6;
export const MIN_WORDS = 60;
export const MAX_WORDS = 65;

const TOPIC_TITLE = /^([1-6])[.)]\s+(.+)$/;

export const countWords = (text = '') => String(text).trim().split(/\s+/).filter(Boolean).length;
export const isInRange = (paragraph) => {
  const count = countWords(paragraph);
  return count >= MIN_WORDS && count <= MAX_WORDS;
};

const normalizeParagraph = (value = '') => String(value).replace(/\s+/g, ' ').trim();

const SENTENCE_ABBREV = new Set([
  'dr', 'dra', 'sr', 'sra', 'prof', 'profa', 'etc', 'ex', 'pág', 'cap', 'vol', 'nº', 'vs',
  'art', 'arts', 'inc', 'par', 'al', 'fl', 'p', 'ed', 'org', 'apud', 'cf', 'fig', 'tab', 'seg', 'ter', 'min', 'máx',
]);

/**
 * Divide em frases protegendo abreviaturas e reparando pontos finais falsos
 * deixados pelo antigo fatiamento por contagem de palavras ("...não. está...").
 */
export function splitSentences(text = '') {
  let flat = String(text).replace(/\s+/g, ' ').trim();
  flat = flat.replace(/(\S+)\.\s+([a-zà-ÿ])/g, (match, word, next) => (
    SENTENCE_ABBREV.has(word.replace(/^[("“]/, '').toLowerCase()) ? match : `${word} ${next}`
  ));
  const parts = [];
  let lastIndex = 0;
  for (const match of flat.matchAll(/([.!?]["”)]?)\s+(?=[A-ZÀ-Þ"“(])/gu)) {
    const sentenceEnd = match.index + match[1].length;
    parts.push(flat.slice(lastIndex, sentenceEnd));
    lastIndex = match.index + match[0].length;
  }
  parts.push(flat.slice(lastIndex));
  const trimmedParts = parts.map((part) => part.trim()).filter(Boolean);
  const sentences = [];
  for (const part of trimmedParts) {
    const previous = sentences[sentences.length - 1];
    const previousWord = previous
      ? previous.split(/\s+/).pop().replace(/[.,;:“”"()]/g, '').toLowerCase()
      : '';
    if (previous && SENTENCE_ABBREV.has(previousWord)) sentences[sentences.length - 1] = `${previous} ${part}`;
    else sentences.push(part);
  }
  if (sentences.length && !/[.!?]["”)]?$/.test(sentences[sentences.length - 1])) {
    sentences[sentences.length - 1] += '.';
  }
  return sentences;
}

const SENSE_MIN_WORDS_PER_PARAGRAPH = 20;
const SENSE_MAX_WORDS_PER_PARAGRAPH = 95;
const endsCompleteSentence = (paragraph) => /[.!?]["”)]?$/.test(String(paragraph).trim());
const startsCompleteSentence = (paragraph) => /^[\p{Lu}\d"“(]/u.test(String(paragraph).trim());
const isSenseValidParagraph = (paragraph) => {
  const words = countWords(paragraph);
  return words >= SENSE_MIN_WORDS_PER_PARAGRAPH
    && words <= SENSE_MAX_WORDS_PER_PARAGRAPH
    && endsCompleteSentence(paragraph)
    && startsCompleteSentence(paragraph);
};

/** Particiona frases contíguas em grupos balanceados, quebrando somente em fins de frase. */
function groupSentencesIntoParagraphs(sentences, groupCount) {
  const total = sentences.length;
  const groups = Math.min(groupCount, total);
  if (!groups) return [];
  const prefix = [0];
  sentences.forEach((sentence) => prefix.push(prefix[prefix.length - 1] + countWords(sentence)));
  const target = prefix[total] / groups;
  const groupCost = (count) => {
    let cost = (count - target) ** 2;
    if (count < 38) cost += ((38 - count) * 5) ** 2;
    if (count > 85) cost += ((count - 85) * 5) ** 2;
    return cost;
  };
  const dp = Array.from({ length: groups + 1 }, () => Array(total + 1).fill(Infinity));
  const parent = Array.from({ length: groups + 1 }, () => Array(total + 1).fill(-1));
  dp[0][0] = 0;
  for (let g = 1; g <= groups; g += 1) {
    for (let j = g; j <= total; j += 1) {
      for (let i = g - 1; i < j; i += 1) {
        if (!Number.isFinite(dp[g - 1][i])) continue;
        const cost = dp[g - 1][i] + groupCost(prefix[j] - prefix[i]);
        if (cost < dp[g][j]) {
          dp[g][j] = cost;
          parent[g][j] = i;
        }
      }
    }
  }
  const paragraphs = [];
  let end = total;
  for (let g = groups; g >= 1; g -= 1) {
    const start = parent[g][end];
    paragraphs.unshift(sentences.slice(start, end).join(' '));
    end = start;
  }
  return paragraphs;
}

/**
 * Corrige deterministicamente a extensão sem bloquear a geração:
 * - parágrafos no formato legado (60–65 palavras) são mantidos intactos;
 * - parágrafos-sense (frases completas de 20–95 palavras) também são mantidos;
 * - qualquer outro formato é reagrupado em seis parágrafos quebrando somente
 *   em fins de frase — nunca no meio de uma frase e nunca repetindo palavras
 *   do texto-base para "completar" a contagem.
 */
export function normalizeTopicParagraphs(paragraphs, fallbackText = '') {
  const current = Array.isArray(paragraphs) ? paragraphs.map(normalizeParagraph).filter(Boolean) : [];
  if (current.length === PARAGRAPHS_PER_TOPIC && current.every(isInRange)) return current;
  if (current.length === PARAGRAPHS_PER_TOPIC && current.every(isSenseValidParagraph)) return current;

  let sentences = splitSentences(current.join(' '));
  if (sentences.length < PARAGRAPHS_PER_TOPIC) {
    const seen = new Set(sentences);
    for (const extra of splitSentences(fallbackText)) {
      if (!seen.has(extra)) {
        sentences.push(extra);
        seen.add(extra);
      }
      if (sentences.length >= PARAGRAPHS_PER_TOPIC) break;
    }
  }
  if (!sentences.length) return ['Conteúdo didático da aula em desenvolvimento.'];
  return groupSentencesIntoParagraphs(sentences, PARAGRAPHS_PER_TOPIC);
}

/** Analisa o formato final em blocos, tolerando quebras simples inseridas pela IA dentro dos parágrafos. */
export function parseLesson(text = '') {
  const topics = [];
  const blocks = String(text)
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);

  const headingOf = (value) => {
    const match = String(value || '').match(TOPIC_TITLE);
    if (!match || countWords(match[2]) > 16) return null;
    if (match[2] !== match[2].toLocaleUpperCase('pt-BR')) return null;
    return match[2].trim();
  };

  for (const lines of blocks) {
    // Título do tópico na própria linha, mesmo quando o texto vem logo abaixo
    // sem a linha em branco — formato usado em parte da apostila TC.
    const firstLineHeading = headingOf(lines[0]);
    if (firstLineHeading) {
      topics.push({ title: firstLineHeading, paragraphs: [] });
      if (lines.length > 1) {
        topics[topics.length - 1].paragraphs.push(normalizeParagraph(lines.slice(1).join(' ')));
      }
      continue;
    }
    const block = lines.join(' ');
    const heading = headingOf(block);
    if (heading) {
      topics.push({ title: heading, paragraphs: [] });
      continue;
    }
    if (!topics.length) continue; // Ignora as três linhas do cabeçalho institucional.
    topics[topics.length - 1].paragraphs.push(normalizeParagraph(block));
  }
  return topics;
}

/** Remonta o texto em formato canônico, sem depender da formatação devolvida pela IA. */
export function buildLessonText(lessonTitle, topics) {
  const header = [String(lessonTitle || '').trim().toUpperCase(), PROFESSOR_LINE, DIVIDER_LINE].join('\n');
  const body = topics.flatMap((topic, index) => [
    `${index + 1}. ${String(topic.title || '').trim().toUpperCase()}`,
    ...topic.paragraphs.map(normalizeParagraph),
  ]);
  return [header, ...body].join('\n\n');
}

export function analyzeLesson(topics) {
  const issues = [];
  if (!Array.isArray(topics) || topics.length !== TOPIC_COUNT) {
    issues.push(`A aula tem ${Array.isArray(topics) ? topics.length : 0} tópicos (devem ser ${TOPIC_COUNT}).`);
  }
  let outOfRange = 0;
  const topicWordTotals = [];

  (Array.isArray(topics) ? topics : []).forEach((topic, index) => {
    const title = String(topic?.title || '').trim();
    if (!title) issues.push(`Tópico ${index + 1}: título ausente.`);
    else if (title !== title.toLocaleUpperCase('pt-BR')) issues.push(`Tópico ${index + 1}: o título deve estar em maiúsculas.`);

    const paragraphs = Array.isArray(topic?.paragraphs) ? topic.paragraphs : [];
    if (paragraphs.length !== PARAGRAPHS_PER_TOPIC) {
      issues.push(`Tópico ${index + 1}: ${paragraphs.length} parágrafos (devem ser ${PARAGRAPHS_PER_TOPIC}).`);
    }
    const bad = paragraphs
      .map((paragraph, paragraphIndex) => ({ number: paragraphIndex + 1, words: countWords(paragraph) }))
      .filter((item) => item.words < MIN_WORDS || item.words > MAX_WORDS);
    outOfRange += bad.length;
    if (bad.length) {
      issues.push(`Tópico ${index + 1}: ${bad.map((item) => `parágrafo ${item.number} com ${item.words} palavras`).join(', ')}.`);
    }

    const total = paragraphs.reduce((sum, paragraph) => sum + countWords(paragraph), 0);
    topicWordTotals.push(total);
    if (total < MIN_WORDS * PARAGRAPHS_PER_TOPIC || total > MAX_WORDS * PARAGRAPHS_PER_TOPIC) {
      issues.push(`Tópico ${index + 1}: ${total} palavras no corpo (o intervalo permitido é 360–390, sem contar o título).`);
    }
  });

  if (topicWordTotals.length === TOPIC_COUNT && Math.max(...topicWordTotals) - Math.min(...topicWordTotals) > 30) {
    issues.push('A diferença de extensão entre tópicos excede 30 palavras.');
  }
  return {
    topicCount: Array.isArray(topics) ? topics.length : 0,
    paragraphCount: (Array.isArray(topics) ? topics : []).reduce((total, topic) => total + (Array.isArray(topic?.paragraphs) ? topic.paragraphs.length : 0), 0),
    outOfRange,
    topicWordTotals,
    issues,
    valid: issues.length === 0,
  };
}