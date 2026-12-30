import { describe, expect, it } from 'vitest';
import { PROFESSOR_LINE, countWords } from '@/lib/apostilaStructure';
import { MOD2 } from './mod2.js';
import { MOD3 } from './mod3.js';
import { MOD4 } from './mod4.js';
import { MOD5 } from './mod5.js';

// Aulas que eram rascunhos com um parágrafo por tópico e foram completadas
// seguindo o formato das demais aulas da apostila TC: seis tópicos com
// parágrafos desenvolvidos, cabeçalho institucional e conteúdo substancial.
const COMPLETED_LESSONS = [
  ...MOD2.lessons,
  ...MOD3.lessons,
  ...MOD4.lessons,
  MOD5.lessons[0],
];

describe('aulas completas da apostila TC (módulos 2 a 5)', () => {
  it('mantém os seis tópicos em maiúsculas e parágrafos desenvolvidos em cada aula', () => {
    COMPLETED_LESSONS.forEach((lesson) => {
      const label = lesson.id;
      expect(lesson.content, label).toContain(PROFESSOR_LINE);
      expect(lesson.content, label).not.toMatch(/<[^>]+>/);

      const blocks = lesson.content.split(/\n{2,}/);
      const headings = blocks.filter((block) => /^\d\. /.test(block));
      expect(headings.map((h) => h.match(/^(\d)\./)?.[1]), label).toEqual(['1', '2', '3', '4', '5', '6']);
      headings.forEach((heading) => {
        expect(heading, label).toBe(heading.toLocaleUpperCase('pt-BR'));
        expect(countWords(heading.replace(/^\d\.\s*/, '')), label).toBeLessThanOrEqual(16);
      });

      const paragraphs = blocks.filter((block) => !/^\d\. /.test(block) && !block.includes(PROFESSOR_LINE));
      expect(paragraphs.length, label).toBe(36);
      paragraphs.forEach((paragraph, index) => {
        // Critério de sentido (2026-12-30): parágrafo-frase completo de
        // 20–95 palavras — ver generatorCriteria.test.js. O piso de 40
        // palavras forçava o antigo fatiamento no meio da frase.
        expect(countWords(paragraph), `${label} parágrafo ${index + 1}`).toBeGreaterThanOrEqual(20);
        expect(countWords(paragraph), `${label} parágrafo ${index + 1}`).toBeLessThanOrEqual(95);
      });

      expect(countWords(lesson.content), label).toBeGreaterThanOrEqual(1700);
    });
  });

  it('não repete parágrafos entre as aulas completadas', () => {
    const paragraphs = COMPLETED_LESSONS.flatMap((lesson) =>
      lesson.content.split(/\n{2,}/).filter((block) => !/^\d\. /.test(block) && !block.includes(PROFESSOR_LINE))
    );
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
  });

  it('preserva identificadores e títulos das aulas (progresso dos alunos)', () => {
    expect(MOD2.lessons.map((l) => l.id)).toEqual(['mod2-a1', 'mod2-a2', 'mod2-a3', 'mod2-a4', 'mod2-a5']);
    expect(MOD3.lessons.map((l) => l.id)).toEqual(['mod3-a1', 'mod3-a2', 'mod3-a3', 'mod3-a4', 'mod3-a5']);
    expect(MOD4.lessons.map((l) => l.id)).toEqual(['mod4-a1', 'mod4-a2', 'mod4-a3', 'mod4-a4', 'mod4-a5']);
    expect(MOD2.lessons[0].title).toBe('Aula 1 — Escuta Ativa: O Que Fazer Quando o Silêncio é Resistência');
    expect(MOD3.lessons[4].title).toBe('Aula 5 — Como Transformar Dependência Em Autossuficiência: Da Limitação à Autonomia');
    expect(MOD4.lessons[0].title).toBe('Aula 1 — Manejo da Simbiose Patológica: O Paciente Que Quer Ser Você');
    expect(MOD5.lessons[0].title).toBe('Aula 1 — O Que É Luto de Verdade — Além da Morte');
    // As demais aulas do módulo 5 já eram completas e não foram tocadas.
    expect(MOD5.lessons).toHaveLength(5);
  });
});
