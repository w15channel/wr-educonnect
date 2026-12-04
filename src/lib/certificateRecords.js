import { certificateEnrollmentStatus, normalizeCertificateCode } from '../../base44/shared/certificateVerification.js';

export { certificateEnrollmentStatus, normalizeCertificateCode };
const normEmail = (value) => String(value || '').trim().toLowerCase();

/** O identificador público não deve conter trechos do código de acesso. */
export function newCertificateVerificationCode({ now = new Date(), random = globalThis.crypto } = {}) {
  if (typeof random?.getRandomValues !== 'function') {
    throw new Error('Não foi possível gerar um código seguro. Acesse a plataforma por HTTPS.');
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 símbolos: sem viés ao usar módulo 32.
  const bytes = new Uint8Array(16);
  random.getRandomValues(bytes);
  const token = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
  return `WR-${String(now.getFullYear()).slice(-2)}-${token}`;
}

/** Nunca reutilizar automaticamente o código de outro certificado. */
export function assertCertificateCodeAvailable(records, editingId = null) {
  if ((records || []).some((record) => !editingId || record.id !== editingId)) {
    throw new Error('Este código de autenticidade já pertence a outro certificado. Informe outro código ou resgate o certificado existente.');
  }
}

/** Emissão e edição usam a mesma validação administrativa no servidor. */
export async function saveCertificateRecord(functions, data, id = null) {
  let response;
  try {
    response = await functions.invoke('saveStudentRecord', {
      action: 'certificateUpsert', data, ...(id ? { id } : {}),
    });
  } catch (error) {
    throw new Error(error?.response?.data?.error || error?.message || 'Não foi possível salvar o certificado.');
  }
  const result = response?.data || response;
  if (!result?.success || !result.record?.id) {
    throw new Error(result?.error || 'Resultado incerto. Confira os certificados salvos antes de tentar novamente.');
  }
  return result.record;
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
