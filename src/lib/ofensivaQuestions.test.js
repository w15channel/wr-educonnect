import { describe, expect, it } from 'vitest';
import { buildOffensiveQuestions } from './ofensivaQuestions';

describe('geração local das ofensivas', () => {
  it('gera 25 questões com cinco temas e IDs em sequência', () => {
    const questions = buildOffensiveQuestions('Módulo 2', [
      'Aula 1 — Comunicação', 'Aula 2 — Escuta', 'Aula 3 — Conflitos', 'Aula 4 — Limites', 'Aula 5 — Prática',
    ]);
    expect(questions).toHaveLength(25);
    expect(questions.map((question) => question.id)).toEqual(Array.from({ length: 25 }, (_, index) => `q${index + 1}`));
    expect(questions[0].text).toContain('Comunicação');
    expect(questions[24].text).toContain('Prática');
    expect(buildOffensiveQuestions('Módulo 1', ['Aula única'])).toEqual([]);
  });
});