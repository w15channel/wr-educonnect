import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ client: null }));
vi.mock('npm:@base44/sdk@0.8.25', () => ({ createClientFromRequest: () => state.client }));
vi.mock('npm:@base44/sdk@0.8.40', () => ({ createClientFromRequest: () => state.client }));
vi.mock('npm:@base44/sdk@0.8.44', () => ({ createClientFromRequest: () => state.client }));

const request = (body = {}) => new Request('https://example.test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

let repairHistory, migrateForum, renameTc, deletePreModule1, resetFutureProgress, manageWall;
beforeAll(async () => {
  const serve = vi.fn();
  vi.stubGlobal('Deno', { serve });
  await import('./repairStudentHistory/entry.ts');
  [repairHistory] = serve.mock.calls.at(-1);
  await import('./migrateForumDebates/entry.ts');
  [migrateForum] = serve.mock.calls.at(-1);
  await import('./renameTcContent/entry.ts');
  [renameTc] = serve.mock.calls.at(-1);
  ({ default: deletePreModule1 } = await import('./deletePreModule1Records/entry.ts'));
  ({ default: resetFutureProgress } = await import('./resetFutureModuleProgress/entry.ts'));
  ({ default: manageWall } = await import('./manageOvercomingWall/entry.ts'));
});
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  state.client = { auth: { me: vi.fn().mockResolvedValue(null) } };
});

describe('rotinas legadas de manutenção', () => {
  it.each([
    ['repairStudentHistory', () => repairHistory],
    ['migrateForumDebates', () => migrateForum],
    ['renameTcContent', () => renameTc],
  ])('%s recusa identidade declarada no corpo e não acessa service role', async (_, getHandler) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    for (const user of [null, { role: 'user' }, { role: 'teacher', email: 'admin@example.com' }]) {
      state.client.auth.me.mockResolvedValueOnce(user);
      const response = await getHandler()(request({
        admin_email: 'admin@example.com', role: 'admin', automation: { type: 'scheduled' },
        confirm_migration: true, confirm_rename: true,
      }));
      expect(response.status).toBe(403);
    }
    expect(service).not.toHaveBeenCalled();
  });

  it.each([
    ['repairStudentHistory', () => repairHistory],
    ['migrateForumDebates', () => migrateForum],
    ['renameTcContent', () => renameTc],
  ])('%s falha fechado se a autenticação nativa falhar', async (_, getHandler) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    state.client.auth.me.mockRejectedValueOnce({ status: 401 });
    expect((await getHandler()(request())).status).toBe(403);
    state.client.auth.me.mockRejectedValueOnce(new Error('autenticação indisponível'));
    expect((await getHandler()(request())).status).toBe(500);
    expect(service).not.toHaveBeenCalled();
  });

  it('desativa o reparo automático de histórico mesmo para administrador e com confirmação', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin' });
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    const response = await repairHistory(request({ course: 'tcc', confirm_migration: true }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ success: false, error: expect.stringContaining('desativado') });
    expect(service).not.toHaveBeenCalled();
  });

  it.each([
    ['deletePreModule1Records', () => deletePreModule1],
    ['resetFutureModuleProgress', () => resetFutureProgress],
  ])('%s não exclui histórico nem acessa service role, mesmo com admin e confirmação', async (_, getHandler) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    for (const [user, status] of [[null, 401], [{ role: 'user' }, 403], [{ role: 'teacher', email: 'admin@example.com' }, 403], [{ role: 'admin' }, 409]]) {
      state.client.auth.me.mockResolvedValueOnce(user);
      const response = await getHandler()(request({ role: 'admin', confirm_delete_all: true, course: 'tcc' }));
      expect(response.status).toBe(status);
      if (status === 409) expect(await response.json()).toMatchObject({ success: false, error: expect.stringContaining('desativada') });
    }
    expect(service).not.toHaveBeenCalled();
  });

  it.each([
    ['deletePreModule1Records', () => deletePreModule1],
    ['resetFutureModuleProgress', () => resetFutureProgress],
  ])('%s falha fechado quando a autenticação nativa não está disponível', async (_, getHandler) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    state.client.auth.me.mockRejectedValueOnce({ status: 401 });
    expect((await getHandler()(request())).status).toBe(401);
    state.client.auth.me.mockRejectedValueOnce(new Error('autenticação indisponível'));
    expect((await getHandler()(request())).status).toBe(500);
    expect(service).not.toHaveBeenCalled();
  });

  it.each([
    ['adminResetContributionAwards', 'Remoção global de diamantes'],
    ['adminSettleAugust2026', 'Baixa global de mensalidades'],
  ])('impede %s inclusive para admin nativo, sem acesso ao service role', async (action, message) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    for (const [user, status] of [[null, 403], [{ role: 'user' }, 403], [{ role: 'teacher' }, 403], [{ role: 'admin' }, 409]]) {
      state.client.auth.me.mockResolvedValueOnce(user);
      const response = await manageWall(request({
        action, admin_email: 'admin@example.com',
        role: 'admin', confirm_delete_all: true, course: 'tcc',
      }));
      expect(response.status).toBe(status);
      if (status === 409) expect(await response.json()).toMatchObject({ error: expect.stringContaining(`${message} desativada`) });
    }
    expect(service).not.toHaveBeenCalled();
  });

  it.each(['adminResetContributionAwards', 'adminSettleAugust2026'])('%s falha fechado se a autenticação não estiver disponível', async (action) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    state.client.auth.me.mockRejectedValueOnce({ status: 401 });
    expect((await manageWall(request({ action }))).status).toBe(403);
    state.client.auth.me.mockRejectedValueOnce(new Error('autenticação indisponível'));
    expect((await manageWall(request({ action }))).status).toBe(500);
    expect(service).not.toHaveBeenCalled();
  });

  it('preserva a concessão individual de diamante a partir de contribuição quitada', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'real@example.com' });
    const entities = {
      Tuition: {
        get: vi.fn().mockResolvedValue({ id: 'tuition-1', status: 'paid', paid_amount: 15, student_email: 'ana@example.com' }),
        update: vi.fn().mockResolvedValue({}),
      },
      Achievement: {
        filter: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({ id: 'award-1' }),
      },
      AccessCode: { filter: vi.fn().mockResolvedValue([{ course: 'psicanalise', is_active: true }]) },
    };
    state.client.asServiceRole = { entities };
    const response = await manageWall(request({ action: 'adminGrantContributionAward', tuition_id: 'tuition-1' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, duplicate: false, grantedBy: 'real@example.com' });
    expect(entities.Achievement.create).toHaveBeenCalledWith(expect.objectContaining({
      student_email: 'ana@example.com', course: 'psicanalise', kind: 'tuition', source_id: 'tuition-1',
    }));
    expect(entities.Tuition.update).toHaveBeenCalledWith('tuition-1', { wall_shared: true });
  });

  it.each([
    ['migrateForumDebates', () => migrateForum, 'confirm_migration'],
    ['renameTcContent', () => renameTc, 'confirm_rename'],
  ])('%s fica desativada sem acessar service role mesmo com confirmação', async (_, getHandler, flag) => {
    state.client.auth.me.mockResolvedValue({ role: 'admin' });
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    for (const body of [{}, null, { [flag]: false }, { [flag]: 'true' }, { [flag]: true }]) {
      const response = await getHandler()(request(body));
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ success: false, error: expect.stringContaining('desativada') });
    }
    expect(service).not.toHaveBeenCalled();
  });
});
