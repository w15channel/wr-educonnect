import { describe, expect, it } from 'vitest';
import { PROFESSOR_LINE, countWords } from '@/lib/apostilaStructure';
import {
  behavioralEducationalCurricula,
  behavioralProfissionalCurricula,
} from '@/components/courses/behavioralCurricula';

// Aulas publicadas dos cursos comportamentais: enquanto um módulo não tem
// conteúdo próprio, ele exibe o starter content (fora deste escopo).
//
// Contrato em dois níveis (definição do usuário, 2026-12-20):
// - REDUZIDO (novos cursos, produção acelerada): título + UM parágrafo de
//   ~6 linhas com o conteúdo traçado. Será expandido posteriormente para o
//   critério completo, capítulo a capítulo.
// - COMPLETO (cursos antigos e TRG, já publicados): cabeçalho institucional,
//   seis tópicos em maiúsculas, parágrafos desenvolvidos, ≥1200 palavras.
const courses = { ...behavioralProfissionalCurricula, ...behavioralEducationalCurricula };
const completed = [];
for (const [course, modules] of Object.entries(courses)) {
  modules.forEach(([subtitle, lessons], moduleIndex) => {
    lessons.forEach(([title, content], lessonIndex) => {
      if (String(content || '').trim()) {
        completed.push({
          label: `${course} mod${moduleIndex + 1} aula${lessonIndex + 1}: ${title}`,
          content,
        });
      }
    });
  });
}

const isFull = (content) => content.includes(PROFESSOR_LINE);
const full = completed.filter(({ content }) => isFull(content));
const reduced = completed.filter(({ content }) => !isFull(content));

describe('aulas publicadas dos cursos comportamentais', () => {
  it('acompanha o andamento da publicação módulo a módulo', () => {
    expect(completed.length).toBeGreaterThan(0);
  });

  it('não usa HTML nem marcações de template em nenhuma aula', () => {
    completed.forEach(({ label, content }) => {
      expect(content, label).not.toMatch(/<[^>]+>/);
      expect(content, label).not.toContain('`');
      expect(content, label).not.toContain('${');
    });
  });

  describe('nível completo (cursos antigos e TRG)', () => {
    it('mantém cabeçalho institucional e seis tópicos em maiúsculas', () => {
      full.forEach(({ label, content }) => {
        expect(content, label).toContain(PROFESSOR_LINE);

        const blocks = content.split(/\n{2,}/);
        const headings = blocks.filter((block) => /^\d\. /.test(block));
        expect(headings.map((h) => h.match(/^(\d)\./)?.[1]), label).toEqual(['1', '2', '3', '4', '5', '6']);
        headings.forEach((heading) => {
          expect(heading, label).toBe(heading.toLocaleUpperCase('pt-BR'));
        });
      });
    });

    it('mantém conteúdo substancial em cada aula completa', () => {
      full.forEach(({ label, content }) => {
        expect(countWords(content), label).toBeGreaterThanOrEqual(1200);
      });
    });
  });

  describe('nível reduzido (novos cursos — título + parágrafo de ~6 linhas)', () => {
    it('traz título e exatamente um parágrafo traçado por aula', () => {
      reduced.forEach(({ label, content }) => {
        const blocks = content.split(/\n{2,}/).filter((block) => block.trim());
        expect(blocks.length, label).toBe(2);
        expect(blocks[0].trim().length, label).toBeGreaterThan(0);
        expect(blocks[0].split('\n')[0].trim().length, label).toBeLessThanOrEqual(120);
      });
    });

    it('mantém o parágrafo na faixa de seis linhas (40 a 220 palavras)', () => {
      reduced.forEach(({ label, content }) => {
        const body = content.split(/\n{2,}/).filter((block) => block.trim())[1];
        const words = countWords(body);
        expect(words, label).toBeGreaterThanOrEqual(40);
        expect(words, label).toBeLessThanOrEqual(220);
      });
    });
  });

  it('não repete parágrafos entre as aulas publicadas', () => {
    const paragraphs = completed.flatMap(({ content }) => {
      const blocks = content.split(/\n{2,}/).filter((block) => block.trim());
      if (!isFull(content)) return blocks.slice(1); // formato reduzido: só o corpo
      return blocks.filter((block) => !/^\d\. /.test(block) && !block.includes(PROFESSOR_LINE));
    });
    expect(new Set(paragraphs).size, 'parágrafo repetido entre aulas').toBe(paragraphs.length);
  });
});
