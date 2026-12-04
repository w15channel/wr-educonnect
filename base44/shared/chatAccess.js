import { authenticateAccessCode } from './accessCodeAuth.js';
import { getNativeUser } from './adminReport.js';

const COURSES = new Set(['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar']);
const LUNA_EMAIL = 'luna@wr-edu.internal';
const normEmail = (value) => String(value || '').trim().toLowerCase();
// Domínios com '_' ou mais de um '@' tornam a separação dos IDs legados
// ambígua. Preserve essas conversas para revisão/migração, sem adivinhar.
const isUnambiguousEmail = (value) => /^[^\s@]+@[a-z0-9.-]+$/i.test(value);

export function directMessageSessionId(emailA, emailB) {
  return `dm_${[normEmail(emailA), normEmail(emailB)].sort().join('_')}`;
}

/** Autoriza somente o caminho do handler, não o acesso direto às entidades. */
export async function authorizeChat(base44, payload, sessionId) {
  const nativeUser = await getNativeUser(base44);
  if (nativeUser?.role === 'admin') return { role: 'admin', email: normEmail(nativeUser.email) };

  const actor = await authenticateAccessCode(base44, payload);
  if (!actor) return { error: 'Entre novamente com seu código de matrícula completo.', status: 401 };
  if (!COURSES.has(actor.course)) return { error: 'Curso da matrícula não identificado.', status: 403 };
  const id = String(sessionId || '').trim();
  if (id === `class_chat_${actor.course}`) return { role: 'student', actor, kind: 'class' };
  if (id.startsWith('class_chat_')) return { error: 'Turma não autorizada para esta matrícula.', status: 403 };

  if (id.startsWith('dm_')) {
    const rawPeer = String(payload?.peer_email || '').trim();
    const peer = normEmail(rawPeer);
    if (!isUnambiguousEmail(actor.email) || !isUnambiguousEmail(peer) || actor.email === peer
      || id !== directMessageSessionId(actor.email, peer)) {
      return { error: 'Conversa não autorizada ou com identificadores ambíguos.', status: 403 };
    }
    if (peer !== LUNA_EMAIL) {
      const queries = [...new Set([rawPeer, peer])];
      const groups = await Promise.all(queries.map((email) => base44.asServiceRole.entities.AccessCode.filter({ student_email: email }, '-created_date', 100)));
      const contact = groups.flat().some((item) => normEmail(item.student_email) === peer && (item.course || 'tcc') === actor.course);
      // Contatos desativados permanecem reconhecíveis para o histórico.
      if (!contact) return { error: 'Contato não identificado neste curso.', status: 403 };
    }
    return { role: 'student', actor, kind: 'dm', peer };
  }

  // Salas de lives gerais são compartilhadas; as demais pertencem ao curso da live.
  const lives = await base44.asServiceRole.entities.LiveSession.filter({ id }, '-created_date', 2);
  const live = lives.find((item) => String(item.id) === id);
  if (live && (live.is_general === true || (live.course || 'tcc') === actor.course)) {
    return { role: 'student', actor, kind: 'live' };
  }
  return { error: 'Conversa não autorizada para esta matrícula.', status: 403 };
}

/** Não entregar DMs legadas com autoria fora do par comprovado. */
export function hasAmbiguousDirectMessages(records, authorization) {
  if (authorization.kind !== 'dm') return false;
  const participants = new Set([authorization.actor.email, authorization.peer]);
  return records.some((record) => !participants.has(normEmail(record?.author_email)));
}
