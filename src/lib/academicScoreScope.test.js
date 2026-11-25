import { describe, expect, it } from 'vitest';
import { deduplicateAcademicScores, partitionAcademicScores } from './academicScoreScope';
import { buildStudentAcademicData, buildStudentScoreSummary } from './buildStudentAcademicData';

const email = 'aluna@example.com';
const records = {
  studentEmail: email,
  lessons: [{ id: 'lesson-tc' }, { id: 'lesson-psi', course: 'psicanalise' }],
  tasks: [{ id: 'task-tc', title: 'Tarefa TC' }, { id: 'task-psi', course: 'psicanalise', title: 'Tarefa Psi' }],
  exams: [{ id: 'exam-psi', course: 'psicanalise' }],
  forumPosts: [{ id: 'post-tc' }, { id: 'post-psi', course: 'psicanalise' }],
  forumReplies: [{ id: 'reply-psi', post_id: 'post-psi' }],
  pairings: [{ id: 'pair' }],
  mentorships: [{ id: 'general', is_general: true }, { id: 'mentor-psi', course: 'psicanalise' }],
  challenges: [{ id: 'daily-tc' }, { id: 'daily-psi', course: 'psicanalise' }],
  scoreItems: [
    { id: 'tc', student_email: email, category: 'task', ref_id: 'task-tc', verified: true, score: 5 },
    { id: 'psi', student_email: email, category: 'task', ref_id: 'task-psi', verified: true, score: 7, course: 'tcc' },
    { id: 'exam', student_email: email, category: 'exam', ref_id: 'exam:exam-psi', verified: true },
    { id: 'reply', student_email: email, category: 'forum', ref_id: 'reply-psi', verified: true },
    { id: 'challenge', student_email: email, category: 'forum', ref_id: `ofensiva:daily-psi:${email}`, verified: true, course: 'tcc' },
    { id: 'general', student_email: email, category: 'mentorship', ref_id: 'general', verified: true },
    { id: 'pair', student_email: email, category: 'therapist', ref_id: 'therapist_pairing:pair:therapist', verified: true },
    { id: 'manual', student_email: email, category: 'task', ref_id: 'antiga-sem-pai', ref_title: 'Manual sem origem', verified: true, score: 4 },
  ],
};

describe('pontuações legadas sem campo de curso', () => {
  it('usa o pai, mantém atividades gerais e deixa a origem desconhecida para revisão', () => {
    const tc = partitionAcademicScores({ ...records, course: 'tcc' });
    const psi = partitionAcademicScores({ ...records, course: 'psicanalise' });
    expect(tc.scoped.map((item) => item.id)).toEqual(['tc', 'general', 'pair']);
    expect(psi.scoped.map((item) => item.id)).toEqual(['psi', 'exam', 'reply', 'challenge', 'general', 'pair']);
    expect(tc.unresolved.map((item) => item.id)).toEqual(['manual']);
    expect(psi.unresolved.map((item) => item.id)).toEqual(['manual']);
  });

  it('identifica apostilas, podcasts e lives compartilhadas sem inventar origem para chaves inválidas', () => {
    const scoreItems = [
      { id: 'book', category: 'lesson', ref_id: 'apostila:psicanalise-mod1:aula1' },
      { id: 'podcast', category: 'lesson', ref_id: 'podcast:episode' },
      { id: 'live', category: 'live_attendance', ref_id: 'general-live' },
      { id: 'unknown', category: 'lesson', ref_id: 'apostila:livro-desconhecido:aula1' },
    ];
    const parents = { podcasts: [{ id: 'episode', course: 'psicanalise' }], liveSessions: [{ id: 'general-live', is_general: true }] };
    expect(partitionAcademicScores({ ...parents, course: 'psicanalise', scoreItems }).scoped.map((item) => item.id))
      .toEqual(['book', 'podcast', 'live']);
    expect(partitionAcademicScores({ ...parents, course: 'tcc', scoreItems }).scoped.map((item) => item.id)).toEqual(['live']);
    expect(partitionAcademicScores({ ...parents, course: 'tcc', scoreItems }).unresolved.map((item) => item.id)).toEqual(['unknown']);
  });

  it('não atribui ofensiva ou pareamento órfão usando apenas um carimbo de curso', () => {
    const scoreItems = [
      { id: 'daily', category: 'ofensiva', ref_id: `ofensiva:desafio-ausente:${email}`, course: 'psicanalise' },
      { id: 'pair', category: 'task', ref_id: 'therapist_pairing:pareamento-ausente:therapist', course: 'psicanalise' },
    ];
    const result = partitionAcademicScores({ course: 'psicanalise', scoreItems });
    expect(result.scoped).toEqual([]);
    expect(result.unresolved.map((item) => item.id)).toEqual(['daily', 'pair']);
  });

  it('prioriza avaliação manual verificada sobre uma cópia automática de maior valor', () => {
    const automatic = { id: 'auto', category: 'task', ref_id: 'tarefa', verified: true, score: 5 };
    const reviewed = { id: 'manual', category: 'task', ref_id: 'tarefa', verified: true, reviewed_by: 'professor', score: 3 };
    expect(deduplicateAcademicScores([automatic, reviewed])).toEqual([reviewed]);
    expect(deduplicateAcademicScores([reviewed, automatic])).toEqual([reviewed]);
  });

  it('não inclui tarefas, notas ou pontuações desconhecidas em outro curso', () => {
    const tc = buildStudentAcademicData({ ...records, course: 'tcc' });
    expect(tc.rows.map((row) => row.key)).toContain('task_task-tc');
    expect(tc.rows.map((row) => row.key)).not.toContain('task_task-psi');
    const psi = buildStudentScoreSummary({ ...records, course: 'psicanalise' });
    expect(psi.rows.map((row) => row.key)).toContain('task_task-psi');
    expect(psi.rows.map((row) => row.key)).not.toContain('task_task-tc');
    expect(psi.rows.map((row) => row.title)).not.toContain('Manual sem origem');
    expect(psi.unresolvedScores.map((item) => item.id)).toEqual(['manual']);
    const general = buildStudentScoreSummary({ ...records, course: null });
    expect(general.rows.map((row) => row.title)).toContain('Manual sem origem');
  });

  it('não duplica pontuações ou entregas na apostila, ofensiva e relato terapêutico', () => {
    const book = 'apostila:mod1:aula1';
    const challenge = `ofensiva:daily:${email}`;
    const pairing = 'therapist_pairing:pair:therapist';
    const input = {
      studentEmail: email, course: 'tcc',
      lessonProgress: [{ student_email: email, lesson_id: book, watched: true }],
      challenges: [{ id: 'daily', course: 'tcc' }],
      challengeResponses: [
        { id: 'a', student_email: email, challenge_id: 'daily', questions_answered: 1, points_earned: 0.4 },
        { id: 'b', student_email: email, challenge_id: 'daily', questions_answered: 1, points_earned: 0.7 },
      ],
      pairings: [{ id: 'pair', therapist_email: email, therapist_submitted: true }],
      scoreItems: [
        { id: 'book-1', student_email: email, category: 'lesson', ref_id: book, verified: true, score: 3 },
        { id: 'book-2', student_email: email, category: 'lesson', ref_id: book, verified: true, score: 4 },
        { id: 'd-old', student_email: email, category: 'forum', ref_id: challenge, verified: true, score: 0.4 },
        { id: 'd-new', student_email: email, category: 'ofensiva', ref_id: challenge, verified: true, score: 0.7 },
        { id: 'p-old', student_email: email, category: 'therapist', ref_id: pairing, verified: true, score: 10 },
        { id: 'p-new', student_email: email, category: 'task', ref_id: pairing, verified: true, score: 10 },
        { id: 'live', student_email: email, category: 'live_attendance', ref_id: 'live', course: 'tcc', verified: true, score: 9 },
      ],
    };
    const summary = buildStudentScoreSummary(input);
    expect(summary.rows).toHaveLength(3);
    expect(summary.rows.filter((row) => row.category === 'Atividade Complementar')).toHaveLength(0);
    expect(summary.totalScore).toBe(14.7);
    expect(summary.rows.find((row) => row.category === 'Aula Gravada').score).toBe(4);
    expect(summary.rows.find((row) => row.category === 'Ofensiva Diária').score).toBe(0.7);
  });

  it('soma uma atividade manual com origem conhecida uma única vez', () => {
    const result = buildStudentScoreSummary({
      studentEmail: email, course: 'tcc',
      scoreItems: [
        { id: 'one', student_email: email, category: 'task', ref_id: 'manual', course: 'tcc', verified: true, score: 5 },
        { id: 'two', student_email: email, category: 'task', ref_id: 'manual', course: 'tcc', verified: true, score: 6 },
      ],
    });
    expect(result.rows).toHaveLength(1);
    expect(result.totalScore).toBe(6);
  });
});
