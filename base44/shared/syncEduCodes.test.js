import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { syncEduCodes } from './syncEduCodes.js';

const request = (body = {}) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
function fixture(user = { role: 'admin' }) {
  const codes = [
    { id: 'legacy', code: 'EDU-ABC', student_email: 'ana@example.com' },
    { id: 'legacy-empty', code: 'edu-def', course: '' },
    { id: 'tc', code: 'EDU-001', course: 'tcc' },
    { id: 'other', code: 'EDU-002', course: 'psicanalise' },
    { id: 'psi', code: 'PSI-123', course: null },
  ];
  const entity = { ...mockEntity(codes), get: vi.fn(async (id) => codes.find((code) => code.id === id)), update: vi.fn().mockResolvedValue({}) };
  const client = { auth: { me: vi.fn().mockResolvedValue(user) }, asServiceRole: { entities: { AccessCode: entity } } };
  return { client, entity };
}

describe('sincronização de códigos legados TC', () => {
  it('exige autenticação nativa e não aceita admin_email ou automação', async () => {
    const { client, entity } = fixture(null);
    const response = await syncEduCodes(request({ admin_email: 'admin@example.com', automation: { type: 'scheduled' } }), () => client);
    expect(response.status).toBe(403);
    expect(entity.list).not.toHaveBeenCalled();
    expect(entity.update).not.toHaveBeenCalled();
  });

  it('preenche apenas códigos EDU sem curso e oferece prévia', async () => {
    const { client, entity } = fixture();
    const preview = await syncEduCodes(request({ dry_run: true }), () => client);
    expect(await preview.json()).toMatchObject({ success: true, dryRun: true, candidates: 2, updated: 0 });
    expect(entity.update).not.toHaveBeenCalled();
    const result = await syncEduCodes(request(), () => client);
    expect(await result.json()).toMatchObject({ success: true, candidates: 2, updated: 2 });
    expect(entity.update.mock.calls).toEqual([['legacy', { course: 'tcc' }], ['legacy-empty', { course: 'tcc' }]]);
  });

  it('ignora matrícula cujo curso foi definido depois da listagem', async () => {
    const { client, entity } = fixture();
    entity.get.mockImplementationOnce(async () => ({ id: 'legacy', code: 'EDU-ABC', course: 'sexologia' }));
    const response = await syncEduCodes(request(), () => client);
    expect(await response.json()).toMatchObject({ success: true, candidates: 2, updated: 1, skipped: 1 });
    expect(entity.update.mock.calls).toEqual([['legacy-empty', { course: 'tcc' }]]);
  });

  it('relata uma interrupção parcial e não grava registros posteriores', async () => {
    const { client, entity } = fixture();
    entity.update.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('offline'));
    const response = await syncEduCodes(request(), () => client);
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ success: false, updated: 1, failed_id: 'legacy-empty' });
    expect(entity.update).toHaveBeenCalledTimes(2);
  });
});
