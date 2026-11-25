import { describe, expect, it } from 'vitest';
import { buildParticipationRanking, countStudentParticipations, workbookProgressCourse } from './participationUtils';

const student = 'Aluno@Exemplo.com';
const data = {
  lessons: [
    { id: 'video-tc', module_number: 1 },
    { id: 'video-psi', course: 'psicanalise', module_number: 1 },
  ],
  podcasts: [{ id: 'pod-tc' }, { id: 'pod-psi', course: 'psicanalise' }],
  lessonProgresses: [
    ...['video-tc', 'video-psi', 'apostila:mod1:mod1-a1', 'apostila:psicanalise-mod1:psicanalise-aula1', 'podcast:pod-tc', 'podcast:pod-psi', 'podcast:unknown', 'video-unknown', 'checklist:x'].map((lesson_id) => ({ student_email: 'aluno@exemplo.com', lesson_id, watched: true })),
    { student_email: student, lesson_id: 'video-tc', watched: true },
    { student_email: 'other@example.com', lesson_id: 'video-tc', watched: true },
  ],
  tasks: [{ id: 'task-tc', module_number: 1 }, { id: 'task-psi', course: 'psicanalise', module_number: 1 }],
  taskSubmissions: [
    { student_email: student, task_id: 'task-tc', course: 'psicanalise' },
    { student_email: student, task_id: 'task-psi', course: 'tcc' },
    { student_email: student, task_id: 'missing' },
  ],
  exams: [{ id: 'exam-tc', module_ref: 'mod1' }, { id: 'exam-psi', course: 'psicanalise', module_ref: 'mod1' }],
  examSubmissions: [
    { student_email: student, exam_id: 'exam-tc', passed: true },
    { student_email: student, exam_id: 'exam-psi', course: 'tcc', accuracy_percent: 80 },
    { student_email: student, exam_id: 'missing', passed: true },
    { student_email: student, exam_id: 'exam-tc', passed: false },
  ],
  forumPosts: [
    { id: 'tc-mine', author_email: student },
    { id: 'tc-other', author_email: 'other@example.com' },
    { id: 'psi-mine', author_email: student, course: 'psicanalise' },
    { id: 'psi-other', author_email: 'other@example.com', course: 'psicanalise' },
  ],
  forumReplies: [
    { id: 'tc-reply', post_id: 'tc-other', author_email: student },
    { id: 'psi-reply', post_id: 'psi-other', author_email: student, course: 'tcc' },
    { id: 'my-own-post', post_id: 'tc-mine', author_email: student },
    { id: 'orphan', post_id: 'missing', author_email: student },
  ],
  mentorships: [
    { id: 'general', course: 'tcc', is_general: true, participant_emails: ['ALUNO@EXEMPLO.COM'], module_number: 1 },
    { id: 'tc', participant_emails: [student], module_number: 2 },
    { id: 'psi', course: 'psicanalise', participant_emails: [student], module_number: 1 },
    { id: 'cancelled', course: 'psicanalise', is_general: true, status: 'cancelada', participant_emails: [student] },
  ],
  therapistPairings: [{ therapist_email: student, therapist_submitted: true, module_number: 1 }],
  challengeResponses: [
    { challenge_id: 'c-tc', student_email: student, questions_answered: 1 },
    { challenge_id: 'c-psi', student_email: student, course: 'psicanalise', answers: [{ answer: 'ok' }] },
    { challenge_id: 'not-answered', student_email: student, questions_answered: 0 },
  ],
  dailyChallenges: [{ id: 'c-tc', module_number: 1 }, { id: 'c-psi', course: 'psicanalise', module_number: 1 }],
};

describe('participações entre cursos', () => {
  it('reconhece a origem das apostilas atuais e do legado TC', () => {
    expect(workbookProgressCourse('apostila:mod1:mod1-a1')).toBe('tcc');
    expect(workbookProgressCourse('apostila:psicanalise-mod1:psicanalise-aula1')).toBe('psicanalise');
    expect(workbookProgressCourse('apostila:sexologia-mod1:a1')).toBe('sexologia');
    expect(workbookProgressCourse('apostila:aconselhamento-familiar-mod1:a1')).toBe('aconselhamento-familiar');
    expect(workbookProgressCourse('apostila:livro-desconhecido:aula1')).toBeNull();
    expect(workbookProgressCourse('apostila:mod1:')).toBeNull();
  });

  it('conta vídeos, livros, podcasts, tarefas, provas e debates pelo curso de origem', () => {
    const tc = countStudentParticipations(student, data, { course: 'tcc' });
    const psi = countStudentParticipations(student, data, { course: 'psicanalise' });
    expect(tc).toEqual({ total: 11, lessons: 3, tasks: 1, exams: 1, forum: 2, mentorships: 2, therapist: 1, ofensivas: 1 });
    expect(psi).toEqual({ total: 11, lessons: 3, tasks: 1, exams: 1, forum: 2, mentorships: 2, therapist: 1, ofensivas: 1 });
    expect(countStudentParticipations(student, data)).toEqual({ total: 20, lessons: 6, tasks: 2, exams: 2, forum: 4, mentorships: 3, therapist: 1, ofensivas: 2 });
  });

  it('usa o desafio pai para contar ofensivas e não atribui órfãs a uma turma', () => {
    const activity = { ...data, challengeResponses: [
      { challenge_id: 'c-tc', student_email: student, course: 'psicanalise', questions_answered: 1 },
      { challenge_id: 'c-psi', student_email: student, course: 'tcc', questions_answered: 1 },
      { challenge_id: 'missing', student_email: student, course: 'tcc', questions_answered: 1 },
    ] };
    expect(countStudentParticipations(student, activity, { course: 'tcc' }).ofensivas).toBe(1);
    expect(countStudentParticipations(student, activity, { course: 'psicanalise' }).ofensivas).toBe(1);
    expect(countStudentParticipations(student, activity, { course: null }).ofensivas).toBe(3);
  });

  it('contabiliza apenas atividades do módulo e mentoria geral do módulo correspondente', () => {
    expect(countStudentParticipations(student, data, { course: 'psicanalise', moduleNumber: 1 })).toEqual({
      total: 8, lessons: 2, tasks: 1, exams: 1, forum: 0, mentorships: 2, therapist: 1, ofensivas: 1,
    });
    expect(countStudentParticipations('', data).total).toBe(0);
  });

  it('usa o curso da matrícula, não o prefixo textual, para o ranking', () => {
    const codes = [
      { id: 'psi', student_email: student, course: 'psicanalise', code: 'PSI-1' },
      { id: 'tc', student_email: student, course: 'tcc', code: 'OUTRO-1' },
      { id: 'tc-legacy', student_email: 'bia@example.com', code: 'ANTIGO-1' },
      { id: 'other', student_email: 'caio@example.com', course: 'psicanalise', code: 'EDU-1' },
    ];
    expect(buildParticipationRanking(codes, [], {}, { course: 'tcc' }).map((entry) => entry.code.id).sort())
      .toEqual(['tc', 'tc-legacy']);
    expect(buildParticipationRanking(codes, [], {}, { course: 'psicanalise' }).map((entry) => entry.code.id).sort())
      .toEqual(['other', 'psi']);
  });

  it('aplica participação manual somente ao curso inequivocamente vinculado', () => {
    const codes = [
      { id: 'tc', student_email: student, course: 'tcc' },
      { id: 'psi', student_email: student, course: 'psicanalise' },
    ];
    const profiles = [
      { id: 'general', student_email: student, participacoes_manual_ativa: true, participacoes_manual: 99 },
      { id: 'psi-profile', student_email: student, code_id: 'psi', participacoes_manual_ativa: true, participacoes_manual: 7 },
      { id: 'tc-profile', student_email: student, dashboard_course: 'tcc', participacoes_manual_ativa: true, participacoes_manual: 3 },
    ];
    expect(buildParticipationRanking(codes, profiles, data, { course: 'tcc' })[0]).toMatchObject({ total: 3, manualParticipationsActive: true });
    expect(buildParticipationRanking(codes, profiles, data, { course: 'psicanalise' })[0]).toMatchObject({ total: 7, manualParticipationsActive: true });
    expect(buildParticipationRanking(codes, profiles, data, { course: null })[0]).toMatchObject({ total: 20, manualParticipationsActive: false, manualParticipationsAmbiguous: true });
    expect(buildParticipationRanking(codes, [profiles[0]], data, { course: 'psicanalise' })[0]).toMatchObject({ total: 11, manualParticipationsActive: false, manualParticipationsAmbiguous: true });
    expect(buildParticipationRanking(codes, profiles.slice(1), data, { course: 'psicanalise' })[0]).toMatchObject({ total: 7, manualParticipationsActive: true, manualParticipationsAmbiguous: false });
  });

  it('preserva o legado de matrícula única, mas não escolhe valores conflitantes', () => {
    const codes = [{ id: 'tc', student_email: student, course: 'tcc' }];
    const legacy = { student_email: student, participacoes_manual_ativa: true, participacoes_manual: 0 };
    expect(buildParticipationRanking(codes, [legacy], data, { course: 'tcc' })[0]).toMatchObject({ total: 0, manualParticipationsActive: true });
    const conflicting = { ...legacy, dashboard_course: 'tcc', participacoes_manual: 9 };
    expect(buildParticipationRanking(codes, [legacy, conflicting], data, { course: 'tcc' })[0])
      .toMatchObject({ total: 11, manualParticipationsActive: false, manualParticipationsAmbiguous: true });
    const orphanedLink = { ...legacy, code_id: 'ausente', participacoes_manual: 6 };
    expect(buildParticipationRanking(codes, [orphanedLink], data, { course: 'tcc' })[0])
      .toMatchObject({ total: 11, manualParticipationsActive: false, manualParticipationsAmbiguous: true });
  });

  it('mantém ranking geral independente do curso ativo e evita duplicar email com duas matrículas', () => {
    const codes = [
      { id: 'psi', student_email: student, student_name: 'Ana', course: 'psicanalise', created_date: '2026-01-01' },
      { id: 'tc', student_email: 'aluno@exemplo.com', student_name: 'Ana', course: 'tcc', created_date: '2026-01-02' },
      { id: 'admin', student_email: 'admin@example.com', profile_category: 'admin' },
      { id: 'inactive', student_email: 'inativo@example.com', is_active: false },
    ];
    const general = buildParticipationRanking(codes, [], data, { course: null });
    expect(general).toHaveLength(1);
    expect(general[0]).toMatchObject({ email: student, total: 20 });
    expect(buildParticipationRanking(codes, [], data, { course: 'tcc' })[0]).toMatchObject({ email: 'aluno@exemplo.com', total: 11 });
    expect(buildParticipationRanking(codes, [], data, { course: 'psicanalise' })[0]).toMatchObject({ email: student, total: 11 });
  });
});
