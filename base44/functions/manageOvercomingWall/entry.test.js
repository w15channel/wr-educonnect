import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ client: null }));
vi.mock('npm:@base44/sdk@0.8.44', () => ({ createClientFromRequest: () => state.client }));
import handler from './entry.ts';

const request = (body) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
const code = { id: 'ana', code: 'EDU-AAAA-BBBB', student_email: 'ana@example.com', course: 'tcc', is_active: true };
let entities;

beforeEach(() => {
  entities = {
    AccessCode: mockEntity([code]),
    StudentProfile: mockEntity([{ id: 'profile', code_id: 'ana', student_email: 'ana@example.com' }, { id: 'other', code_id: 'other', student_email: 'outra@example.com' }]),
    WallReadReceipt: mockEntity([{ id: 'read', reader_email: 'ana@example.com' }]),
    ChatMessage: { delete: vi.fn().mockResolvedValue() },
  };
  state.client = { auth: { me: vi.fn().mockResolvedValue(null) }, asServiceRole: { entities } };
});

describe('controle pontual do mural', () => {
  it('não aceita ID de matrícula como credencial e confere curso e e-mail', async () => {
    let response = await handler(request({ action: 'listReads', access_code_id: code.id, actor_email: code.student_email }));
    expect(response.status).toBe(401);
    expect(entities.WallReadReceipt.filter).not.toHaveBeenCalled();
    response = await handler(request({ action: 'listReads', access_code: code.code, access_code_id: 'outra', actor_email: code.student_email }));
    expect(response.status).toBe(401);
    response = await handler(request({ action: 'listReads', access_code: code.code, actor_email: code.student_email }));
    expect(response.status).toBe(200);
    expect((await response.json()).records.map((item) => item.id)).toEqual(['read']);
    response = await handler(request({ action: 'bootstrap', access_code: code.code, course: 'psicanalise' }));
    expect(response.status).toBe(403);
  });

  it('consulta perfil pelo ID realmente autenticado, inclusive quando só o código foi informado', async () => {
    const response = await handler(request({ action: 'profiles', access_code: code.code }));
    expect(response.status).toBe(200);
    expect(entities.StudentProfile.filter).toHaveBeenCalledWith({ code_id: code.id }, '-created_date', 20);
    expect((await response.json()).records.map((item) => item.id)).toEqual(['profile']);
  });

  it('não autoriza ações administrativas com email declarado', async () => {
    let response = await handler(request({ action: 'adminDeleteMessage', admin_email: 'admin@example.com', message_id: 'msg' }));
    expect(response.status).toBe(403);
    expect(entities.ChatMessage.delete).not.toHaveBeenCalled();
    state.client.auth.me.mockResolvedValue({ role: 'user', email: 'admin@example.com' });
    response = await handler(request({ action: 'adminDeleteMessage', admin_email: 'admin@example.com', message_id: 'msg' }));
    expect(response.status).toBe(403);
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'real@example.com' });
    response = await handler(request({ action: 'adminDeleteMessage', admin_email: 'falso@example.com', message_id: 'msg' }));
    expect(response.status).toBe(200);
    expect(entities.ChatMessage.delete).toHaveBeenCalledWith('msg');
    entities.ChatMessage.delete.mockRejectedValueOnce(new Error('offline'));
    response = await handler(request({ action: 'adminDeleteMessage', message_id: 'msg' }));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ error: 'offline' });
  });
});
