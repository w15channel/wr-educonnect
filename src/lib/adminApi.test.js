import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), getSession: vi.fn() }));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: mocks.invoke } } }));
vi.mock('@/lib/customAuth', () => ({ getSession: mocks.getSession }));

import { adminApi } from './adminApi.js';

describe('listagem estrita para revisão administrativa', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockReturnValue({ role: 'admin', email: 'admin@example.com' });
  });

  it('retorna somente resposta com array de registros e encaminha os parâmetros', async () => {
    mocks.invoke.mockResolvedValue({ data: { success: true, records: [{ id: 'um' }] } });
    const records = await adminApi.listStrict('RecordedLesson', { sort_by: 'order', limit: 1000 });
    expect(records).toEqual([{ id: 'um' }]);
    expect(mocks.invoke).toHaveBeenCalledWith('adminSave', expect.objectContaining({
      action: 'list', entity: 'RecordedLesson', sort_by: 'order', limit: 1000,
      admin_email: 'admin@example.com',
    }));
  });

  it('não confunde resposta sem registros ou erro com uma lista vazia', async () => {
    mocks.invoke.mockResolvedValueOnce({ data: { success: true } });
    await expect(adminApi.listStrict('RecordedLesson')).rejects.toThrow('lista de registros não foi retornada');
    mocks.invoke.mockResolvedValueOnce({ data: { success: false, error: 'sem acesso' } });
    await expect(adminApi.listStrict('RecordedLesson')).rejects.toThrow('sem acesso');
    mocks.invoke.mockResolvedValueOnce({ data: { success: true, records: [] } });
    await expect(adminApi.listStrict('RecordedLesson')).resolves.toEqual([]);
  });
});
