import { beforeAll, beforeEach, afterAll, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ client: null, refresh: vi.fn(), synchronize: vi.fn() }));
vi.mock('npm:@base44/sdk@0.8.31', () => ({ createClientFromRequest: () => state.client }));
vi.mock('../shared/scoreCache.js', () => ({
  refreshScopedScoreCache: state.refresh,
  synchronizeScoreCache: state.synchronize,
}));

const request = (body) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
let adminSave, examGrade, stampModule, populateCache, generateChapter;

beforeAll(async () => {
  const serve = vi.fn();
  vi.stubGlobal('Deno', { serve });
  await import('./adminSave/entry.ts');
  [adminSave] = serve.mock.calls.at(-1);
  await import('./saveExamGrade/entry.ts');
  [examGrade] = serve.mock.calls.at(-1);
  await import('./stampScoreModule/entry.ts');
  [stampModule] = serve.mock.calls.at(-1);
  await import('./populateScoreCache/entry.ts');
  [populateCache] = serve.mock.calls.at(-1);
  ({ default: generateChapter } = await import('./generateChapterText/entry.ts'));
});
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  vi.clearAllMocks();
  state.client = { auth: { me: vi.fn().mockResolvedValue(null) } };
  state.refresh.mockResolvedValue({ cache_synchronized: true });
  state.synchronize.mockResolvedValue({ totals: {}, warnings: [], failures: [], updated: 0 });
});

describe('handlers administrativos com service role', () => {
  it.each([
    ['adminSave', () => adminSave, { action: 'list', entity: 'AdminCredential' }],
    ['saveExamGrade', () => examGrade, { exam_id: 'e', student_email: 'ana@example.com', grade: 100 }],
    ['stampScoreModule', () => stampModule, { module_number: 1, score_item_ids: ['s'] }],
    ['generateChapterText', () => generateChapter, { prompt: 'Conteúdo' }],
  ])('%s rejeita e-mail declarado e perfil nativo comum antes de consultar o service role', async (_, getHandler, payload) => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    for (const user of [null, { role: 'user', email: 'admin@example.com' }, { role: 'teacher', email: 'admin@example.com' }]) {
      state.client.auth.me.mockResolvedValueOnce(user);
      const response = await getHandler()(request({ ...payload, admin_email: 'admin@example.com', automation: { type: 'scheduled' } }));
      expect(response.status).toBe(403);
    }
    expect(service).not.toHaveBeenCalled();
  });

  it('adminSave aceita admin nativo sem email declarado e mantém o roteamento de apostila', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'real@example.com' });
    const create = vi.fn().mockResolvedValue({ id: 'chapter' });
    state.client.asServiceRole = { entities: { PsychoanalysisBookChapter: { create } } };
    const response = await adminSave(request({ action: 'create', entity: 'BookChapter', admin_email: 'falso@example.com', data: { book_id: 'apostila-psicanalise', course: 'psicanalise', chapter_id: 'm1', lesson_id: 'a1' } }));
    expect(response.status).toBe(200);
    expect(create).toHaveBeenCalledWith({ book_id: 'apostila-psicanalise', chapter_id: 'm1', lesson_id: 'a1' });
  });

  it.each(['list', 'create', 'update', 'delete'])('adminSave não acessa AdminCredential legada nem para admin: %s', async (action) => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'real@example.com' });
    const service = vi.fn(() => { throw new Error('credenciais legadas não devem ser acessadas'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    const response = await adminSave(request({ action, entity: 'AdminCredential', id: 'old', data: { email: 'test@example.com' } }));
    expect(response.status).toBe(400);
    expect(service).not.toHaveBeenCalled();
  });

  it('salva pontuação de prova e atualiza apenas o cache da origem', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'real@example.com' });
    const entities = {
      Exam: { get: vi.fn().mockResolvedValue({ id: 'exam', title: 'Prova', course: 'psicanalise' }) },
      ScoreItem: { filter: vi.fn().mockResolvedValue([]), create: vi.fn().mockResolvedValue({ id: 'score' }) },
    };
    state.client.asServiceRole = { entities };
    const response = await examGrade(request({ exam_id: 'exam', student_email: 'ana@example.com', grade: 85 }));
    expect(response.status).toBe(200);
    expect(entities.ScoreItem.create).toHaveBeenCalledWith(expect.objectContaining({ course: 'psicanalise', score: 50, verified: true }));
    expect(state.refresh).toHaveBeenCalledWith(entities, 'ana@example.com', 'psicanalise');
  });

  it('carimba apenas módulos inteiros autorizados', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin' });
    const bulkUpdate = vi.fn();
    state.client.asServiceRole = { entities: { ScoreItem: { bulkUpdate } } };
    let response = await stampModule(request({ module_number: 1.5, score_item_ids: ['s'] }));
    expect(response.status).toBe(400);
    expect(bulkUpdate).not.toHaveBeenCalled();
    response = await stampModule(request({ module_number: 2, score_item_ids: ['s', 's'] }));
    expect(response.status).toBe(200);
    expect(bulkUpdate).toHaveBeenCalledWith([{ id: 's', module_number: 2 }]);
  });

  it('só usa a integração de IA após autorização nativa', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin' });
    const invokeLLM = vi.fn().mockResolvedValue('texto');
    state.client.asServiceRole = { integrations: { Core: { InvokeLLM: invokeLLM } } };
    const response = await generateChapter(request({ prompt: 'Produza uma aula.' }));
    expect(response.status).toBe(200);
    expect(invokeLLM).toHaveBeenCalledWith(expect.objectContaining({ prompt: 'Produza uma aula.' }));
  });
});

describe('populateScoreCache', () => {
  it('não aceita marcador de automação ou e-mail administrativo do corpo', async () => {
    const service = vi.fn(() => { throw new Error('service role não deve ser acessado'); });
    Object.defineProperty(state.client, 'asServiceRole', { get: service });
    const response = await populateCache(request({ automation: { type: 'scheduled' }, admin_email: 'admin@example.com', student_email: 'ana@example.com' }));
    expect(response.status).toBe(403);
    expect(service).not.toHaveBeenCalled();
    expect(state.synchronize).not.toHaveBeenCalled();
  });

  it('restringe aluno nativo ao próprio e-mail e exige confirmação da atualização global', async () => {
    const entities = {};
    state.client.asServiceRole = { entities };
    state.client.auth.me.mockResolvedValue({ role: 'user', email: 'ANA@example.com' });
    let response = await populateCache(request({ student_email: 'outra@example.com', course: 'tcc' }));
    expect(response.status).toBe(403);
    response = await populateCache(request({ student_email: 'ana@example.com', course: 'tcc' }));
    expect(response.status).toBe(200);
    expect(state.synchronize).toHaveBeenCalledWith(entities, { targetEmail: 'ana@example.com', targetCourse: 'tcc' });
    state.synchronize.mockClear();
    state.client.auth.me.mockResolvedValue({ role: 'admin' });
    response = await populateCache(request({ course: 'tcc' }));
    expect(response.status).toBe(400);
    expect(state.synchronize).not.toHaveBeenCalled();
    response = await populateCache(request({ confirm_update_all: true }));
    expect(response.status).toBe(200);
    expect(state.synchronize).toHaveBeenCalledWith(entities, { targetEmail: null, targetCourse: null });
  });
});
