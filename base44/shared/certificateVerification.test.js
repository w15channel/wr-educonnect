import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { certificateCodeVariants, certificateEnrollmentStatus, findCertificatesByVerificationCode, findCertificatesForEnrollment, publicCertificateRecord, sameCertificateCode } from './certificateVerification.js';

describe('consulta pública de certificados', () => {
  it('compara o código completo, aceitando apenas variações de caixa, espaços e hífens', () => {
    expect(sameCertificateCode(' wr 26–AB12 ', 'WR-26-AB12')).toBe(true);
    expect(sameCertificateCode('AB12', 'WR-26-AB12')).toBe(false);
    expect(sameCertificateCode('WR-26-AB-12', 'WR-26-AB12')).toBe(false);
    expect(sameCertificateCode('', '')).toBe(false);
    const variants = ['WR-26-AB12', 'WR26AB12', 'WR-26AB12', 'WR26-AB12'];
    for (const left of variants) {
      expect(certificateCodeVariants(left)).toEqual(expect.arrayContaining(variants));
      for (const right of variants) expect(sameCertificateCode(left, right)).toBe(true);
    }
    expect(sameCertificateCode('cert-001', 'CERT-001')).toBe(true);
    expect(sameCertificateCode('cert-001', 'CERT001')).toBe(false);
    expect(certificateCodeVariants('cert-001')).toEqual(['cert-001', 'CERT-001']);
    expect(certificateCodeVariants('A'.repeat(129))).toEqual([]);
  });

  it('consulta apenas as variantes exatas e não faz varredura nem procura por sufixo', async () => {
    const entity = mockEntity([
      { id: 'one', verification_code: 'WR-26-AB12' },
      { id: 'other', verification_code: 'WR-25-AB12' },
    ]);
    const records = await findCertificatesByVerificationCode(entity, 'wr26ab12');
    expect(records.map((record) => record.id)).toEqual(['one']);
    expect(entity.list).not.toHaveBeenCalled();
    expect(entity.filter.mock.calls.every(([query]) => Object.keys(query).join() === 'verification_code')).toBe(true);
    expect(await findCertificatesByVerificationCode(entity, 'AB12')).toEqual([]);
  });

  it('deduplica a mesma linha mas detecta códigos equivalentes em registros distintos', async () => {
    const entity = mockEntity([
      { id: 'one', verification_code: 'WR-26-AB12' },
      { id: 'two', verification_code: 'WR26AB12' },
    ]);
    expect((await findCertificatesByVerificationCode(entity, 'WR-26-AB12')).map((item) => item.id).sort()).toEqual(['one', 'two']);
    entity.filter = vi.fn().mockResolvedValue([{ verification_code: 'WR-26-AB12' }]);
    await expect(findCertificatesByVerificationCode(entity, 'WR-26-AB12')).rejects.toThrow('sem identificador');
  });

  it('não interpreta uma resposta inválida da consulta como ausência de registros', async () => {
    await expect(findCertificatesByVerificationCode({ filter: vi.fn().mockResolvedValue(null) }, 'WR-26-AB12'))
      .rejects.toThrow('Resposta inválida');
  });

  it('identifica vínculo de matrícula e conserva conflitos para revisão', () => {
    const enrollment = { student_email: 'ana@example.com', code: 'EDU-001', course: 'tcc' };
    expect(certificateEnrollmentStatus([{ student_email: 'ana@example.com', course_slug: 'psicanalise' }], enrollment)).toBe('none');
    expect(certificateEnrollmentStatus([{ student_email: 'ana@example.com', student_access_code: 'EDU-001' }], enrollment)).toBe('issued');
    expect(certificateEnrollmentStatus([{ student_email: 'ana@example.com' }], enrollment)).toBe('ambiguous');
    expect(certificateEnrollmentStatus([{ student_email: 'ana@example.com', student_access_code: 'EDU-001', course_slug: 'psicanalise' }], enrollment)).toBe('ambiguous');
    expect(certificateEnrollmentStatus([{ student_email: 'outra@example.com', student_access_code: 'EDU-001', course_slug: 'tcc' }], enrollment)).toBe('ambiguous');
    expect(certificateEnrollmentStatus([{ student_email: 'ana@example.com', course_slug: 'desconhecido' }], enrollment)).toBe('ambiguous');
  });

  it('paginação direcionada alcança registros antigos e falha em página repetida', async () => {
    const records = Array.from({ length: 205 }, (_, index) => ({ id: String(index), student_email: 'ana@example.com' }));
    const entity = mockEntity(records);
    const result = await findCertificatesForEnrollment(entity, { student_email: 'ana@example.com' });
    expect(result).toHaveLength(205);
    expect(entity.filter).toHaveBeenCalledWith({ student_email: 'ana@example.com' }, '-created_date', 200, 200);
    const repeated = { filter: vi.fn().mockResolvedValue(records.slice(0, 200)) };
    await expect(findCertificatesForEnrollment(repeated, { student_email: 'ana@example.com' })).rejects.toThrow('Paginação');
  });

  it('divulga somente os campos públicos usados pelo verificador', () => {
    expect(publicCertificateRecord({
      id: 'id-privado', verification_code: 'WR-26-AB12', student_name: 'Ana', course_name: 'TC',
      total_hours: 120, average_grade: '10', issue_date: '2026', honor_title: 'Destaque',
      student_email: 'ana@example.com', student_document: 'documento', student_access_code: 'EDU-SECRETO',
      description: 'interno', classes: [{ grade: 10 }],
    })).toEqual({
      verification_code: 'WR-26-AB12', student_name: 'Ana', course_name: 'TC', total_hours: 120,
      average_grade: '10', issue_date: '2026', honor_title: 'Destaque',
    });
  });
});
