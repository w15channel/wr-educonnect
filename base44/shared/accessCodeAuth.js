const normEmail = (value) => String(value || '').trim().toLowerCase();
const normCode = (value) => String(value || '').trim().toUpperCase().replace(/\s+/g, '');

/**
 * Confere o código completo e a matrícula armazenada; o ID sozinho é público e
 * não é uma credencial. Isto não substitui RLS nem uma sessão revogável: no
 * estado atual AccessCode ainda está acessível diretamente pelo SDK.
 */
export async function authenticateAccessCode(base44, payload, { claimedEmailField = 'actor_email' } = {}) {
  const code = normCode(payload?.access_code);
  if (!code) return null;
  const id = String(payload?.access_code_id || '').trim();
  const store = base44.asServiceRole.entities.AccessCode;
  const matches = await store.filter({ code }, '-created_date', 10);
  const active = matches.filter((item) => item.is_active !== false && normCode(item.code) === code);
  // Não escolher uma matrícula arbitrária se o mesmo código for duplicado,
  // mesmo quando o cliente também informa um ID.
  if (matches.length >= 10 || active.length !== 1) return null;
  const [access] = active;
  if (!access?.id || (id && String(access.id) !== id)) return null;
  const email = normEmail(access.student_email);
  const claimed = normEmail(payload?.[claimedEmailField]);
  if (claimed && claimed !== email) return null;
  const name = access.profile_name || access.student_name || 'Aluno';
  return { id: access.id, email: email || `access-code:${access.id}`, name, full_name: name, course: access.course || 'tcc' };
}
