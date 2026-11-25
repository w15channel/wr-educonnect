import { describe, expect, it } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { assertCertificateCodeAvailable, certificateEnrollmentStatus, loadStudentCertificates } from './certificateRecords';

describe('certificados de alunos com várias matrículas', () => {
  const tc = { student_email: 'Ana@exemplo.com', code: 'EDU-001', course: 'tcc' };
  const psi = { student_email: 'ana@exemplo.com', code: 'PSI-002', course: 'psicanalise' };
  const issued = { id: 'tc', student_email: 'ana@exemplo.com', student_access_code: 'EDU-001', course_slug: 'tcc' };

  it('verifica o curso ou o código da matrícula e não atribui legado ambíguo ao acaso', () => {
    expect(certificateEnrollmentStatus([issued], tc)).toBe('issued');
    expect(certificateEnrollmentStatus([issued], psi)).toBe('none');
    const legacy = { ...issued, course_slug: undefined };
    expect(certificateEnrollmentStatus([legacy], tc)).toBe('issued');
    expect(certificateEnrollmentStatus([legacy], psi)).toBe('ambiguous');
  });

  it('impede atualização acidental de outro certificado com código repetido', () => {
    expect(() => assertCertificateCodeAvailable([{ id: 'other' }])).toThrow('já pertence a outro certificado');
    expect(() => assertCertificateCodeAvailable([{ id: 'this' }], 'this')).not.toThrow();
    expect(() => assertCertificateCodeAvailable([{ id: 'this' }, { id: 'other' }], 'this')).toThrow();
  });

  it('reúne diplomas disponíveis por e-mail e por código, sem duplicar, independentemente do curso', async () => {
    const entity = mockEntity([
      { ...issued, verification_code: 'WR-TC', created_date: '2026-01-01' },
      { id: 'psi', student_email: 'ana@exemplo.com', course_slug: 'psicanalise', verification_code: 'WR-PSI', created_date: '2026-02-01' },
      { id: 'only-code', student_access_code: 'EDU-001', verification_code: 'WR-COD', created_date: '2026-03-01' },
      { id: 'private', student_email: 'ana@exemplo.com', is_available_to_student: false },
      { id: 'other', student_email: 'outra@exemplo.com' },
    ]);
    const records = await loadStudentCertificates(entity, { email: 'Ana@exemplo.com', code: 'edu-001', course: 'tcc' });
    expect(records.map((item) => item.id)).toEqual(['only-code', 'psi', 'tc']);
    expect(await loadStudentCertificates(entity, { email: 'Ana@exemplo.com', code: 'edu-001', course: 'sexologia' }))
      .toEqual(records);
  });

  it('não oculta falhas de uma das consultas', async () => {
    const entity = { filter: async (filter) => {
      if (filter.student_access_code) throw new Error('código indisponível');
      return [issued];
    } };
    await expect(loadStudentCertificates(entity, { email: 'ana@exemplo.com', code: 'EDU-001' })).rejects.toThrow('código indisponível');
  });
});
