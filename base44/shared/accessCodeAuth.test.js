import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { authenticateAccessCode } from './accessCodeAuth.js';

const row = { id: 'ana-tc', code: 'EDU-AAAA-BBBB', student_email: 'Ana@Example.com', course: 'tcc', is_active: true, student_name: 'Ana' };
const client = (rows) => ({ asServiceRole: { entities: { AccessCode: mockEntity(rows) } } });

describe('autenticação por código de matrícula (limitação: RLS ainda aberta)', () => {
  it('não consulta o service role com apenas ID ou e-mail', async () => {
    const service = vi.fn();
    const base44 = { get asServiceRole() { return service(); } };
    expect(await authenticateAccessCode(base44, { access_code_id: 'ana-tc', actor_email: 'ana@example.com' })).toBeNull();
    expect(service).not.toHaveBeenCalled();
  });

  it('confere código completo, ID e e-mail e deriva a identidade do registro', async () => {
    const base44 = client([row]);
    const result = await authenticateAccessCode(base44, { access_code: ' edu-aaaa-bbbb ', access_code_id: 'ana-tc', actor_email: ' ANa@example.com ' });
    expect(result).toEqual({ id: 'ana-tc', email: 'ana@example.com', name: 'Ana', full_name: 'Ana', course: 'tcc' });
    expect(await authenticateAccessCode(base44, { access_code: row.code, access_code_id: 'outro' })).toBeNull();
    expect(await authenticateAccessCode(base44, { access_code: row.code, actor_email: 'outra@example.com' })).toBeNull();
    expect(await authenticateAccessCode(base44, { access_code: 'EDU-ERRADO', access_code_id: row.id })).toBeNull();
    expect(await authenticateAccessCode(base44, { access_code: row.code, student_email: 'outra@example.com' }, { claimedEmailField: 'student_email' })).toBeNull();
  });

  it('recusa códigos desativados, duplicados ou resultados possivelmente truncados', async () => {
    expect(await authenticateAccessCode(client([{ ...row, is_active: false }]), { access_code: row.code })).toBeNull();
    expect(await authenticateAccessCode(client([row, { ...row, id: 'other' }]), { access_code: row.code, access_code_id: row.id })).toBeNull();
    const ten = Array.from({ length: 10 }, (_, index) => ({ ...row, id: String(index), is_active: index === 0 }));
    expect(await authenticateAccessCode(client(ten), { access_code: row.code })).toBeNull();
  });

  it('não aceita e-mail declarado quando a matrícula não tem e-mail', async () => {
    const base44 = client([{ ...row, student_email: '' }]);
    expect(await authenticateAccessCode(base44, { access_code: row.code, actor_email: 'outra@example.com' })).toBeNull();
    expect(await authenticateAccessCode(base44, { access_code: row.code })).toMatchObject({ email: 'access-code:ana-tc' });
  });

  it('propaga indisponibilidade da consulta em vez de tratá-la como matrícula inexistente', async () => {
    const base44 = client([row]);
    base44.asServiceRole.entities.AccessCode.filter.mockRejectedValueOnce(new Error('offline'));
    await expect(authenticateAccessCode(base44, { access_code: row.code })).rejects.toThrow('offline');
  });
});
