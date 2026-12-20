import { describe, expect, it } from 'vitest';
import { courseExamBlueprints, EXAM_MAX_GRADE, EXAM_CHOICE_COUNT, EXAM_TEXT_COUNT } from './courseExams.ts';
import { courseTaskBlueprints } from './courseTasks.ts';

const PROFESSIONAL = ['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar', 'cuidados-idosos', 'consultoria-teologica'];
const EDUCATIONAL = ['preparatorio-noivos-namorados', 'criacao-educacao-filhos', 'relacionamento-casais', 'sexualidade-conjugal', 'novos-relacionamentos'];

describe('provas-base por curso e módulo', () => {
  const blueprints = courseExamBlueprints();

  it('cobre os onze cursos com uma prova por módulo', () => {
    expect(blueprints).toHaveLength(85);
    for (const course of PROFESSIONAL) {
      const exams = blueprints.filter((item) => item.course === course);
      expect(exams, course).toHaveLength(10);
      expect(exams.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    for (const course of EDUCATIONAL) {
      const exams = blueprints.filter((item) => item.course === course);
      expect(exams, course).toHaveLength(5);
      expect(exams.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5]);
    }
  });

  it('mantém títulos únicos, nota e vínculo de módulo coerentes', () => {
    const titles = blueprints.map((item) => item.title);
    expect(new Set(titles).size).toBe(titles.length);
    blueprints.forEach((item) => {
      expect(item.max_grade).toBe(EXAM_MAX_GRADE);
      expect(item.title).toContain(`Prova ${item.module_number} — `);
      expect(item.module_ref).toBe(`mod${item.module_number}`);
      expect(item.courseLabel.trim().length).toBeGreaterThan(0);
    });
  });

  it('gera 5 questões de múltipla escolha e 5 discursivas por prova', () => {
    blueprints.forEach((item) => {
      const choice = item.quiz_questions.filter((q) => q.answer_type === 'choice');
      const text = item.quiz_questions.filter((q) => q.answer_type === 'text');
      expect(choice, item.title).toHaveLength(EXAM_CHOICE_COUNT);
      expect(text, item.title).toHaveLength(EXAM_TEXT_COUNT);
      expect(item.quiz_questions).toHaveLength(EXAM_CHOICE_COUNT + EXAM_TEXT_COUNT);
    });
  });

  it('valida alternativas, gabarito e enunciados das questões', () => {
    const seenQuestions = new Set();
    blueprints.forEach((item) => {
      item.quiz_questions.forEach((q) => {
        expect(q.question.trim().length, item.title).toBeGreaterThan(10);
        const key = `${item.course}:${item.module_number}:${q.question}`;
        expect(seenQuestions.has(key), `questão duplicada: ${q.question.slice(0, 60)}`).toBe(false);
        seenQuestions.add(key);
        if (q.answer_type === 'choice') {
          expect(q.options, item.title).toHaveLength(4);
          q.options.forEach((option) => expect(option.trim().length, item.title).toBeGreaterThan(0));
          expect(Number.isInteger(q.correct_index), item.title).toBe(true);
          expect(q.correct_index, item.title).toBeGreaterThanOrEqual(0);
          expect(q.correct_index, item.title).toBeLessThanOrEqual(3);
        } else {
          expect(q.options, item.title).toBeUndefined();
          expect(q.correct_index, item.title).toBeUndefined();
        }
      });
    });
    expect(seenQuestions.size).toBe(85 * (EXAM_CHOICE_COUNT + EXAM_TEXT_COUNT));
  });

  it('descreve a prova com os conteúdos do módulo correspondente', () => {
    const taskMeta = new Map(
      courseTaskBlueprints().map((item) => [`${item.course}:${item.module_number}`, item]),
    );
    blueprints.forEach((item) => {
      const task = taskMeta.get(`${item.course}:${item.module_number}`);
      expect(task, item.title).toBeTruthy();
      expect(item.description).toContain(`Módulo ${item.module_number}`);
      expect(item.description).toContain('Conteúdos avaliados (apostila):');
      const bullets = item.description.split('\n').filter((line) => line.startsWith('• '));
      expect(bullets, item.title).toHaveLength(5);
    });
  });
});
