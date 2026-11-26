// A verificação pública usa o código completo. Um sufixo, e-mail ou código de
// matrícula não identifica um diploma com segurança.
export function normalizeCertificateCode(value) {
  return String(value || '').trim().toUpperCase()
    .replace(/[–—−]/g, '-').replace(/\s+/g, '').replace(/[^A-Z0-9-]/g, '');
}

function standardWRCode(value) {
  return normalizeCertificateCode(value).match(/^WR-?(\d{2})-?([A-Z0-9]+)$/);
}

export function sameCertificateCode(left, right) {
  const a = normalizeCertificateCode(left);
  const b = normalizeCertificateCode(right);
  if (!a || !b || !/[A-Z0-9]/.test(a) || !/[A-Z0-9]/.test(b)) return false;
  const wrA = standardWRCode(a);
  const wrB = standardWRCode(b);
  return wrA && wrB ? wrA[1] === wrB[1] && wrA[2] === wrB[2] : a === b;
}

export function certificateCodeVariants(value) {
  if (typeof value !== 'string' || value.length > 128) return [];
  const original = value.trim();
  const normalized = normalizeCertificateCode(original);
  if (!/[A-Z0-9]/.test(normalized)) return [];
  const wr = standardWRCode(normalized);
  // Gerar todas as posições opcionais de hífen reconhecidas por sameCertificateCode.
  // Não buscar por sufixo nem varrer a tabela. Outras formatações históricas
  // não encontradas por consulta exata exigem revisão.
  return [...new Set([
    original, normalized,
    ...(wr ? [`WR-${wr[1]}-${wr[2]}`, `WR${wr[1]}${wr[2]}`, `WR-${wr[1]}${wr[2]}`, `WR${wr[1]}-${wr[2]}`] : []),
  ].filter(Boolean))];
}

export async function findCertificatesByVerificationCode(entity, value) {
  const variants = certificateCodeVariants(value);
  if (!variants.length) return [];
  const groups = await Promise.all(variants.map((code) =>
    entity.filter({ verification_code: code }, '-created_date', 2)));
  if (groups.some((group) => !Array.isArray(group))) throw new Error('Resposta inválida ao consultar certificados.');
  const records = new Map();
  for (const record of groups.flat()) {
    if (!sameCertificateCode(value, record?.verification_code)) continue;
    // Sem identificador não podemos distinguir respostas duplicadas da consulta
    // de certificados diferentes: não confirmar nem gravar por suposição.
    if (!record?.id) throw new Error('Certificado sem identificador exige revisão.');
    records.set(String(record.id), record);
  }
  return [...records.values()];
}

const normEmail = (value) => String(value || '').trim().toLowerCase();
const KNOWN_COURSES = new Set(['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar']);

/** Legados sem curso e sem código correspondente precisam de revisão humana. */
export function certificateEnrollmentStatus(records, enrollment) {
  const email = normEmail(enrollment?.student_email);
  const code = normalizeCertificateCode(enrollment?.code);
  const course = enrollment?.course || 'tcc';
  let ambiguous = false;
  for (const record of records || []) {
    const recordEmail = normEmail(record.student_email);
    const sameEmail = email && recordEmail === email;
    const sameCode = code && normalizeCertificateCode(record.student_access_code) === code;
    if (!sameEmail && !sameCode) continue;
    if (!KNOWN_COURSES.has(course) || (record.course_slug && !KNOWN_COURSES.has(record.course_slug))
      || (sameCode && email && recordEmail && !sameEmail)) {
      ambiguous = true;
    } else if (record.course_slug) {
      if (record.course_slug === course) return 'issued';
      if (sameCode) ambiguous = true; // curso e código da mesma matrícula divergem
    } else if (sameCode) {
      return 'issued';
    } else {
      ambiguous = true;
    }
  }
  return ambiguous ? 'ambiguous' : 'none';
}

/**
 * Busca direcionada por identificadores conhecidos. Pagina todas as respostas
 * exatas e interrompe em caso de retorno incompleto ou paginação inconsistente.
 * Caixa/formatação histórica diferente ainda exige uma auditoria separada.
 */
export async function findCertificatesForEnrollment(entity, enrollment) {
  const rawEmail = String(enrollment?.student_email || '').trim();
  const rawCode = String(enrollment?.code || '').trim();
  const queries = [
    ...[...new Set([rawEmail, normEmail(rawEmail)].filter(Boolean))].map((value) => ({ student_email: value })),
    ...[...new Set([rawCode, normalizeCertificateCode(rawCode)].filter(Boolean))].map((value) => ({ student_access_code: value })),
  ];
  const records = new Map();
  for (const filter of queries) {
    const seen = new Set();
    let complete = false;
    for (let skip = 0; skip < 50000; skip += 200) {
      const page = await entity.filter(filter, '-created_date', 200, skip);
      if (!Array.isArray(page)) throw new Error('Resposta inválida ao consultar a matrícula do certificado.');
      for (const item of page) {
        if (!item?.id || seen.has(String(item.id))) throw new Error('Paginação de certificados inconsistente; revise antes de emitir.');
        seen.add(String(item.id));
        records.set(String(item.id), item);
      }
      if (page.length < 200) { complete = true; break; }
    }
    if (!complete) throw new Error('Limite da consulta de certificados atingido; revise antes de emitir.');
  }
  return [...records.values()];
}

/** Apenas os campos deliberadamente apresentados na página pública. */
export function publicCertificateRecord(record) {
  return {
    verification_code: record.verification_code,
    student_name: record.student_name,
    course_name: record.course_name,
    total_hours: record.total_hours,
    average_grade: record.average_grade,
    issue_date: record.issue_date,
    honor_title: record.honor_title,
  };
}
