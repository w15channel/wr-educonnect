import { describe, expect, it } from 'vitest';
import { PROFESSOR_LINE, countWords } from '@/lib/apostilaStructure';
import {
  behavioralEducationalCurricula,
  behavioralProfissionalCurricula,
} from '@/components/courses/behavioralCurricula';

// Aulas publicadas dos cursos comportamentais: enquanto um módulo não tem
// conteúdo próprio, ele exibe o starter content (fora deste escopo). Toda aula
// publicada segue o contrato da apostila: cabeçalho institucional, seis tópicos
// em maiúsculas e parágrafos desenvolvidos, sem HTML.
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

describe('aulas publicadas dos cursos comportamentais', () => {
  it('acompanha o andamento da publicação módulo a módulo', () => {
    expect(completed.length).toBeGreaterThan(0);
  });

  it('mantém cabeçalho institucional e seis tópicos em maiúsculas', () => {
    completed.forEach(({ label, content }) => {
      expect(content, label).toContain(PROFESSOR_LINE);
      expect(content, label).not.toMatch(/<[^>]+>/);

      const blocks = content.split(/\n{2,}/);
      const headings = blocks.filter((block) => /^\d\. /.test(block));
      expect(headings.map((h) => h.match(/^(\d)\./)?.[1]), label).toEqual(['1', '2', '3', '4', '5', '6']);
      headings.forEach((heading) => {
        expect(heading, label).toBe(heading.toLocaleUpperCase('pt-BR'));
      });
    });
  });

  it('mantém conteúdo substancial em cada aula publicada', () => {
    completed.forEach(({ label, content }) => {
      expect(countWords(content), label).toBeGreaterThanOrEqual(1200);
    });
  });

  it('não repete parágrafos entre as aulas publicadas', () => {
    const paragraphs = completed.flatMap(({ content }) =>
      content
        .split(/\n{2,}/)
        .filter((block) => !/^\d\. /.test(block) && !block.includes(PROFESSOR_LINE))
    );
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
  });
});
