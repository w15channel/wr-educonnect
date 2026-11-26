import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { getNativeUser } from '../../shared/adminReport.js';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function normalizeCode(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

function nowBRT() {
  const now = new Date();
  const brt = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  return brt.toISOString().replace('Z', '-03:00');
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const mode = payload?.mode;

    if (mode === 'student' || mode === 'student_validate') {
      const code = normalizeCode(payload?.code);
      if (!code) {
        return Response.json({ error: 'Informe o código de acesso.' }, { status: 400 });
      }

      const matches = await base44.asServiceRole.entities.AccessCode.filter({ code }, '-created_date', 10);
      const active = matches.filter((item) => item.is_active !== false && normalizeCode(item.code) === code);
      if (matches.length >= 10 || active.length > 1) {
        return Response.json({ error: 'Código de matrícula ambíguo. Peça revisão à coordenação.' }, { status: 409 });
      }
      const record = active[0];
      if (!record) {
        return Response.json({ error: 'Código inválido ou desativado.' }, { status: 401 });
      }

      if (mode === 'student') {
        await base44.asServiceRole.entities.AccessCode.update(record.id, { last_login: nowBRT(), is_active: true });
      }

      const profileCategory = record.profile_category || 'student';

      // ── Novo modelo de permissões ──────────────────────────────────────
      // Admin/management NÃO recebem mais role 'admin' via código de acesso.
      // Apenas o fluxo admin_google (Google OAuth) concede role 'admin'.
      // Teacher e support recebem role 'teacher' com permissões restritas:
      //   • Podem navegar, ler, criar e atualizar conteúdo (aulas, avisos, tarefas)
      //   • NÃO podem excluir, remover ou alterar dados de forma definitiva
      //   • NÃO têm acesso à Luna (Gerente de Operações)
      // Admin/management que tentarem entrar via código recebem role 'teacher'.
      const role = ['student'].includes(profileCategory) ? 'student' : 'teacher';

      return Response.json({
        success: true,
        session: {
          role,
          profileCategory,
          codeId: record.id,
          code,
          name: record.profile_name || record.student_name || 'Aluno',
          email: record.student_email || '',
          bio: record.profile_bio || '',
          avatarColor: record.profile_avatar_color || '#5b5ef4',
          photoUrl: record.profile_photo_url || '',
          course: record.course || 'tcc',
          enrollmentCourse: record.course || 'tcc',
        },
      });
    }

    // A identidade administrativa precisa ser autenticada e autorizada pela
    // plataforma. AdminCredential é legada e não é uma fonte segura de papéis.
    if (mode === 'admin_google') {
      const user = await getNativeUser(base44);
      if (!user?.email) {
        return Response.json({ error: 'Autenticação Google necessária.' }, { status: 401 });
      }
      if (user.role !== 'admin') {
        return Response.json({ error: 'A conta Google precisa ter o papel de administrador no Base44.' }, { status: 403 });
      }
      return Response.json({
        success: true,
        session: {
          role: 'admin',
          profileCategory: 'admin',
          name: user.full_name || 'Professor',
          email: normalizeEmail(user.email),
          course: null,
        },
      });
    }

    // A senha legada é reversível e não pode autorizar uma sessão privilegiada.
    if (mode === 'admin') {
      return Response.json({ error: 'Login administrativo por senha legado desativado. Entre com uma conta administradora do Base44.' }, { status: 403 });
    }

    return Response.json({ error: 'Tipo de login inválido.' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}