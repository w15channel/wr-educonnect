import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ client: null }));
vi.mock('npm:@base44/sdk@0.8.44', () => ({ createClientFromRequest: () => state.client }));
import handler from './entry.ts';

const request = (body) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
const code = { id: 'one', code: 'PSI-AAAA-BBBB', student_email: 'ana@example.com', course: 'psicanalise', is_active: true };
let access;

beforeEach(() => {
  access = { ...mockEntity([code]), update: vi.fn() };
  state.client = { auth: { me: vi.fn().mockResolvedValue(null) }, asServiceRole: { entities: { AccessCode: access } } };
});

describe('login da aplicação', () => {
  it('mantém entrada por código completo sem escolher uma matrícula duplicada', async () => {
    let response = await handler(request({ mode: 'student', code: ' psi-aaaa-bbbb ' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ session: { role: 'student', code: code.code, codeId: code.id, course: 'psicanalise', enrollmentCourse: 'psicanalise' } });
    access.update.mockClear();
    response = await handler(request({ mode: 'student_validate', code: code.code }));
    expect(response.status).toBe(200);
    expect((await response.json()).session.enrollmentCourse).toBe('psicanalise');
    expect(access.update).not.toHaveBeenCalled();
    access.filter.mockResolvedValueOnce([code, { ...code, id: 'other' }]);
    access.update.mockClear();
    response = await handler(request({ mode: 'student', code: code.code }));
    expect(response.status).toBe(409);
    expect(access.update).not.toHaveBeenCalled();
  });

  it('exige papel nativo admin no Google, não apenas endereço declarado', async () => {
    let response = await handler(request({ mode: 'admin_google', admin_email: 'admin@example.com' }));
    expect(response.status).toBe(401);
    state.client.auth.me.mockResolvedValue({ email: 'admin@example.com', role: 'user' });
    response = await handler(request({ mode: 'admin_google', admin_email: 'admin@example.com' }));
    expect(response.status).toBe(403);
    state.client.auth.me.mockResolvedValue({ email: 'ADMIN@example.com', role: 'admin', full_name: 'Admin real' });
    response = await handler(request({ mode: 'admin_google', admin_email: 'outra@example.com' }));
    expect(await response.json()).toMatchObject({ session: { role: 'admin', email: 'admin@example.com', name: 'Admin real' } });
  });

  it('não cria sessão privilegiada com a senha legada reversível', async () => {
    const response = await handler(request({ mode: 'admin', email: 'admin@example.com', password: 'qualquer' }));
    expect(response.status).toBe(403);
    expect((await response.json()).session).toBeUndefined();
  });
});
