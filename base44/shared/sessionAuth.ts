/**
 * Identidade verificada no servidor para as funções do portal.
 *
 * A regra é única: quem chama precisa apresentar uma credencial que o servidor
 * consiga conferir por conta própria — a sessão real do Base44 (administrador
 * que entrou com o Google) ou um código de acesso ativo. O e-mail enviado no
 * corpo da requisição nunca serve como prova de identidade.
 */

const norm = (value) => String(value || '').trim().toLowerCase();

const STAFF_CATEGORIES = ['admin', 'management', 'teacher', 'support'];

export function httpError(message, status) {
  return Object.assign(new Error(message), { status });
}

async function accessFromPayload(base44, payload) {
  const code = String(payload?.access_code || '').trim();
  const codeId = String(payload?.access_code_id || '').trim();
  if (!code && !codeId) return null;

  let access = null;
  if (codeId) {
    access = await base44.asServiceRole.entities.AccessCode
      .get(codeId)
      .catch((error) => (error.status === 404 ? null : Promise.reject(error)));
  }
  if (!access && code) {
    const matches = await base44.asServiceRole.entities.AccessCode.filter({ code }, '-created_date', 5);
    access = (matches || []).find((item) => item.code === code) || null;
  }
  if (!access || access.is_active === false) return null;
  if (code && access.code !== code) return null;
  return access;
}

/**
 * Devolve { role, email, category, course, access }.
 * role: 'admin' (sessão real de administrador) | 'staff' (equipe por código) | 'student'
 * Lança 401 quando não há credencial válida e 403 quando o cadastro está incompleto.
 */
export async function resolveCaller(base44, payload = {}) {
  const user = await base44.auth.me().catch((error) => (error.status === 401 ? null : Promise.reject(error)));
  if (user?.role === 'admin') {
    return { role: 'admin', email: norm(user.email), category: 'admin', course: null, access: null };
  }

  const access = await accessFromPayload(base44, payload);
  if (!access) throw httpError('Acesso não autorizado.', 401);

  const email = norm(access.student_email);
  if (!email) throw httpError('Cadastro sem e-mail vinculado. Procure a secretaria.', 403);

  const category = String(access.profile_category || 'student');
  return {
    role: STAFF_CATEGORIES.includes(category) ? 'staff' : 'student',
    email,
    category,
    course: access.course || 'tcc',
    access,
  };
}

/** Administrador ou equipe. Usado por funções de gestão e manutenção. */
export async function requireStaff(base44, payload = {}) {
  const caller = await resolveCaller(base44, payload);
  if (caller.role === 'student') throw httpError('Acesso restrito à equipe.', 403);
  return caller;
}

/** Somente administrador: sessão real do Base44. */
export async function requireAdmin(base44, payload = {}) {
  const caller = await resolveCaller(base44, payload);
  if (caller.role !== 'admin') throw httpError('Operação restrita ao administrador.', 403);
  return caller;
}

export function authFailure(error) {
  return Response.json(
    { error: error?.message || 'Acesso não autorizado.' },
    { status: Number(error?.status) || 403 },
  );
}