import { describe, expect, it } from 'vitest';
import { jsPDF } from 'jspdf';
import { PROFESSOR_LINE, analyzeLesson, parseLesson } from '@/lib/apostilaStructure';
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

function expectLessonReady(label, content) {
  expect(content, label).toContain(PROFESSOR_LINE);
  expect(content, label).not.toMatch(/<[^>]+>/);
  const topics = parseLesson(content);
  expect(topics, label).toHaveLength(6);
  const analysis = analyzeLesson(topics);
  expect(analysis.issues, label).toEqual([]);
  expect(analysis.valid, label).toBe(true);
  topics.forEach((topic, index) => {
    expect(topicFitsOnePageAtBaseFont(topic, index === 0), `${label} tópico ${index + 1} em 1 página`).toBe(true);
  });
  return topics;
}

function expectUniqueParagraphs(label, allTopics) {
  const paragraphs = allTopics.flatMap((topic) => topic.paragraphs);
  expect(new Set(paragraphs).size, `${label}: parágrafos únicos`).toBe(paragraphs.length);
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
  it('todas as 50 aulas da TC estão conformes', () => {
    const allTopics = READY_TC.flatMap((id) => expectLessonReady(id, tcLessons.get(id)));
    expectUniqueParagraphs('TC', allTopics);
  });
});

describe('apostila pronta — cursos completos normalizados', () => {
  READY_COURSES.forEach((courseId) => {
    it(`${courseId}: 50 aulas conformes (estrutura + PDF + unicidade)`, () => {
      const lessons = workbookLessons(courseId);
      expect(lessons, courseId).toHaveLength(50);
      const allTopics = lessons.flatMap((lesson) => expectLessonReady(`${courseId}/${lesson.id}`, lesson.content));
      expectUniqueParagraphs(courseId, allTopics);
    });
  });
});

// Educacionais: 15 cursos × 25 aulas (linguagem simples), normalizados
// sob o mesmo critério. Entram aqui conforme forem concluídos.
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
      const allTopics = lessons.flatMap((lesson) => expectLessonReady(`${courseId}/${lesson.id}`, lesson.content));
      expectUniqueParagraphs(courseId, allTopics);
    });
  });
});
