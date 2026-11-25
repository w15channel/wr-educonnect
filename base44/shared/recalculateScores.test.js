import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { recalculateScores } from './recalculateScores.js';

const email = 'ana@example.com';
function store(initial = []) {
  const records = initial.map((item) => ({ ...item }));
  const queries = mockEntity(records);
  return {
    records, ...queries,
    create: vi.fn(async (data) => { const item = { id: `created-${records.length + 1}`, ...data }; records.push(item); return item; }),
    update: vi.fn(async (id, data) => { const item = records.find((record) => record.id === id); if (!item) throw new Error(`missing ${id}`); Object.assign(item, data); return { ...item }; }),
    delete: vi.fn(async (id) => { throw new Error(`unexpected deletion: ${id}`); }),
  };
}
function fixture() {
  const entities = {
    AccessCode: store([
      { id: 'tc', student_email: email, course: 'tcc', is_active: true, pontuacao_total: 90, pontuacao_estudos: 99 },
      { id: 'psi', student_email: email, course: 'psicanalise', is_active: true, pontuacao_total: 80, pontuacao_estudos: 99 },
      { id: 'family', student_email: email, course: 'aconselhamento-familiar', is_active: true, pontuacao_total: 70, pontuacao_estudos: 99 },
    ]),
    StudentProfile: store([
      { id: 'ptc', student_email: email, dashboard_course: 'tcc', pontuacao_total: 90 },
      { id: 'ppsi', student_email: email, dashboard_course: 'psicanalise', pontuacao_total: 80 },
      { id: 'ppsi-duplicate', student_email: email, dashboard_course: 'psicanalise', nickname: 'Preservar' },
      { id: 'pambiguous', student_email: email, full_name: 'Perfil geral' },
    ]),
    RecordedLesson: store([{ id: 'tc-lesson', title: 'TC' }, { id: 'family-lesson', title: 'Família', course: 'aconselhamento-familiar' }]),
    LessonProgress: store([
      { id: 'lp1', student_email: email, lesson_id: 'tc-lesson', watched: true },
      { id: 'lp2', student_email: email, lesson_id: 'tc-lesson', watched: true },
      { id: 'lp3', student_email: email, lesson_id: 'family-lesson', watched: true },
    ]),
    Task: store([{ id: 'task-psi', course: 'psicanalise', title: 'Tarefa Psi' }]),
    TaskSubmission: store([{ id: 'ts', student_email: email, task_id: 'task-psi', course: 'tcc', status: 'graded', grade: 4, feedback: 'Avaliação manual' }]),
    Exam: store([{ id: 'exam-psi', course: 'psicanalise', title: 'Prova Psi' }]),
    ExamSubmission: store([{ id: 'es', student_email: email, exam_id: 'exam-psi', course: 'tcc', status: 'graded', grade: 42 }]),
    DailyChallenge: store([{ id: 'd-psi', course: 'psicanalise' }, { id: 'd-tc', course: 'tcc' }]),
    DailyChallengeResponse: store([
      { id: 'dr1', student_email: email, challenge_id: 'd-psi', course: 'tcc', points_earned: 0.7, questions_answered: 4 },
      { id: 'dr2', student_email: email, challenge_id: 'd-tc', course: 'psicanalise', points_earned: 0.3, questions_answered: 2 },
      { id: 'dr3', student_email: email, challenge_id: 'missing', course: 'tcc', points_earned: 0.8, questions_answered: 3 },
    ]),
    ScoreItem: store([
      { id: 'manual-task', student_email: email, category: 'task', ref_id: 'task-psi', score: 4, max_score: 5, verified: true, reviewed_by: 'professor', notes: 'Avaliação manual' },
      { id: 'legacy-daily', student_email: email, category: 'forum', ref_id: `ofensiva:d-psi:${email}`, score: 0.7, max_score: 1, verified: true, notes: 'Observação preservada' },
      { id: 'book', student_email: email, category: 'lesson', ref_id: 'apostila:mod1:mod1-a1', verified: true, score: 2 },
      { id: 'orphan', student_email: email, category: 'quiz', ref_id: 'sem-pai', verified: false, score: 3 },
    ]),
    MonitorHistory: store([{ id: 'monitor-old', course: 'tcc', student_email: email }]),
    LiveSession: store([]), LiveAttendance: store([]), ForumPost: store([]), ForumReply: store([]),
    TherapistPairing: store([]), Mentorship: store([]), Podcast: store([]), User: store([]),
  };
  return { entities, client: { auth: { me: vi.fn().mockResolvedValue({ role: 'admin' }) }, asServiceRole: { entities } } };
}
async function run(client, payload = { confirm_recalculate_all: true }) {
  const request = new Request('https://example.test', { method: 'POST', body: JSON.stringify(payload) });
  const response = await recalculateScores(request, () => client, { delay: async () => {} });
  return { status: response.status, body: await response.json() };
}

describe('recálculo sem apagar histórico e com origem de curso', () => {
  it('exige administrador nativo e confirmação do recálculo global', async () => {
    const { entities, client } = fixture();
    client.auth.me.mockResolvedValueOnce(null);
    expect((await run(client, { automation: { type: 'scheduled' }, admin_email: 'admin@example.com', confirm_recalculate_all: true })).status).toBe(403);
    expect((await run(client, {})).status).toBe(400);
    expect(entities.AccessCode.list).not.toHaveBeenCalled();
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
    expect(entities.ScoreItem.update).not.toHaveBeenCalled();
  });

  it('mantém monitores, perfis e órfãos; usa os pais e só atualiza estudos por matrícula', async () => {
    const { entities, client } = fixture();
    const { status, body } = await run(client);
    expect(status).toBe(200);
    expect(body.success).toBe(true);
    expect(entities.MonitorHistory.delete).not.toHaveBeenCalled();
    expect(entities.MonitorHistory.create).not.toHaveBeenCalled();
    expect(entities.StudentProfile.delete).not.toHaveBeenCalled();
    expect(entities.ScoreItem.delete).not.toHaveBeenCalled();
    expect(entities.ScoreItem.records.find((item) => item.id === 'orphan')).toBeTruthy();
    expect(entities.StudentProfile.records.find((item) => item.id === 'ppsi-duplicate').nickname).toBe('Preservar');
    expect(entities.TaskSubmission.records[0]).toMatchObject({ grade: 4, feedback: 'Avaliação manual' });
    expect(entities.ScoreItem.records.find((item) => item.id === 'manual-task')).toMatchObject({ course: 'psicanalise', score: 4, notes: 'Avaliação manual' });
    expect(entities.ScoreItem.records.find((item) => item.id === 'legacy-daily')).toMatchObject({ course: 'psicanalise', category: 'ofensiva', notes: 'Observação preservada' });
    expect(entities.ScoreItem.records.filter((item) => item.ref_id === `ofensiva:d-psi:${email}`)).toHaveLength(1);
    expect(entities.ScoreItem.records.find((item) => item.ref_id === `ofensiva:d-tc:${email}`)).toMatchObject({ course: 'tcc' });
    expect(entities.ScoreItem.records.find((item) => item.ref_id?.includes('ofensiva:missing:'))).toBeUndefined();
    // A nota de 42% é preservada na entrega; o crédito automático é de 50 pontos.
    expect(entities.ExamSubmission.records[0]).toMatchObject({ grade: 42 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'exam:exam-psi')).toMatchObject({ course: 'psicanalise', score: 50 });
    expect(entities.ScoreItem.records.filter((item) => item.ref_id === 'tc-lesson')).toHaveLength(1);
    expect(entities.AccessCode.records.find((item) => item.id === 'tc')).toMatchObject({ pontuacao_estudos: 4, pontuacao_total: 90 });
    expect(entities.AccessCode.records.find((item) => item.id === 'psi')).toMatchObject({ pontuacao_estudos: 54, pontuacao_total: 80 });
    expect(entities.AccessCode.records.find((item) => item.id === 'family')).toMatchObject({ pontuacao_estudos: 2, pontuacao_total: 70 });
    expect(entities.StudentProfile.update.mock.calls.every(([, data]) => Object.keys(data).join(',') === 'pontuacao_estudos')).toBe(true);
    expect(entities.StudentProfile.update.mock.calls.some(([id]) => id === 'pambiguous')).toBe(false);
    expect(entities.User.update).not.toHaveBeenCalled();
  });

  it('calcula o bônus de fórum com atividades únicas e provas da turma correta', async () => {
    const { entities, client } = fixture();
    entities.AccessCode.records.push({ id: 'bia-tc', student_email: 'bia@example.com', course: 'tcc', is_active: true });
    entities.Exam.records.push({ id: 'exam-tc', course: 'tcc', title: 'Prova TC' });
    entities.ExamSubmission.records.push({ id: 'bia-exam', student_email: 'bia@example.com', exam_id: 'exam-tc', status: 'graded' });
    for (let i = 0; i < 35; i++) entities.LessonProgress.records.push({ id: `dup-${i}`, student_email: email, lesson_id: 'tc-lesson', watched: true });
    entities.ForumPost.records.push(
      { id: 'ana-post', author_email: email, course: 'tcc' },
      { id: 'bia-post', author_email: 'bia@example.com', course: 'tcc' },
    );
    const { status, body } = await run(client);
    expect(status).toBe(200);
    expect(body.forumScoresSkipped).toBe(0);
    expect(body.rankingWarnings).toEqual([]);
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'bia-post')).toMatchObject({ course: 'tcc', score: 0.4 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'ana-post')).toMatchObject({ course: 'tcc', score: 0.3 });
  });

  it('respeita a avaliação manual e não usa a nota de outro curso para o bônus', async () => {
    const { entities, client } = fixture();
    entities.AccessCode.records.push({ id: 'bia-tc', student_email: 'bia@example.com', course: 'tcc', is_active: true });
    entities.Exam.records.push({ id: 'bia-psi-exam', course: 'psicanalise' });
    entities.ScoreItem.records.push(
      { id: 'manual-lesson', student_email: email, category: 'lesson', ref_id: 'tc-lesson', score: 4, max_score: 5, verified: true, reviewed_by: 'professor', notes: 'Nota revisada' },
      { id: 'bia-psi-score', student_email: 'bia@example.com', category: 'exam', ref_id: 'exam:bia-psi-exam', course: 'tcc', score: 80, verified: true },
    );
    entities.ForumPost.records.push(
      { id: 'ana-post', author_email: email, course: 'tcc' },
      { id: 'bia-post', author_email: 'bia@example.com', course: 'tcc' },
    );
    const { body } = await run(client);
    expect(body.rankingWarnings).toEqual([]);
    expect(entities.ScoreItem.records.find((item) => item.id === 'manual-lesson')).toMatchObject({ score: 4, notes: 'Nota revisada' });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'ana-post')).toMatchObject({ score: 0.4 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'bia-post')).toMatchObject({ score: 0.3 });
  });

  it('conta o pareamento global uma vez por ranking, sem duplicar a pontuação entre matrículas', async () => {
    const { entities, client } = fixture();
    const bia = 'bia@example.com';
    entities.AccessCode.records.push(
      { id: 'bia-tc', student_email: bia, course: 'tcc', is_active: true },
      { id: 'bia-psi', student_email: bia, course: 'psicanalise', is_active: true },
    );
    entities.TherapistPairing.records.push({ id: 'pair', therapist_email: bia, therapist_submitted: true });
    entities.ForumPost.records.push(
      { id: 'ana-tc', author_email: email, course: 'tcc' },
      { id: 'bia-tc-post', author_email: bia, course: 'tcc' },
      { id: 'ana-psi', author_email: email, course: 'psicanalise' },
      { id: 'bia-psi-post', author_email: bia, course: 'psicanalise' },
    );
    const { body } = await run(client);
    expect(body.rankingWarnings).toEqual([]);
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'bia-tc-post')).toMatchObject({ score: 0.4 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'ana-tc')).toMatchObject({ score: 0.3 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'ana-psi')).toMatchObject({ score: 0.4 });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'bia-psi-post')).toMatchObject({ score: 0.3 });
    expect(entities.ScoreItem.records.filter((item) => item.ref_id === 'therapist_pairing:pair:therapist')).toHaveLength(1);
  });

  it('não altera bônus de fórum quando a posição pode depender de uma origem desconhecida', async () => {
    const { entities, client } = fixture();
    entities.AccessCode.records.push({ id: 'bia-tc', student_email: 'bia@example.com', course: 'tcc', is_active: true });
    entities.ForumPost.records.push(
      { id: 'ana-post', author_email: email, course: 'tcc' },
      { id: 'bia-post', author_email: 'bia@example.com', course: 'tcc' },
    );
    entities.ScoreItem.records.push(
      { id: 'unknown-score', student_email: email, category: 'task', ref_id: 'sem-origem', verified: true, score: 5 },
      { id: 'existing-forum', student_email: email, category: 'forum', ref_id: 'ana-post', verified: true, score: 0.2, notes: 'Preservar' },
    );
    const { status, body } = await run(client);
    expect(status).toBe(200);
    expect(body.forumScoresSkipped).toBe(2);
    expect(body.rankingWarnings).toContainEqual(expect.objectContaining({ course: 'tcc', reason: 'pontuacao_sem_origem_ou_valor', scoreItemIds: ['unknown-score'] }));
    expect(entities.ScoreItem.records.find((item) => item.id === 'existing-forum')).toMatchObject({ score: 0.2, notes: 'Preservar' });
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'bia-post')).toBeUndefined();
  });

  it('preserva uma avaliação manual sem valor e bloqueia o cache afetado', async () => {
    const { entities, client } = fixture();
    entities.ScoreItem.records.push({ id: 'manual-invalid', student_email: email, category: 'lesson', ref_id: 'tc-lesson',
      verified: true, reviewed_by: 'professor', score: null, max_score: 5, notes: 'Revisar nota' });
    entities.ForumPost.records.push({ id: 'tc-post', author_email: email, course: 'tcc' });
    const { status, body } = await run(client);
    expect(status).toBe(200);
    expect(body.rankingWarnings).toContainEqual(expect.objectContaining({ course: 'tcc', scoreItemIds: ['manual-invalid'] }));
    expect(body.cacheWarnings).toContainEqual(expect.objectContaining({ course: 'tcc', reason: 'valor_de_pontuacao_invalido' }));
    expect(entities.ScoreItem.records.find((item) => item.id === 'manual-invalid')).toMatchObject({ score: null, notes: 'Revisar nota' });
    expect(entities.ScoreItem.update.mock.calls.some(([id]) => id === 'manual-invalid')).toBe(false);
    expect(entities.AccessCode.update.mock.calls.some(([id]) => id === 'tc')).toBe(false);
    expect(entities.ScoreItem.records.find((item) => item.ref_id === 'tc-post')).toBeUndefined();
  });

  it('uma pontuação verificada sem origem bloqueia o cache sem apagar a evidência', async () => {
    const { entities, client } = fixture();
    entities.ScoreItem.records.push({ id: 'ambiguous', student_email: email, category: 'task', ref_id: 'sem-pai', verified: true, score: 5 });
    const { status, body } = await run(client);
    expect(status).toBe(200);
    expect(body.cacheWarnings).toContainEqual(expect.objectContaining({ reason: 'origem_nao_identificada' }));
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    expect(entities.ScoreItem.delete).not.toHaveBeenCalled();
  });

  it('usa a melhor resposta de ofensiva duplicada e preserva ambas as entregas', async () => {
    const { entities, client } = fixture();
    entities.DailyChallengeResponse.records.push({ id: 'dr4', student_email: 'ANA@example.com', challenge_id: 'd-psi', points_earned: 0.9, questions_answered: 5 });
    const { status } = await run(client);
    expect(status).toBe(200);
    expect(entities.ScoreItem.records.find((item) => item.id === 'legacy-daily')).toMatchObject({ score: 0.9, course: 'psicanalise' });
    expect(entities.DailyChallengeResponse.records.filter((item) => item.challenge_id === 'd-psi')).toHaveLength(2);
    expect(entities.DailyChallengeResponse.delete).not.toHaveBeenCalled();
  });

  it('relata a quantidade confirmada quando uma onda de gravações falha parcialmente', async () => {
    const { entities, client } = fixture();
    entities.ScoreItem.create.mockRejectedValueOnce(new Error('falha simulada'));
    const { status, body } = await run(client);
    expect(status).toBe(500);
    expect(body.success).toBe(false);
    expect(body.error).toContain('falha simulada');
    expect(body.createdScores).toBeGreaterThan(0);
    expect(body.createdScores).toBe(entities.ScoreItem.records.filter((item) => item.id.startsWith('created-')).length);
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
  });

  it('uma falha inicial de leitura impede todas as escritas', async () => {
    const { entities, client } = fixture();
    entities.Exam.list.mockRejectedValue(new Error('offline'));
    const { status, body } = await run(client);
    expect(status).toBe(500);
    expect(body.error).toContain('offline');
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
    expect(entities.ScoreItem.update).not.toHaveBeenCalled();
    expect(entities.TaskSubmission.update).not.toHaveBeenCalled();
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
  });
});
