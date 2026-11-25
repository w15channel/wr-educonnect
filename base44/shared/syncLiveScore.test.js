import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { syncLiveScore } from './syncLiveScore.js';

const email = 'ana@example.com';
function setup(scores = [], live = { id: 'live', course: 'tcc', is_general: true }) {
  return {
    entities: {
      LiveSession: mockEntity([live]), ScoreItem: { ...mockEntity(scores), create: vi.fn().mockResolvedValue({}), update: vi.fn().mockResolvedValue({}) },
      AccessCode: { ...mockEntity([{ student_email: email, course: 'tcc' }, { student_email: email, course: 'psicanalise' }]), update: vi.fn() },
      StudentProfile: { update: vi.fn() },
    },
    functions: { invoke: vi.fn(async (_, payload) => ({ data: { success: true, totals: { [`${email}|${payload.course}`]: 2 }, warnings: [] } })) },
  };
}

describe('presença em live sem pontuação', () => {
  it('registra zero sem recalcular matrículas desnecessariamente', async () => {
    const { entities, functions } = setup();
    const result = await syncLiveScore(entities, functions, { student_email: email, session_id: 'live' });
    expect(result.score_action).toBe('created');
    expect(entities.ScoreItem.create).toHaveBeenCalledWith(expect.objectContaining({ score: 0, verified: true }));
    expect(functions.invoke).not.toHaveBeenCalled();
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
  });

  it('para resíduo antigo em live geral, pede atualização separada das matrículas ativas', async () => {
    const { entities, functions } = setup([{ id: 'old', student_email: email, category: 'live_attendance', ref_id: 'live', verified: true, score: 5, notes: 'Observação preservada' }]);
    const result = await syncLiveScore(entities, functions, { student_email: email, session_id: 'live' });
    expect(entities.ScoreItem.update).toHaveBeenCalledWith('old', expect.objectContaining({ score: 0, notes: 'Observação preservada' }));
    expect(functions.invoke.mock.calls.map(([, payload]) => payload.course)).toEqual(['tcc', 'psicanalise']);
    expect(result.cache_synchronized).toBe(true);
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
  });

  it('conserva a presença e relata falha ao descobrir matrículas', async () => {
    const { entities, functions } = setup([{ id: 'old', student_email: email, category: 'live_attendance', ref_id: 'live', verified: true, score: 1 }]);
    entities.AccessCode.filter.mockRejectedValue(new Error('offline'));
    const result = await syncLiveScore(entities, functions, { student_email: email, session_id: 'live' });
    expect(entities.ScoreItem.update).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ success: true, cache_synchronized: false });
    expect(result.cache_warning).toContain('offline');
  });
});
