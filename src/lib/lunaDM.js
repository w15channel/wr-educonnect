export const LUNA_DM_EMAIL = 'luna@wr-edu.internal';
export const LUNA_DM_NAME = 'Luna · Assistente digital';

export function getDMSessionId(emailA, emailB) {
  const sorted = [String(emailA || '').trim().toLowerCase(), String(emailB || '').trim().toLowerCase()].sort();
  return `dm_${sorted[0]}_${sorted[1]}`;
}

// Só é possível recuperar o outro participante com segurança quando um dos
// e-mails do par já é conhecido. Não dividir pelo sublinhado: ele é válido
// dentro do endereço e os IDs legados não usam separadores escapados.
export function getDMOtherParticipant(sessionId, knownEmail) {
  const id = String(sessionId || '').trim().toLowerCase();
  const peer = String(knownEmail || '').trim().toLowerCase();
  if (!peer || !id.startsWith('dm_')) return null;
  const prefix = `dm_${peer}_`;
  const suffix = `_${peer}`;
  const other = id.startsWith(prefix) ? id.slice(prefix.length)
    : id.endsWith(suffix) ? id.slice(3, -suffix.length) : '';
  if (!other || other === peer || getDMSessionId(other, peer) !== id) return null;
  return other;
}

// O autor é um dos dois participantes. Reconstruir o ID evita que e-mails
// parecidos ou com sublinhados sejam confundidos por busca de substring.
export function isIncomingDirectMessage(message, recipientEmail) {
  const recipient = String(recipientEmail || '').trim().toLowerCase();
  const author = String(message?.author_email || '').trim().toLowerCase();
  if (!recipient || !author || recipient === author) return false;
  return String(message?.session_id || '').toLowerCase() === getDMSessionId(recipient, author);
}

export function isLunaDistribution(message) {
  return message?.is_luna_distribution === true || message?.author_email === LUNA_DM_EMAIL;
}