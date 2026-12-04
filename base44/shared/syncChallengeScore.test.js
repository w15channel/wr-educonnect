import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { syncChallengeScore } from './syncChallengeScore.js';

const email = 'ana@example.com';
const ref = `ofensiva:psi:${email}`;
const response = { student_email: email, challenge_id: 'psi', course: 'tcc', date: '2026-01-01', points_earned: 0.7, questions_answered: 4 };
function setup(scores = []) {
  const entities = {
    DailyChallenge: mockEntity([{ id: 'psi', course: 'psicanalise', module_number: 2 }]),
    ScoreItem: { ...mockEntity(scores), create: vi.fn().mockResolvedValue({}), update: vi.fn().mockResolvedValue({}) },
    AccessCode: { update: vi.fn() }, StudentProfile: { update: vi.fn() },
  };
  const refreshCache = vi.fn().mockResolvedValue({ cache_synchronized: true });
  return { entities, refreshCache };
}

describe('crédito de ofensiva pela origem', () => {
  it('usa o desafio pai, registra o curso e não altera diretamente outras matrículas', async () => {
    const { entities, refreshCache } = setup();
    const result = await syncChallengeScore(entities, response, refreshCache);
    expect(entities.ScoreItem.create).toHaveBeenCalledWith(expect.objectContaining({
      student_email: email, ref_id: ref, course: 'psicanalise', category: 'ofensiva', score: 0.7, module_number: 2,
    }));
    expect(refreshCache).toHaveBeenCalledWith(entities, email, 'psicanalise');
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    expect(entities.StudentProfile.update).not.toHaveBeenCalled();
    expect(result).toMatchObject({ course: 'psicanalise', score_action: 'created', cache_synchronized: true });
  });

  it('preserva observação do professor ao atualizar item legado sem apagá-lo', async () => {
    const { entities, refreshCache } = setup([{ id: 'legacy', student_email: email, category: 'forum', ref_id: ref, notes: 'Comentário do professor', score: 0.5, verified: true }]);
    const result = await syncChallengeScore(entities, response, refreshCache);
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
    expect(entities.ScoreItem.update).toHaveBeenCalledWith('legacy', expect.objectContaining({ notes: 'Comentário do professor', category: 'ofensiva', course: 'psicanalise' }));
    expect(result.score_action).toBe('updated');
  });

  it('não atribui resposta órfã ao curso informado nela', async () => {
    const { entities, refreshCache } = setup();
    const result = await syncChallengeScore(entities, { ...response, challenge_id: 'missing' }, refreshCache);
    expect(result).toMatchObject({ skipped: true, reason: 'challenge origin not found' });
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
    expect(refreshCache).not.toHaveBeenCalled();
  });

  it('diferencia pontuação salva de falha ou ambiguidade na atualização do cache', async () => {
    const { entities, refreshCache } = setup();
    refreshCache.mockResolvedValueOnce({ cache_synchronized: false, cache_warning: 'offline' });
    const result = await syncChallengeScore(entities, response, refreshCache);
    expect(result).toMatchObject({ success: true, score_action: 'created', cache_synchronized: false });
    expect(result.cache_warning).toContain('offline');
    expect(entities.ScoreItem.create).toHaveBeenCalledTimes(1);
    refreshCache.mockResolvedValueOnce({ cache_synchronized: false, cache_warnings: [{ email, course: 'psicanalise', reason: 'origem_nao_identificada' }] });
    expect(await syncChallengeScore(entities, response, refreshCache)).toMatchObject({ cache_synchronized: false });
  });
});
