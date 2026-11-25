import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { fetchAllEntityRecords } from '../../shared/scoreCache.js';

// Compatibilidade com o nome antigo: somente identifica possíveis duplicatas.
// Não mesclar nem excluir perfis automaticamente; eles podem conter histórico
// ou anotações diferentes, inclusive quando não há curso explícito.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Acesso restrito ao administrador.' }, { status: 403 });
    }
    const all = await fetchAllEntityRecords(base44.asServiceRole.entities.StudentProfile);
    const groups = new Map<string, typeof all>();
    for (const profile of all) {
      const email = String(profile.student_email || '').trim().toLowerCase();
      if (!email) continue;
      const course = String(profile.dashboard_course || '').trim().toLowerCase() || '__no_course__';
      const key = `${email}|${course}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(profile);
    }
    const candidates = [...groups.entries()]
      .filter(([, profiles]) => profiles.length > 1)
      .map(([key, profiles]) => ({ key, ids: profiles.map((profile) => profile.id), count: profiles.length }));
    return Response.json({
      success: true, dryRun: true, totalBefore: all.length, kept: all.length,
      deleted: 0, totalAfter: all.length, candidates,
      note: 'Relatório somente de leitura. Nenhum perfil foi mesclado ou excluído.',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
