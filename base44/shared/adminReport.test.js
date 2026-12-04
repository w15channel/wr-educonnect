import { describe, expect, it, vi } from 'vitest';
import { handleAdminReport } from './adminReport.js';

function request(body = {}) {
  return new Request('https://example.test', { method: 'POST', body: JSON.stringify(body) });
}

describe('autorização dos relatórios com service role', () => {
  it('não aceita identidade ou automação declaradas no corpo', async () => {
    const report = vi.fn();
    const service = vi.fn(() => { throw new Error('service role não deve ser consultado'); });
    const client = { auth: { me: vi.fn().mockResolvedValue(null) }, get asServiceRole() { return service(); } };
    const response = await handleAdminReport(request({ admin_email: 'admin@example.com', automation: { type: 'scheduled' } }), () => client, report);
    expect(response.status).toBe(403);
    expect(service).not.toHaveBeenCalled();
    expect(report).not.toHaveBeenCalled();
  });

  it('aceita apenas administrador nativo, passa os parâmetros e propaga falhas', async () => {
    const entities = {};
    const client = { auth: { me: vi.fn().mockResolvedValue({ role: 'admin' }) }, asServiceRole: { entities } };
    const build = vi.fn().mockResolvedValue({ success: true, dryRun: true });
    const response = await handleAdminReport(request({ student_email: 'ana@example.com' }), () => client, build);
    expect(response.status).toBe(200);
    expect(build).toHaveBeenCalledWith(entities, { student_email: 'ana@example.com' });
    expect(await response.json()).toEqual({ success: true, dryRun: true });
    build.mockRejectedValueOnce(new Error('leitura indisponível'));
    const failed = await handleAdminReport(request(), () => client, build);
    expect(failed.status).toBe(500);
    expect(await failed.json()).toMatchObject({ success: false, error: 'leitura indisponível' });
  });

  it('nega aluno e erro de credencial e informa falhas inesperadas de autenticação', async () => {
    const report = vi.fn();
    const client = { auth: { me: vi.fn().mockResolvedValueOnce({ role: 'user' })
      .mockRejectedValueOnce(Object.assign(new Error('não autenticado'), { status: 401 }))
      .mockRejectedValueOnce(new Error('autenticação indisponível')) } };
    expect((await handleAdminReport(request(), () => client, report)).status).toBe(403);
    expect((await handleAdminReport(request(), () => client, report)).status).toBe(403);
    const failed = await handleAdminReport(request(), () => client, report);
    expect(failed.status).toBe(500);
    expect(await failed.json()).toMatchObject({ success: false, error: 'autenticação indisponível' });
    expect(report).not.toHaveBeenCalled();
  });
});
