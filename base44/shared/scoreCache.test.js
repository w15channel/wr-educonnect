import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { buildScoreCachePlan, fetchAllEntityRecords, refreshScopedScoreCache, synchronizeScoreCache } from './scoreCache.js';

const email = 'ana@example.com';
const codes = [
  { id: 'tc', student_email: email, course: 'tcc', is_active: true, pontuacao_total: 80, pontuacao_estudos: 40 },
  { id: 'psi', student_email: email, course: 'psicanalise', is_active: true, pontuacao_total: 80, pontuacao_estudos: 40 },
  { id: 'old', student_email: email, course: 'sexologia', is_active: false, pontuacao_total: 9 },
];
const profiles = [
  { id: 'p-tc', student_email: email, dashboard_course: 'tcc' },
  { id: 'p-psi', student_email: email, dashboard_course: 'psicanalise' },
  { id: 'p-general', student_email: email, full_name: 'Ana' },
];
const parents = {
  lessons: [{ id: 'l-tc' }],
  exams: [{ id: 'exam-psi', course: 'psicanalise' }],
  challenges: [{ id: 'challenge-psi', course: 'psicanalise' }],
  mentorships: [{ id: 'mentor', course: 'tcc', is_general: true }],
  pairings: [{ id: 'pair' }],
};
const scoreItems = [
  { id: 'l', student_email: email, category: 'lesson', ref_id: 'l-tc', score: 2, verified: true },
  { id: 'exam-a', student_email: email, category: 'exam', ref_id: 'exam:exam-psi', score: 40, verified: true },
  { id: 'exam-b', student_email: email, category: 'exam', ref_id: 'exam-psi', score: 50, verified: true },
  { id: 'daily-old', student_email: email, category: 'forum', ref_id: `ofensiva:challenge-psi:${email}`, score: 0.4, verified: true },
  { id: 'daily-new', student_email: email, category: 'ofensiva', ref_id: `ofensiva:challenge-psi:${email}`, score: 0.7, verified: true },
  { id: 'pair', student_email: email, category: 'task', ref_id: 'therapist_pairing:pair:therapist', score: 10, verified: true },
  { id: 'mentor', student_email: email, category: 'mentorship', ref_id: 'mentor', score: 10, verified: true },
  { id: 'live', student_email: email, category: 'live_attendance', ref_id: 'missing', score: 99, verified: true },
];

function entity(records) {
  return { ...mockEntity(records), update: vi.fn(async () => ({})) };
}
function stores() {
  return {
    ScoreItem: entity(scoreItems), AccessCode: entity(codes), StudentProfile: entity(profiles),
    RecordedLesson: entity(parents.lessons), Podcast: entity([]), Task: entity([]), Exam: entity(parents.exams),
    ForumPost: entity([]), ForumReply: entity([]), Mentorship: entity(parents.mentorships),
    TherapistPairing: entity(parents.pairings), DailyChallenge: entity(parents.challenges), LiveSession: entity([]),
  };
}

describe('cache acadêmico por matrícula', () => {
  it('usa as origens, deduplica versões legadas e preserva perfis ambíguos', () => {
    const plan = buildScoreCachePlan({ scoreItems, accessCodes: codes, profiles, parents });
    expect(plan.totals[`${email}|tcc`]).toMatchObject({ total: 22, study: 2 });
    expect(plan.totals[`${email}|psicanalise`]).toMatchObject({ total: 70.7, study: 50 });
    expect(plan.writes.find((item) => item.id === 'tc').values).toEqual({ pontuacao_total: 22, pontuacao_estudos: 2 });
    expect(plan.writes.find((item) => item.id === 'psi').values).toEqual({ pontuacao_total: 70.7, pontuacao_estudos: 50 });
    expect(plan.writes.some((item) => item.id === 'old' || item.id === 'p-general')).toBe(false);
    expect(plan.warnings).toContainEqual(expect.objectContaining({ reason: 'perfil_sem_matricula_identificada' }));
  });

  it('não altera nenhuma matrícula quando uma nota verificada não tem origem', () => {
    const orphan = { id: 'orphan', student_email: email, category: 'task', ref_id: 'unknown', score: 5, verified: true };
    const plan = buildScoreCachePlan({ scoreItems: [...scoreItems, orphan], accessCodes: codes, profiles, parents });
    expect(plan.writes).toEqual([]);
    expect(plan.warnings).toEqual(expect.arrayContaining([
      expect.objectContaining({ course: 'tcc', reason: 'origem_nao_identificada', count: 1 }),
      expect.objectContaining({ course: 'psicanalise', reason: 'origem_nao_identificada', count: 1 }),
    ]));
  });

  it('não grava o cache de um curso com nota verificada sem valor numérico', () => {
    for (const value of [null, undefined, '', '   ', NaN, Infinity, true]) {
      const invalid = { id: 'invalid-tc', student_email: email, category: 'lesson', ref_id: 'l-tc', score: value, verified: true };
      const plan = buildScoreCachePlan({ scoreItems: [...scoreItems, invalid], accessCodes: codes, profiles, parents });
      expect(plan.writes.some((write) => write.id === 'tc' || write.id === 'p-tc')).toBe(false);
      expect(plan.writes.some((write) => write.id === 'psi')).toBe(true);
      expect(plan.warnings).toContainEqual(expect.objectContaining({ course: 'tcc', reason: 'valor_de_pontuacao_invalido', scoreItemIds: ['invalid-tc'] }));
    }
    const zero = { id: 'zero-tc', student_email: email, category: 'lesson', ref_id: 'l-tc', score: 0, verified: true };
    const plan = buildScoreCachePlan({ scoreItems: [zero], accessCodes: codes, profiles, parents });
    expect(plan.totals[`${email}|tcc`]).toMatchObject({ total: 0, study: 0 });
  });

  it('não ignora pontuação cujo pai declara um curso desconhecido', () => {
    const invalidOrigin = { id: 'unknown-course', student_email: email, category: 'lesson', ref_id: 'unknown-course-lesson', score: 5, verified: true };
    const plan = buildScoreCachePlan({ scoreItems: [...scoreItems, invalidOrigin], accessCodes: codes, profiles,
      parents: { ...parents, lessons: [...parents.lessons, { id: 'unknown-course-lesson', course: 'curso-desconhecido' }] } });
    expect(plan.writes).toEqual([]);
    expect(plan.warnings).toEqual(expect.arrayContaining([
      expect.objectContaining({ course: 'tcc', reason: 'origem_nao_identificada' }),
      expect.objectContaining({ course: 'psicanalise', reason: 'origem_nao_identificada' }),
    ]));
  });

  it('preserva o total manual e não zera uma matrícula sem atividades identificadas', () => {
    const manualProfile = { ...profiles[0], pontuacao_total_manual_ativa: true, pontuacao_total: 88 };
    const plan = buildScoreCachePlan({ scoreItems: scoreItems.slice(0, 1), accessCodes: codes, profiles: [manualProfile, profiles[1]], parents });
    expect(plan.writes.find((item) => item.id === 'tc').values).toEqual({ pontuacao_estudos: 2 });
    expect(plan.writes.find((item) => item.id === 'p-tc').values).toEqual({ pontuacao_estudos: 2 });
    expect(plan.writes.some((item) => item.id === 'psi' || item.id === 'p-psi')).toBe(false);
    expect(plan.warnings).toContainEqual(expect.objectContaining({ course: 'psicanalise', reason: 'sem_pontuacao_identificada' }));
  });

  it('permite recalcular somente estudos sem sobrescrever totais publicados', () => {
    const plan = buildScoreCachePlan({ scoreItems, accessCodes: codes, profiles, parents, studyOnly: true });
    expect(plan.writes.length).toBeGreaterThan(0);
    expect(plan.writes.every((write) => Object.keys(write.values).join(',') === 'pontuacao_estudos')).toBe(true);
  });

  it('identifica perfil sem course somente quando existe vínculo claro', () => {
    const linked = { id: 'linked', student_email: email, code_id: 'psi' };
    const conflicting = { id: 'conflict', student_email: email, code_id: 'psi', dashboard_course: 'tcc' };
    const missingLink = { id: 'missing-link', student_email: email, code_id: 'unknown', dashboard_course: 'tcc' };
    const plan = buildScoreCachePlan({ scoreItems, accessCodes: codes, profiles: [linked, conflicting, missingLink], parents });
    expect(plan.writes.find((item) => item.id === 'linked').values.pontuacao_total).toBe(70.7);
    expect(plan.writes.some((item) => item.id === 'conflict' || item.id === 'missing-link')).toBe(false);
  });

  it('consulta os pais antes de gravar e restringe a atualização ao curso solicitado', async () => {
    const entities = stores();
    const result = await synchronizeScoreCache(entities, { targetEmail: email, targetCourse: 'psicanalise' });
    expect(entities.AccessCode.update).toHaveBeenCalledTimes(1);
    expect(entities.AccessCode.update).toHaveBeenCalledWith('psi', { pontuacao_total: 70.7, pontuacao_estudos: 50 });
    expect(entities.StudentProfile.update).toHaveBeenCalledTimes(1);
    expect(entities.StudentProfile.update.mock.calls[0][0]).toBe('p-psi');
    expect(result.failures).toEqual([]);
    expect(result.totals[`${email}|tcc`]).toBeUndefined();
  });

  it('inclui registros antigos com outras combinações de caixa e espaços no e-mail', async () => {
    const entities = stores();
    entities.ScoreItem = entity([
      { id: 'one', student_email: '  ANA@Example.COM ', category: 'lesson', ref_id: 'l-tc', score: 2, verified: true },
      { id: 'two', student_email: 'ana@example.com', category: 'lesson', ref_id: 'apostila:mod1:mod1-a1', score: 2, verified: true },
    ]);
    const result = await synchronizeScoreCache(entities, { targetEmail: 'Ana@example.com', targetCourse: 'tcc' });
    expect(result.totals[`${email}|tcc`]).toMatchObject({ total: 4, study: 4 });
    expect(entities.AccessCode.update).toHaveBeenCalledWith('tc', { pontuacao_total: 4, pontuacao_estudos: 4 });
    expect(entities.ScoreItem.list).toHaveBeenCalled();
  });

  it('pagina registros e rejeita páginas repetidas em vez de gravar uma leitura incompleta', async () => {
    const rows = Array.from({ length: 501 }, (_, i) => ({ id: String(i), created_date: String(i).padStart(3, '0') }));
    const source = mockEntity(rows);
    expect(await fetchAllEntityRecords(source)).toHaveLength(501);
    expect(source.list).toHaveBeenCalledWith('-created_date', 500, 500);
    const repeating = { list: vi.fn().mockResolvedValue(rows.slice(0, 500)) };
    await expect(fetchAllEntityRecords(repeating)).rejects.toThrow('Paginação inconsistente');
  });

  it('atualiza o cache scoped diretamente sem chamar outra função com automação declarada', async () => {
    const entities = stores();
    entities.StudentProfile = entity(profiles.filter((profile) => profile.id !== 'p-general'));
    const result = await refreshScopedScoreCache(entities, email, 'psicanalise');
    expect(result).toEqual({ cache_synchronized: true });
    expect(entities.AccessCode.update).toHaveBeenCalledTimes(1);
    expect(entities.AccessCode.update).toHaveBeenCalledWith('psi', { pontuacao_total: 70.7, pontuacao_estudos: 50 });
  });

  it('nunca inicia atualização global quando faltam aluno ou curso, e relata falhas parciais', async () => {
    const entities = stores();
    expect(await refreshScopedScoreCache(entities, '', 'tcc')).toMatchObject({ cache_synchronized: false });
    expect(await refreshScopedScoreCache(entities, email, '')).toMatchObject({ cache_synchronized: false });
    expect(entities.ScoreItem.list).not.toHaveBeenCalled();
    entities.AccessCode.update.mockRejectedValueOnce(new Error('offline'));
    const result = await refreshScopedScoreCache(entities, email, 'psicanalise');
    expect(result).toMatchObject({ cache_synchronized: false });
    expect(result.cache_warning).toContain('outras podem ter sido aplicadas');
    expect(entities.StudentProfile.update).toHaveBeenCalledTimes(1);
  });

  it('relata ambiguidade e falhas de leitura do cache', async () => {
    const entities = stores();
    entities.ScoreItem = entity([{ id: 'orphan', student_email: email, category: 'task', ref_id: 'desconhecido', score: 5, verified: true }]);
    let result = await refreshScopedScoreCache(entities, email, 'psicanalise');
    expect(result).toMatchObject({ cache_synchronized: false, cache_warnings: [expect.objectContaining({ reason: 'origem_nao_identificada' })] });
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    entities.ScoreItem.list.mockRejectedValueOnce(new Error('offline'));
    result = await refreshScopedScoreCache(entities, email, 'psicanalise');
    expect(result.cache_warning).toContain('offline');
  });

  it('uma falha ao consultar a origem impede todas as escritas', async () => {
    const entities = stores();
    entities.Exam.filter.mockRejectedValue(new Error('offline'));
    await expect(synchronizeScoreCache(entities, { targetEmail: email })).rejects.toThrow('offline');
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    expect(entities.StudentProfile.update).not.toHaveBeenCalled();
  });

  it('relata escritas parcialmente aplicadas sem apagar registros', async () => {
    const entities = stores();
    entities.AccessCode.update.mockRejectedValueOnce(new Error('offline'));
    const result = await synchronizeScoreCache(entities, { targetEmail: email, targetCourse: 'psicanalise' });
    expect(result.updated).toBe(1);
    expect(result.failures).toEqual([expect.objectContaining({ entity: 'AccessCode', id: 'psi', message: 'offline' })]);
  });
});
