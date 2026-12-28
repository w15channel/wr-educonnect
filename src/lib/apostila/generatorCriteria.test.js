import { describe, expect, it } from 'vitest';
import { jsPDF } from 'jspdf';
import { PROFESSOR_LINE, analyzeLesson, parseLesson } from '@/lib/apostilaStructure';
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
//   grande): nada "sobra" para a página seguinte nem precisa de redução.
// A lista READY registra as aulas já ajustadas; ao concluir um curso,
// acrescente seus IDs (ou crie a lista do curso) mantendo as asserções.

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

const TC_MODULES = [MOD1, MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10];
const tcLessons = new Map(TC_MODULES.flatMap((mod) => mod.lessons.map((lesson) => [lesson.id, lesson])));

// Aulas da TC já ajustadas ao critério completo (módulo 1 normalizado +
// aulas do gerador no módulo 5). Expandir módulo a módulo/curso a curso.
// Nota: mod6-a1..a4 passam na estrutura 60–65, mas repetem os mesmos 3
// parágrafos nos 6 tópicos (artefato do fallback do gerador) — exigem
// reescrita de conteúdo antes de entrarem no registro.
const READY_TC = [
  'mod1-a1', 'mod1-a2', 'mod1-a3', 'mod1-a4', 'mod1-a5',
  'mod5-a2', 'mod5-a3', 'mod5-a4', 'mod5-a5',
];

describe('apostila pronta — critérios do gerador + PDF 1 tópico/página (TC)', () => {
  it('todas as aulas registradas estão conformes e existem', () => {
    READY_TC.forEach((id) => {
      expect(tcLessons.has(id), `aula registrada inexistente: ${id}`).toBe(true);
    });
  });

  it('cada aula pronta tem cabeçalho, 6 tópicos e parágrafos de 60–65 palavras', () => {
    READY_TC.forEach((id) => {
      const { content } = tcLessons.get(id);
      expect(content, id).toContain(PROFESSOR_LINE);
      expect(content, id).not.toMatch(/<[^>]+>/);
      const topics = parseLesson(content);
      expect(topics, id).toHaveLength(6);
      const analysis = analyzeLesson(topics);
      expect(analysis.issues, id).toEqual([]);
      expect(analysis.valid, id).toBe(true);
    });
  });

  it('cada tópico ocupa exatamente 1 página do PDF na fonte-base (sem sobrar)', () => {
    READY_TC.forEach((id) => {
      const topics = parseLesson(tcLessons.get(id).content);
      topics.forEach((topic, index) => {
        expect(topicFitsOnePageAtBaseFont(topic, index === 0), `${id} tópico ${index + 1}`).toBe(true);
      });
    });
  });

  it('não repete parágrafos entre as aulas prontas', () => {
    const paragraphs = READY_TC.flatMap((id) => parseLesson(tcLessons.get(id).content)
      .flatMap((topic) => topic.paragraphs));
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
  });
});
