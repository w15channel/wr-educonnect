import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ client: null }));
vi.mock('npm:@base44/sdk@0.8.54', () => ({ createClientFromRequest: () => state.client }));
import handler from './entry.ts';

const request = (body) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
const cert = { id: 'cert', verification_code: 'WR-26-AB12', student_name: 'Ana', course_name: 'TC', student_email: 'ana@example.com', student_access_code: 'EDU-AAAA-BBBB', student_document: 'CPF', classes: [{ grade: 10 }] };
const code = { id: 'code', code: 'EDU-AAAA-BBBB', student_email: 'ana@example.com', student_name: 'Ana', course: 'tcc', is_active: true };
const peer = { id: 'peer', code: 'EDU-CCCC-DDDD', student_email: 'bia_silva@example.com', course: 'tcc', is_active: false };
const otherCourse = { id: 'other', code: 'PSI-EEEE-FFFF', student_email: 'carla@example.com', course: 'psicanalise', is_active: true };
let entities;

beforeEach(() => {
  entities = {
    CertificateRecord: { ...mockEntity([cert]), create: vi.fn().mockResolvedValue({ id: 'new' }), update: vi.fn().mockResolvedValue({ id: 'cert' }) },
    AccessCode: { ...mockEntity([code, peer, otherCourse]), update: vi.fn().mockResolvedValue(code) },
    Announcement: { filter: vi.fn().mockResolvedValue([]) },
    ChatMessage: { ...mockEntity([]), create: vi.fn().mockResolvedValue({ id: 'msg' }) },
    LiveSession: mockEntity([{ id: 'live-tc', course: 'tcc' }, { id: 'live-psi', course: 'psicanalise' }, { id: 'live-general', is_general: true }]),
  };
  state.client = { auth: { me: vi.fn().mockResolvedValue(null) }, asServiceRole: { entities } };
});

describe('saveStudentRecord: consulta e gravação de certificados', () => {
  it('exige código completo na consulta pública e retorna apenas campos de conferência', async () => {
    let response = await handler(request({ action: 'certificateSearch', email: cert.student_email, access_code: code.code }));
    expect(response.status).toBe(400);
    expect(entities.CertificateRecord.filter).not.toHaveBeenCalled();
    response = await handler(request({ action: 'certificateSearch', code: 'AB12' }));
    expect((await response.json()).records).toEqual([]);
    response = await handler(request({ action: 'certificateSearch', code: 'wr26ab12', student_email: cert.student_email }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.records).toEqual([{ verification_code: cert.verification_code, student_name: 'Ana', course_name: 'TC' }]);
    expect(JSON.stringify(body)).not.toContain('EDU-AAAA-BBBB');
    expect(JSON.stringify(body)).not.toContain('ana@example.com');
    expect(JSON.stringify(body)).not.toContain('CPF');
    expect(entities.CertificateRecord.list).not.toHaveBeenCalled();
  });

  it('não confirma dois certificados equivalentes', async () => {
    entities.CertificateRecord = { ...mockEntity([cert, { ...cert, id: 'outro', verification_code: 'WR26AB12' }]), update: vi.fn(), create: vi.fn() };
    const response = await handler(request({ action: 'certificateSearch', code: cert.verification_code }));
    expect(response.status).toBe(409);
    expect((await response.json()).records).toBeUndefined();
  });

  it('exige admin nativo para salvar e nunca sobrescreve outro certificado pelo código', async () => {
    let response = await handler(request({ action: 'certificateUpsert', admin_email: 'admin@example.com', data: cert }));
    expect(response.status).toBe(403);
    expect(entities.CertificateRecord.filter).not.toHaveBeenCalled();
    expect(entities.CertificateRecord.update).not.toHaveBeenCalled();
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    response = await handler(request({ action: 'certificateUpsert', data: { ...cert, verification_code: 'WR26-AB12' } }));
    expect(response.status).toBe(409);
    expect(entities.CertificateRecord.update).not.toHaveBeenCalled();
    response = await handler(request({ action: 'certificateUpsert', id: 'cert', data: cert }));
    expect(response.status).toBe(200);
    expect(entities.CertificateRecord.update).toHaveBeenCalledWith('cert', expect.objectContaining({ verification_code: 'WR-26-AB12' }));
  });

  it('reconsulta matrícula na emissão, bloqueia legado ambíguo e não mistura cursos', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    entities.CertificateRecord = { ...mockEntity([{ ...cert, course_slug: 'tcc' }]), create: vi.fn().mockResolvedValue({ id: 'psi' }), update: vi.fn() };
    const data = { ...cert, verification_code: 'WR-26-NEW', student_access_code: 'PSI-0001', course_slug: 'psicanalise' };
    let response = await handler(request({ action: 'certificateUpsert', data }));
    expect(response.status).toBe(200);
    expect(entities.CertificateRecord.create).toHaveBeenCalledOnce();
    entities.CertificateRecord.create.mockClear();
    response = await handler(request({ action: 'certificateUpsert', data: { ...data, student_access_code: code.code, course_slug: 'tcc' } }));
    expect(response.status).toBe(409);
    expect((await response.json()).error).toContain('já possui');
    entities.CertificateRecord = { ...mockEntity([cert]), create: vi.fn(), update: vi.fn() };
    response = await handler(request({ action: 'certificateUpsert', data }));
    expect(response.status).toBe(409);
    expect((await response.json()).error).toContain('revisão');
    expect(entities.CertificateRecord.create).not.toHaveBeenCalled();
  });

  it('não emite se qualquer consulta necessária falhar ou retornar formato inválido', async () => {
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    const store = entities.CertificateRecord;
    store.filter = vi.fn(async (filter) => filter.student_email ? null : []);
    const response = await handler(request({ action: 'certificateUpsert', data: {
      verification_code: 'WR-26-NOVO', student_name: 'Ana', student_email: 'ana@example.com', course_name: 'TC', course_slug: 'tcc',
    } }));
    expect(response.status).toBe(500);
    expect(store.create).not.toHaveBeenCalled();
  });
});

describe('saveStudentRecord: mensagens por turma e participantes', () => {
  const auth = { access_code: code.code, access_code_id: code.id, actor_email: code.student_email };
  const dm = 'dm_ana@example.com_bia_silva@example.com';

  it('não lista turma de outro curso nem uma DM apenas por session_id ou por ID do código', async () => {
    for (const payload of [
      { session_id: dm, peer_email: peer.student_email },
      { session_id: dm, peer_email: peer.student_email, access_code_id: code.id },
    ]) {
      const response = await handler(request({ action: 'listChatMessages', ...payload }));
      expect(response.status).toBe(401);
    }
    let response = await handler(request({ action: 'listChatMessages', session_id: 'class_chat_psicanalise', ...auth }));
    expect(response.status).toBe(403);
    response = await handler(request({ action: 'listChatMessages', session_id: 'class_chat_tcc', ...auth }));
    expect(response.status).toBe(200);
    expect(entities.ChatMessage.filter).toHaveBeenCalledTimes(1);
    expect(entities.ChatMessage.filter).toHaveBeenCalledWith({ session_id: 'class_chat_tcc' }, 'created_date', 300);
  });

  it('reconstrói o par, aceita sublinhado no email e preserva contatos inativos', async () => {
    entities.ChatMessage = { ...mockEntity([
      { id: 'first', session_id: dm, author_email: 'ana@example.com', content: 'Oi' },
      { id: 'second', session_id: dm, author_email: 'bia_silva@example.com', content: 'Olá' },
    ]), create: vi.fn() };
    const response = await handler(request({ action: 'listChatMessages', session_id: dm, peer_email: peer.student_email, ...auth }));
    expect(response.status).toBe(200);
    expect((await response.json()).records).toHaveLength(2);
    const wrong = await handler(request({ action: 'listChatMessages', session_id: 'dm_bia_silva@example.com_carla@example.com', peer_email: peer.student_email, ...auth }));
    expect(wrong.status).toBe(403);
  });

  it('recusa outro curso, identificadores ambíguos e autoria inconsistente sem apagar histórico', async () => {
    let response = await handler(request({ action: 'listChatMessages', session_id: 'dm_ana@example.com_carla@example.com', peer_email: otherCourse.student_email, ...auth }));
    expect(response.status).toBe(403);
    response = await handler(request({ action: 'listChatMessages', session_id: 'dm_ana@example.com_bia@host_invalido', peer_email: 'bia@host_invalido', ...auth }));
    expect(response.status).toBe(403);
    entities.ChatMessage = { ...mockEntity([{ id: 'legacy', session_id: dm, author_email: 'outra@example.com', content: 'Privado' }]), create: vi.fn() };
    response = await handler(request({ action: 'listChatMessages', session_id: dm, peer_email: peer.student_email, ...auth }));
    expect(response.status).toBe(409);
    expect((await response.json()).records).toBeUndefined();
  });

  it('ao enviar, deriva o autor da matrícula e descarta campos de distribuição falsificados', async () => {
    let response = await handler(request({ action: 'create', entity: 'ChatMessage', ...auth, peer_email: peer.student_email, data: {
      session_id: dm, content: 'Oi', author_email: 'luna@wr-edu.internal', author_name: 'Luna', is_luna_distribution: true, distributed_by: 'admin@example.com',
    } }));
    expect(response.status).toBe(200);
    expect(entities.ChatMessage.create).toHaveBeenCalledWith({ session_id: dm, content: 'Oi', author_email: code.student_email, author_name: 'Ana', is_hand_raised: false });
    entities.ChatMessage.create.mockClear();
    response = await handler(request({ action: 'create', entity: 'ChatMessage', ...auth, data: { session_id: 'class_chat_psicanalise', content: 'Oi' } }));
    expect(response.status).toBe(403);
    expect(entities.ChatMessage.create).not.toHaveBeenCalled();
  });

  it('permite a sala própria, live geral ou admin nativo, mas não live de outro curso', async () => {
    for (const [id, status] of [['live-tc', 200], ['live-general', 200], ['live-psi', 403]]) {
      const response = await handler(request({ action: 'listChatMessages', session_id: id, ...auth }));
      expect(response.status).toBe(status);
    }
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    const adminResponse = await handler(request({ action: 'listChatMessages', session_id: 'class_chat_psicanalise' }));
    expect(adminResponse.status).toBe(200);
  });
});

describe('saveStudentRecord: ações privilegiadas', () => {
  it('não migra avisos com e-mail declarado nem sem confirmação explícita', async () => {
    let response = await handler(request({ action: 'migrateAnnouncementsToDM', admin_email: 'admin@example.com', confirm_migration: true }));
    expect(response.status).toBe(403);
    expect(entities.Announcement.filter).not.toHaveBeenCalled();
    state.client.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    response = await handler(request({ action: 'migrateAnnouncementsToDM' }));
    expect(response.status).toBe(400);
    expect(entities.Announcement.filter).not.toHaveBeenCalled();
    response = await handler(request({ action: 'migrateAnnouncementsToDM', confirm_migration: true }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, migrated: 0 });
  });

  it('não altera presença por ID sozinho, por código incorreto ou por identidade divergente', async () => {
    for (const payload of [
      { access_code_id: code.id },
      { access_code_id: code.id, access_code: 'EDU-ERRADO' },
      { access_code_id: code.id, access_code: code.code, student_email: 'outra@example.com' },
    ]) {
      const response = await handler(request({ action: 'setPresence', is_online: true, ...payload }));
      expect(response.status).toBe(401);
    }
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    const response = await handler(request({ action: 'setPresence', access_code_id: code.id, access_code: code.code, student_email: code.student_email, is_online: true }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    expect(entities.AccessCode.update).toHaveBeenCalledWith(code.id, expect.objectContaining({ is_online: true }));
  });
});
