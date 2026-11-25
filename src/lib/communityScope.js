import { PORTAL_COURSES } from '@/components/courses/portalCourses';

// As conversas existentes continuam nos seus identificadores originais. O ADM
// pode consultar todos os históricos sem realocar mensagens de alunos.
export const COMMUNITY_COURSES = PORTAL_COURSES.map(({ id, title }) => ({ id, title }));
export const communitySessionId = (course) => `class_chat_${course || 'tcc'}`;
export const courseForCommunitySession = (sessionId) => COMMUNITY_COURSES.find(({ id }) => communitySessionId(id) === sessionId)?.id || null;

export function communityDestinations(destination, activeCourse) {
  if (destination === 'all') return COMMUNITY_COURSES.map(({ id }) => id);
  const course = destination || activeCourse || 'tcc';
  if (!COMMUNITY_COURSES.some(({ id }) => id === course)) throw new Error('Destino da mensagem inválido.');
  return [course];
}

// Mensagens de turmas distintas permanecem nas salas originais. Falhas
// parciais são informadas com os destinos para evitar republicação acidental.
export async function sendCommunityMessages(courses, send) {
  const validCourses = new Set(COMMUNITY_COURSES.map(({ id }) => id));
  if (!Array.isArray(courses) || courses.length === 0 || new Set(courses).size !== courses.length || courses.some((course) => !validCourses.has(course))) {
    throw new Error('Destino da mensagem inválido.');
  }
  const results = await Promise.allSettled(courses.map(async (course) => {
    const response = await send(course);
    const data = response?.data || response;
    if (data?.error || data?.success === false) throw new Error(data.error || 'Falha no envio.');
    return response;
  }));
  const sentCourses = courses.filter((_, index) => results[index].status === 'fulfilled');
  const failedCourses = courses.filter((_, index) => results[index].status === 'rejected');
  if (failedCourses.length) {
    const labels = failedCourses.map((id) => COMMUNITY_COURSES.find((course) => course.id === id)?.title || id);
    const error = new Error(`${sentCourses.length} de ${courses.length} mensagens enviadas. Falha em: ${labels.join(', ')}. Confira o histórico antes de tentar novamente.`);
    error.sentCourses = sentCourses;
    error.failedCourses = failedCourses;
    throw error;
  }
  return sentCourses;
}

export function mergeCommunityMessages(groups) {
  const byId = new Map();
  for (const message of groups.flat()) {
    if (message?.id) byId.set(message.id, message);
  }
  return [...byId.values()].sort((a, b) => String(a.created_date || '').localeCompare(String(b.created_date || '')));
}
