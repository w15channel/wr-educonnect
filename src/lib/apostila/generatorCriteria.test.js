import { describe, expect, it } from 'vitest';
import { jsPDF } from 'jspdf';
import { PROFESSOR_LINE, analyzeLesson, parseLesson } from '@/lib/apostilaStructure';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import courseWorkbookChapters from '@/components/courses/courseWorkbookChapters';
import { MOD1 } from './mod1';
import { MOD2 } from './mod2';
import { MOD3 } from './mod3';
import { MOD4 } from './mod4';
import { MOD5 } from './mod5';
import { MOD6 } from './mod6';
import { MOD7 } from './mod7';
import { MOD8 } from './mod8';
import { MOD9 } from './mod9';
import { MOD10 } from './mod10';

// Critérios da "apostila pronta" (gerador de capítulos — apostilaStructure.js
// + regra de PDF 1 tópico = 1 página de ApostilaPrintModal.jsx):
// - cabeçalho institucional (Prof. William Ribeiro | WR-EDU® | ...);
// - exatamente 6 tópicos numerados, título em maiúsculas (bloco próprio);
// - 6 parágrafos por tópico, cada um com 60–65 palavras (360–390/tópico);
// - sem HTML;
// - cada tópico cabe em exatamente 1 página do PDF A4 na fonte-base
//   (10,8pt / entrelinha 1,45), inclusive o 1º tópico (página 1, cabeçalho
//   grande): nada "sobra" para a página seguinte nem precisa de redução;
// - parágrafos únicos dentro do conjunto registrado.
// Registro: TC completa (mod6-a1..a4 reescritos em 2026-12-24, pois repetiam
// parágrafos entre tópicos) e os cursos completos aconselhamento-familiar,
// psicanalise, sexologia, cuidados-idosos, consultoria-teologica,
// terapia-trg, logoterapia, hipnoterapia-mentalista e
// contacao-terapeutica.
// Os demais cursos em formato reduzido entram quando forem expandidos
// para o critério completo.
//
// Critério de SENTIDO (desde 2026-12-30) para TC, aconselhamento-familiar e
// psicanalise — ver docs/auditoria-sentido-apostilas-tres-cursos.md: a faixa
// rígida de 60–65 palavras fatiava parágrafos no meio da frase e exigia
// frases-banco de preenchimento. Nesses três cursos vale:
// - 6 tópicos × 6 parágrafos, cada parágrafo começando e terminando em
//   frase completa (corte somente em fronteira de frase);
// - 20–95 palavras por parágrafo e ≥170 por tópico (alvo: página cheia);
// - nenhuma frase-banco (padrões SENSE_BANK_PATTERNS) e nenhuma frase com
//   7+ palavras repetida dentro da mesma aula;
// - cada tópico cabe em 1 página na fonte-base e preenche ≥85% da página
//   após o ajuste de fonte do PDF (1 tópico = 1 página, 6 páginas/aula).

// Espelho das constantes de ApostilaPrintModal.jsx (layout + fitTopicToPage).
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 52;
const FRAME = 22;
const BODY_FONT_SIZE = 10.8;
const BODY_LINE_RATIO = 1.45;
const PARA_GAP = 8;
const HEAD_LINE = 13.2 * 1.35;
const HEAD_AFTER = 14;
const HEAD_RULE = 6;
const CONTENT_W = PAGE_W - MARGIN * 2;
const CONTENT_BOTTOM = PAGE_H - FRAME - 18 - 32;
const TOP_FIRST = FRAME + 128 + 4;
const TOP_NEXT = FRAME + 50 + 8;

const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: [PAGE_W, PAGE_H], putOnlyUsedFonts: true });

function headingHeight(heading) {
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13.2);
  return pdf.splitTextToSize(String(heading), CONTENT_W).length * HEAD_LINE + HEAD_RULE + HEAD_AFTER;
}

function topicFitsOnePageAtBaseFont(topic, isFirstTopic) {
  const capacity = (CONTENT_BOTTOM - (isFirstTopic ? TOP_FIRST : TOP_NEXT)) - headingHeight(topic.title);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  const lineHeight = BODY_FONT_SIZE * BODY_LINE_RATIO;
  const body = topic.paragraphs.reduce((height, paragraph, index) => {
    const lines = pdf.splitTextToSize(String(paragraph).replace(/\s+/g, ' ').trim(), CONTENT_W).length;
    return height + lines * lineHeight + (index < topic.paragraphs.length - 1 ? PARA_GAP : 0);
  }, 0);
  return body <= capacity;
}

function measureBodyHeight(topic, fontSize, lineRatio = BODY_LINE_RATIO) {
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(fontSize);
  const lineHeight = fontSize * lineRatio;
  return topic.paragraphs.reduce((height, paragraph, index) => {
    const lines = pdf.splitTextToSize(String(paragraph).replace(/\s+/g, ' ').trim(), CONTENT_W).length;
    return height + lines * lineHeight + (index < topic.paragraphs.length - 1 ? PARA_GAP : 0);
  }, 0);
}

// Espelho do scale-up de fitTopicToPage (ApostilaPrintModal.jsx): maior fonte
// entre a base e 13,5pt (passo 0,2) que ainda cabe; se a sobra passar de 10%,
// sobe a entrelinha (até 1,58) no mesmo tamanho. Retorna a fração da área
// útil ocupada pelo corpo. 0 = nem a base cabe.
const BODY_MAX_FONT_SIZE = 13.5;
const BODY_FONT_STEP = 0.2;
const BODY_MAX_LINE_RATIO = 1.58;
const MIN_FILL_AFTER_FIT = 0.9;
function fittedTopicFill(topic, isFirstTopic) {
  const capacity = (CONTENT_BOTTOM - (isFirstTopic ? TOP_FIRST : TOP_NEXT)) - headingHeight(topic.title);
  let fittedSize = null;
  let fittedBody = null;
  for (let fontSize = BODY_FONT_SIZE; fontSize <= BODY_MAX_FONT_SIZE + 0.001; fontSize += BODY_FONT_STEP) {
    const roundedSize = Math.round(fontSize * 10) / 10;
    const body = measureBodyHeight(topic, roundedSize);
    if (body <= capacity) {
      fittedSize = roundedSize;
      fittedBody = body;
    } else break;
  }
  if (fittedSize === null) return 0;
  if (fittedBody / capacity >= MIN_FILL_AFTER_FIT) return fittedBody / capacity;
  let bestBody = fittedBody;
  for (let ratio = BODY_LINE_RATIO + 0.03; ratio <= BODY_MAX_LINE_RATIO + 0.001; ratio += 0.03) {
    const roundedRatio = Math.round(ratio * 100) / 100;
    const body = measureBodyHeight(topic, fittedSize, roundedRatio);
    if (body <= capacity) bestBody = body;
    else break;
  }
  return bestBody / capacity;
}

// O guard espelha a lógica do exportador real, mas nada executava o modal —
// um bug real (constantes do ajuste referenciadas sem definição) passava
// despercebido. Estas asserções travam o contrato mínimo do arquivo.
describe('ApostilaPrintModal (exportador real do PDF)', () => {
  const modalSource = readFileSync(
    fileURLToPath(new URL('../../components/apostila/ApostilaPrintModal.jsx', import.meta.url)),
    'utf8',
  );

  it('define as constantes do ajuste de preenchimento usadas no fit', () => {
    expect(modalSource).toMatch(/const PDF_BODY_MAX_FONT_SIZE\s*=/);
    expect(modalSource).toMatch(/const PDF_BODY_MAX_LINE_RATIO\s*=/);
    expect(modalSource).toMatch(/const PDF_MIN_FILL_RATIO\s*=/);
  });

  it('monta os tópicos pelo parser canônico (mesmo da tela e deste guard)', () => {
    expect(modalSource).toMatch(/import \{[^}]*parseLesson[^}]*\} from '@\/lib\/apostilaStructure'/);
    expect(modalSource).toMatch(/normalizeTopicParagraphs\(topic\.paragraphs/);
  });
});

// Guard de sentido (auditoria 2026-12-30): o guard estrutural aprovava texto
// degradado gerado em lote. Três defeitos já vistos em produção agora travam:
// salada com enxerto de "qualquer", encadeamento telegráfico entre frases e
// enchimento repetitivo de uma palavra de conteúdo. Limiares calibrados no
// corpus limpo completo (máx. legítimos: qualquer 6,6%, cadeia 0,087,
// palavra-topo 8 — enumeração clínica; TTR mínimo 0,45).
const SENSE_STOPWORDS = new Set('de da do das dos em no na nos nas um uma uns umas o a os as e ou que se por para com sem ao à aos às é são ser foi está estão como mais muito já ainda também só sua seu suas seus ele ela eles elas você vocês eu nós meu minha teu tua este esta esse essa aquele aquela isto isso aquilo quando onde porque pois mas assim então aí aqui lá cá não sim sobre entre desde até após antes depois durante contra conforme segundo perante mediante salvo exceto além aquém dele dela deles delas nesse nessa naquele naquela nisso'.split(/\s+/));
const senseWords = (text) => String(text).toLowerCase().match(/[\p{L}]+/gu) || [];
function expectParagraphSense(label, paragraph) {
  const words = senseWords(paragraph);
  const total = words.length || 1;
  const freq = {};
  let qualquer = 0;
  words.forEach((word) => { freq[word] = (freq[word] || 0) + 1; if (word === 'qualquer') qualquer += 1; });
  expect(qualquer / total, `${label}: densidade de "qualquer" (anti-salada)`).toBeLessThan(0.10);
  expect(Object.keys(freq).length / total, `${label}: diversidade lexical mínima (anti-enchimento)`).toBeGreaterThanOrEqual(0.44);
  let top = 0;
  Object.entries(freq).forEach(([word, count]) => { if (word.length >= 5 && !SENSE_STOPWORDS.has(word)) top = Math.max(top, count); });
  expect(top, `${label}: palavra de conteúdo repetida no máximo 9x (anti-enchimento)`).toBeLessThanOrEqual(9);
}
function lessonChainRatio(paragraphs) {
  let chained = 0; let transitions = 0;
  paragraphs.forEach((paragraph) => {
    const sentences = String(paragraph).split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    sentences.forEach((sentence, index) => {
      if (index === 0) return;
      transitions += 1;
      const prev = senseWords(sentences[index - 1]); const cur = senseWords(sentence);
      if (!prev.length || !cur.length) return;
      const last2 = prev.slice(-2);
      if (cur[0] === prev[prev.length - 1] || (cur.length > 1 && cur[0] === last2[0] && cur[1] === last2[1])) chained += 1;
    });
  });
  return transitions ? chained / transitions : 0;
}

function expectLessonReady(label, content) {
  expect(content, label).toContain(PROFESSOR_LINE);
  expect(content, label).not.toMatch(/<[^>]+>/);
  const topics = parseLesson(content);
  expect(topics, label).toHaveLength(6);
  const analysis = analyzeLesson(topics);
  expect(analysis.issues, label).toEqual([]);
  expect(analysis.valid, label).toBe(true);
  topics.forEach((topic) => topic.paragraphs.forEach((paragraph) => expectParagraphSense(label, paragraph)));
  expect(
    lessonChainRatio(topics.flatMap((topic) => topic.paragraphs)),
    `${label}: encadeamento telegráfico entre frases (anti-cadeia)`,
  ).toBeLessThanOrEqual(0.35);
  topics.forEach((topic, index) => {
    expect(topicFitsOnePageAtBaseFont(topic, index === 0), `${label} tópico ${index + 1} em 1 página`).toBe(true);
    expect(fittedTopicFill(topic, index === 0), `${label} tópico ${index + 1} preenche a página (≥90% após ajuste)`).toBeGreaterThanOrEqual(MIN_FILL_AFTER_FIT);
  });
  return topics;
}

function expectUniqueParagraphs(label, allTopics) {
  const paragraphs = allTopics.flatMap((topic) => topic.paragraphs);
  expect(new Set(paragraphs).size, `${label}: parágrafos únicos`).toBe(paragraphs.length);
}

// Critério de sentido (TC + aconselhamento-familiar + psicanalise, 2026-12-30).
const SENSE_MIN_FILL = 0.85;
const SENSE_BANK_PATTERNS = [
  /esse cuidado com .*sustenta uma pratica/,
  /ao aprofundar .*o aluno amplia seu repertorio/,
  /nao se esgota na teoria/,
  /deixa de ser apenas um conteudo da aula/,
  /esse cuidado constante com/,
  /(^|[.!?]\s)a pratica deliberada/,
  /essa pratica deliberada e acompanhada/,
  /profissionais que dominam esses conceitos/,
  /profissionais que observam com metodo enxergam/,
  /a fundamentacao apresentada sustenta decisoes/,
  /esta aula propoe desenvolver essa competencia/,
  /sera retomado em casos praticos/,
];
const stripAccentsLoose = (value) => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

function expectLessonReadySense(label, content) {
  expect(content, label).toContain(PROFESSOR_LINE);
  expect(content, label).not.toMatch(/<[^>]+>/);
  const topics = parseLesson(content);
  expect(topics, label).toHaveLength(6);
  // Guarda lexical do PR #405 também vale no caminho de sentido: os dois
  // conjuntos de critérios são complementares (anti-salada/anti-enchimento
  // + fronteira de frase/anti-banco), não alternativas.
  topics.forEach((topic) => topic.paragraphs.forEach((paragraph) => expectParagraphSense(label, paragraph)));
  expect(
    lessonChainRatio(topics.flatMap((topic) => topic.paragraphs)),
    `${label}: encadeamento telegráfico entre frases (anti-cadeia)`,
  ).toBeLessThanOrEqual(0.35);
  const seenSentences = new Set();
  topics.forEach((topic, index) => {
    expect(topic.paragraphs, `${label} tópico ${index + 1}`).toHaveLength(6);
    let totalWords = 0;
    topic.paragraphs.forEach((paragraph) => {
      const trimmed = paragraph.trim();
      const words = trimmed.split(/\s+/).filter(Boolean).length;
      totalWords += words;
      expect(words, `${label} tópico ${index + 1}: parágrafo com ${words} palavras`).toBeGreaterThanOrEqual(20);
      expect(words, `${label} tópico ${index + 1}: parágrafo com ${words} palavras`).toBeLessThanOrEqual(95);
      expect(trimmed, `${label} tópico ${index + 1}: parágrafo deve terminar em frase completa`).toMatch(/[.!?]["”)]?$/);
      expect(trimmed, `${label} tópico ${index + 1}: parágrafo deve começar uma frase completa`).toMatch(/^[\p{Lu}\d"“(]/u);
      (trimmed.match(/[^.!?]+[.!?]+["”)]?/g) || []).forEach((sentence) => {
        const key = stripAccentsLoose(sentence);
        if (key.split(' ').length >= 7) {
          expect(seenSentences.has(key), `${label}: frase repetida na aula -> ${sentence.slice(0, 70)}`).toBe(false);
          seenSentences.add(key);
        }
      });
    });
    expect(totalWords, `${label} tópico ${index + 1}: ${totalWords} palavras`).toBeGreaterThanOrEqual(170);
    expect(topicFitsOnePageAtBaseFont(topic, index === 0), `${label} tópico ${index + 1} em 1 página`).toBe(true);
    expect(fittedTopicFill(topic, index === 0), `${label} tópico ${index + 1} preenche a página (≥85% após ajuste)`).toBeGreaterThanOrEqual(SENSE_MIN_FILL);
  });
  const flat = stripAccentsLoose(content);
  SENSE_BANK_PATTERNS.forEach((pattern) => {
    expect(flat, `${label}: frase-banco detectada (${pattern})`).not.toMatch(pattern);
  });
  return topics;
}

// Nenhuma aula da TC pendente de reescrita no momento (mod6 concluído).
export const TC_REWRITE_PENDING = [];

const tcLessons = new Map(
  [MOD1, MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10]
    .flatMap((mod) => mod.lessons.map((lesson) => [lesson.id, lesson.content])),
);
const READY_TC = [...tcLessons.keys()].filter((id) => !TC_REWRITE_PENDING.includes(id));

const READY_COURSES = [
  'aconselhamento-familiar',
  'psicanalise',
  'sexologia',
  'cuidados-idosos',
  'consultoria-teologica',
  'terapia-trg',
  'logoterapia',
  'hipnoterapia-mentalista',
  'contacao-terapeutica',
  'terapia-dialitica',
  'terapia-aceitacao-compromisso',
  'analise-comportamento-aplicada',
  'mindfulness-regulacao-emocional',
  'neurociencia-comportamental',
];

function workbookLessons(courseId) {
  return courseWorkbookChapters(courseId).flatMap((chapter) => chapter.lessons);
}

describe('apostila pronta — critérios do gerador + PDF 1 tópico/página (TC)', () => {
  it('todas as 50 aulas da TC estão conformes (critério de sentido)', () => {
    const allTopics = READY_TC.flatMap((id) => expectLessonReadySense(id, tcLessons.get(id)));
    expectUniqueParagraphs('TC', allTopics);
  });
});

// Cursos completos sob o criterio de sentido (2026-12-30/31): alem dos
// tres originais, sexologia entrou na extensao de 2026-12-31.
const SENSE_COURSES = new Set(['aconselhamento-familiar', 'psicanalise', 'sexologia', 'consultoria-teologica', 'cuidados-idosos', 'logoterapia', 'hipnoterapia-mentalista', 'terapia-trg', 'analise-comportamento-aplicada', 'terapia-dialitica', 'contacao-terapeutica', 'mindfulness-regulacao-emocional', 'neurociencia-comportamental', 'terapia-aceitacao-compromisso']);

describe('apostila pronta — cursos completos normalizados', () => {
  READY_COURSES.forEach((courseId) => {
    it(`${courseId}: 50 aulas conformes (estrutura + PDF + unicidade)`, () => {
      const lessons = workbookLessons(courseId);
      expect(lessons, courseId).toHaveLength(50);
      const check = SENSE_COURSES.has(courseId) ? expectLessonReadySense : expectLessonReady;
      const allTopics = lessons.flatMap((lesson) => check(`${courseId}/${lesson.id}`, lesson.content));
      expectUniqueParagraphs(courseId, allTopics);
    });
  });
});

// Educacionais: 15 cursos × 25 aulas (linguagem simples), normalizados
// sob o mesmo critério. Entram aqui conforme forem concluídos.
// Sob o critério de SENTIDO desde a extensão de 2026-12-31 (ver
// scripts/adequar_apostilas_sentido_ext.py); os demais seguem no guard
// estrutural do PR #405 até a adequação correspondente.
const SENSE_EDU_COURSES = new Set([
  'autoestima-autoimagem',
  'financas-familia',
  'gestao-emocional-estresse',
  'habitos-produtividade',
  'novos-relacionamentos',
  'sexualidade-conjugal',
  'criacao-educacao-filhos',
  'falar-em-publico',
  'relacionamento-casais',
  'criatividade-solucao-problemas',
  'preparatorio-noivos-namorados',
  'tecnicas-estudo-aprendizagem',
  'sono-qualidade-vida',
  'comunicacao-assertiva',
  'lideranca-equipes',
]);
const READY_EDU_COURSES = [
  'preparatorio-noivos-namorados',
  'criacao-educacao-filhos',
  'relacionamento-casais',
  'sexualidade-conjugal',
  'novos-relacionamentos',
  'falar-em-publico',
  'financas-familia',
  'autoestima-autoimagem',
  'gestao-emocional-estresse',
  'habitos-produtividade',
  'comunicacao-assertiva',
  'tecnicas-estudo-aprendizagem',
  'sono-qualidade-vida',
  'lideranca-equipes',
  'criatividade-solucao-problemas',
];

describe('apostila pronta — educacionais normalizados', () => {
  READY_EDU_COURSES.forEach((courseId) => {
    it(`${courseId}: 25 aulas conformes (estrutura + PDF + unicidade)`, () => {
      const lessons = workbookLessons(courseId);
      expect(lessons, courseId).toHaveLength(25);
      const check = SENSE_EDU_COURSES.has(courseId) ? expectLessonReadySense : expectLessonReady;
      const allTopics = lessons.flatMap((lesson) => check(`${courseId}/${lesson.id}`, lesson.content));
      expectUniqueParagraphs(courseId, allTopics);
    });
  });
});
