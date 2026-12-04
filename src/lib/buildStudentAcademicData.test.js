import { describe, expect, it } from 'vitest';
import { buildStudentAcademicData } from './buildStudentAcademicData';

describe('histórico acadêmico por matrícula', () => {
  const email = 'aluna@example.com';
  const common = {
    studentEmail: email,
    lessonProgress: [
      { student_email: email, lesson_id: 'apostila:mod1:mod1-a1', watched: true },
      { student_email: email, lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula1', watched: true },
      { student_email: email, lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula1', watched: true },
      { student_email: 'outra@example.com', lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula2', watched: true },
    ],
    challenges: [{ id: 'challenge-tc' }, { id: 'challenge-psi', course: 'psicanalise' }],
    challengeResponses: [
      { student_email: email, challenge_id: 'challenge-tc', course: 'psicanalise', questions_answered: 1 },
      { student_email: email, challenge_id: 'challenge-psi', course: 'tcc', questions_answered: 1 },
      { student_email: email, challenge_id: 'missing', course: 'tcc', questions_answered: 1 },
    ],
  };

  it('não mistura apostilas nem ofensivas de cursos diferentes para o mesmo email', () => {
    const tc = buildStudentAcademicData({ ...common, course: 'tcc' }).rows;
    const psi = buildStudentAcademicData({ ...common, course: 'psicanalise' }).rows;
    expect(tc.filter((row) => row.key.startsWith('apostila_')).map((row) => row.key))
      .toEqual(['apostila_apostila:mod1:mod1-a1']);
    expect(psi.filter((row) => row.key.startsWith('apostila_')).map((row) => row.key))
      .toEqual(['apostila_apostila:psicanalise-mod1:psicanalise-aula1']);
    expect(tc.filter((row) => row.category === 'Ofensiva Diária').map((row) => row.key)).toEqual([`forum_ofensiva:challenge-tc:${email}`]);
    expect(psi.filter((row) => row.category === 'Ofensiva Diária').map((row) => row.key)).toEqual([`forum_ofensiva:challenge-psi:${email}`]);
  });

  it('mantém o comportamento legado de TC para chamadas sem curso', () => {
    const rows = buildStudentAcademicData(common).rows;
    expect(rows.filter((row) => row.key.startsWith('apostila_')).map((row) => row.key))
      .toEqual(['apostila_apostila:mod1:mod1-a1']);
  });
});
