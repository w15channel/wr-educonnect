import { courseFilter } from '@/lib/courseScope';

const norm = (value) => String(value || '').trim().toLowerCase();

// Um aviso pessoal nunca é mostrado a outro aluno. Avisos legados continuam
// na turma original; os novos comunicados gerais podem alcançar todas elas.
export function isAnnouncementVisible(announcement, viewerEmail, isTeacher = false, viewerCourse) {
  if (!announcement || announcement.type === 'unlock_rule') return false;
  if (isTeacher) return true;
  // Solicitações antigas não tinham destinatário e contêm progresso pessoal.
  if (String(announcement.title || '').startsWith('Solicitação de Certificado')) return false;
  if (announcement.recipient_email) return !!norm(viewerEmail) && norm(announcement.recipient_email) === norm(viewerEmail);
  if (!viewerCourse) return true;
  return announcement.is_general === true || (announcement.course || 'tcc') === viewerCourse;
}

export async function loadVisibleAnnouncements(entity, { email = undefined, course = 'tcc', isAdmin = false, limit = 100 } = {}) {
  if (isAdmin) {
    const records = await entity.list('-created_date', limit);
    return records.filter((item) => isAnnouncementVisible(item, email, true, course));
  }
  // Não carregar os avisos pessoais de outras pessoas para filtrá-los apenas
  // no navegador. Consultas distintas também preservam comunicados legados.
  const noRecipient = { $in: [null, ''] };
  const requests = [
    entity.filter({ course: courseFilter(course), recipient_email: noRecipient }, '-created_date', limit),
    entity.filter({ is_general: true, recipient_email: noRecipient }, '-created_date', limit),
  ];
  if (email) requests.push(entity.filter({ recipient_email: { $in: [...new Set([String(email).trim(), norm(email)])] } }, '-created_date', limit));
  const groups = await Promise.all(requests);
  const unique = new Map();
  for (const item of groups.flat()) {
    if (isAnnouncementVisible(item, email, false, course)) unique.set(item.id, item);
  }
  return [...unique.values()].sort((a, b) => String(b.created_date || '').localeCompare(String(a.created_date || ''))).slice(0, limit);
}
