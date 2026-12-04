import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { getNativeUser } from '../../shared/adminReport.js';

// A rotina antiga excluía dados anteriores a uma data fixa em vários cursos,
// sem prévia, confirmação ou garantia de paginação. Preservar o histórico até
// existir um plano de retenção por curso e uma recuperação testada.
export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await getNativeUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    return Response.json({
      success: false,
      error: 'Exclusão automática de histórico desativada: revise a retenção por curso e a recuperação dos dados antes de qualquer alteração.',
    }, { status: 409 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
