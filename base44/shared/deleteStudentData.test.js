import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { deleteStudentData } from './deleteStudentData.js';

const names = ['AccessCode', 'ScoreItem', 'StudentProfile', 'LessonProgress', 'TaskSubmission', 'ExamSubmission',
  'LiveAttendance', 'CalendarEvent', 'Tuition', 'DailyChallengeResponse', 'MonitorHistory', 'CertificateRecord',
  'ForumPost', 'ForumReply', 'ChatMessage', 'TherapistPairing'];
const request = (body = {}) => new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
function fixture(user = { role: 'admin' }) {
  const entities = Object.fromEntries(names.map((name) => [name, { ...mockEntity([]), delete: vi.fn().mockResolvedValue({}) }]));
  entities.AccessCode = { ...mockEntity([
    { id: 'tc', student_email: 'Ana@example.com', course: 'tcc' },
    { id: 'psi', student_email: ' ana@EXAMPLE.com ', course: 'psicanalise' },
    { id: 'other', student_email: 'bia@example.com', course: 'tcc' },
  ]), delete: vi.fn().mockResolvedValue({}), update: vi.fn().mockResolvedValue({}) };
  entities.CertificateRecord = { ...mockEntity([{ id: 'cert', student_email: 'ANA@example.com' }]), delete: vi.fn().mockResolvedValue({}) };
  entities.ChatMessage = { ...mockEntity([{ id: 'dm', author_email: 'ana@example.com' }]), delete: vi.fn().mockResolvedValue({}) };
  entities.TherapistPairing = { ...mockEntity([{ id: 'pair', therapist_email: 'ana@example.com', patient_email: 'ANA@example.com' }]), delete: vi.fn().mockResolvedValue({}) };
  return { entities, client: { auth: { me: vi.fn().mockResolvedValue(user) }, asServiceRole: { entities } } };
}
const deletes = (entities) => Object.values(entities).flatMap((entity) => entity.delete.mock.calls);

describe('remoção global explícita de aluno', () => {
  it('não aceita admin_email, código escolhido ou automação como autenticação', async () => {
    const { entities, client } = fixture(null);
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com', admin_email: 'admin@example.com', automation: { type: 'scheduled' }, confirm_delete_all: true }), () => client);
    expect(response.status).toBe(403);
    expect(entities.AccessCode.list).not.toHaveBeenCalled();
    expect(deletes(entities)).toEqual([]);
  });

  it('exige confirmação explícita e e-mail correspondente antes de excluir', async () => {
    const { entities, client } = fixture();
    expect((await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com' }), () => client)).status).toBe(400);
    expect((await deleteStudentData(request({ code_id: 'tc', student_email: 'bia@example.com', confirm_delete_all: true }), () => client)).status).toBe(409);
    expect(deletes(entities)).toEqual([]);
  });

  it('mostra a abrangência de todas as matrículas em prévia sem excluir', async () => {
    const { entities, client } = fixture();
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ANA@example.com', dry_run: true }), () => client);
    expect(await response.json()).toMatchObject({ success: true, dryRun: true, student_email: 'ana@example.com',
      planned: { AccessCode: 2, CertificateRecord: 1, ChatMessage: 1, TherapistPairing: 1 },
      codesToDisable: 2, disabledCodeIds: [], deleted: {} });
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    expect(deletes(entities)).toEqual([]);
  });

  it('não começa a excluir se qualquer leitura falhar', async () => {
    const { entities, client } = fixture();
    entities.CertificateRecord.list.mockRejectedValue(new Error('offline'));
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com', confirm_delete_all: true }), () => client);
    expect(response.status).toBe(500);
    expect(deletes(entities)).toEqual([]);
  });

  it('relata desativação parcial e não inicia exclusões se um código falhar', async () => {
    const { entities, client } = fixture();
    entities.AccessCode.update.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('offline'));
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com', confirm_delete_all: true }), () => client);
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ success: false, disabledCodeIds: ['tc'], deleted: {},
      failed: { entity: 'AccessCode', id: 'psi', operation: 'deactivate' } });
    expect(deletes(entities)).toEqual([]);
  });

  it('relata falha parcial e mantém o código escolhido até o fim', async () => {
    const { entities, client } = fixture();
    entities.AccessCode.delete.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('offline'));
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com', confirm_delete_all: true }), () => client);
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ success: false, disabledCodeIds: ['tc', 'psi'],
      deleted: { AccessCode: 1, CertificateRecord: 1 }, failed: { entity: 'AccessCode', id: 'tc', operation: 'delete' } });
    expect(entities.AccessCode.delete.mock.calls).toEqual([['psi'], ['tc']]);
    expect(entities.CertificateRecord.delete).toHaveBeenCalledWith('cert');
  });

  it('permite repetir com o mesmo código após falha em outra entidade', async () => {
    const { entities, client } = fixture();
    const codes = [
      { id: 'tc', student_email: 'ana@example.com', is_active: true },
      { id: 'psi', student_email: 'ana@example.com', is_active: true },
    ];
    const scores = [{ id: 'score', student_email: 'ana@example.com' }];
    const remove = (rows) => vi.fn(async (id) => {
      const index = rows.findIndex((row) => row.id === id);
      if (index >= 0) rows.splice(index, 1);
    });
    entities.AccessCode = { ...mockEntity(codes), delete: remove(codes), update: vi.fn(async (id, data) => {
      Object.assign(codes.find((item) => item.id === id), data);
    }) };
    entities.ScoreItem = { ...mockEntity(scores), delete: remove(scores) };
    entities.CertificateRecord.delete.mockRejectedValueOnce(new Error('offline'));
    const payload = { code_id: 'tc', student_email: 'ana@example.com', confirm_delete_all: true };
    const first = await deleteStudentData(request(payload), () => client);
    expect(first.status).toBe(500);
    expect(await first.json()).toMatchObject({ success: false, disabledCodeIds: ['tc', 'psi'],
      deleted: { ScoreItem: 1 }, failed: { entity: 'CertificateRecord', id: 'cert' } });
    expect(codes).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'tc', is_active: false })]));
    expect(entities.AccessCode.delete).not.toHaveBeenCalled();
    const retry = await deleteStudentData(request(payload), () => client);
    expect(await retry.json()).toMatchObject({ success: true, deleted: { AccessCode: 2, CertificateRecord: 1 } });
    expect(entities.ScoreItem.delete).toHaveBeenCalledTimes(1);
    expect(entities.AccessCode.delete.mock.calls).toEqual([['psi'], ['tc']]);
  });

  it('só exclui os registros identificados após confirmação global', async () => {
    const { entities, client } = fixture();
    const response = await deleteStudentData(request({ code_id: 'tc', student_email: 'ana@example.com', confirm_delete_all: true }), () => client);
    const body = await response.json();
    expect(body).toMatchObject({ success: true, disabledCodeIds: ['tc', 'psi'],
      deleted: { AccessCode: 2, CertificateRecord: 1, ChatMessage: 1, TherapistPairing: 1 } });
    expect(body.note).toContain('podem afetar terceiros');
    expect(entities.AccessCode.delete.mock.calls).toEqual([['psi'], ['tc']]);
    expect(entities.AccessCode.update).toHaveBeenCalledTimes(2);
    expect(entities.AccessCode.update.mock.invocationCallOrder[1]).toBeLessThan(entities.CertificateRecord.delete.mock.invocationCallOrder[0]);
    expect(entities.TherapistPairing.delete).toHaveBeenCalledTimes(1);
  });
});
