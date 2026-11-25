const normEmail = (value) => String(value || '').trim().toLowerCase();
export const normalizeCertificateCode = (value) => String(value || '').trim().toUpperCase()
  .replace(/[–—−]/g, '-').replace(/\s+/g, '').replace(/[^A-Z0-9-]/g, '');

/** Legados sem curso e sem código correspondente precisam de revisão humana. */
export function certificateEnrollmentStatus(records, enrollment) {
  const email = normEmail(enrollment?.student_email);
  const code = normalizeCertificateCode(enrollment?.code);
  const course = enrollment?.course || 'tcc';
  let ambiguous = false;
  for (const record of records || []) {
    const sameEmail = email && normEmail(record.student_email) === email;
    const sameCode = code && normalizeCertificateCode(record.student_access_code) === code;
    if (!sameEmail && !sameCode) continue;
    if (record.course_slug) {
      if (record.course_slug === course) return 'issued';
    } else if (sameCode) {
      return 'issued';
    } else {
      ambiguous = true;
    }
  }
  return ambiguous ? 'ambiguous' : 'none';
}

/** Nunca reutilizar automaticamente o código de outro certificado. */
export function assertCertificateCodeAvailable(records, editingId = null) {
  if ((records || []).some((record) => !editingId || record.id !== editingId)) {
    throw new Error('Este código de autenticidade já pertence a outro certificado. Informe outro código ou resgate o certificado existente.');
  }
}

/** A área de diplomas é geral: busca por e-mail e também por código, sem
 * suprimir certificados antigos que têm apenas um dos identificadores. */
export async function loadStudentCertificates(entity, session, limit = 100) {
  const rawEmail = String(session?.email || '').trim();
  const rawCode = String(session?.code || '').trim();
  const emailValues = [...new Set([rawEmail, normEmail(rawEmail)].filter(Boolean))];
  const codeValues = [...new Set([rawCode, normalizeCertificateCode(rawCode)].filter(Boolean))];
  const queries = [
    ...emailValues.map((value) => entity.filter({ student_email: value }, '-created_date', limit)),
    ...codeValues.map((value) => entity.filter({ student_access_code: value }, '-created_date', limit)),
  ];
  const groups = await Promise.all(queries);
  const unique = new Map();
  for (const record of groups.flat()) {
    const sameEmail = rawEmail && normEmail(record.student_email) === normEmail(rawEmail);
    const sameCode = rawCode && normalizeCertificateCode(record.student_access_code) === normalizeCertificateCode(rawCode);
    if ((sameEmail || sameCode) && record.is_available_to_student !== false) {
      const key = record.id || record.verification_code;
      if (key) unique.set(key, record);
    }
  }
  return [...unique.values()].sort((a, b) => String(b.created_date || '').localeCompare(String(a.created_date || '')));
}
