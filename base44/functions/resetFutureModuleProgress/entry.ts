import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { getNativeUser } from '../../shared/adminReport.js';

// A rotina antiga excluía progresso, notas e fechamentos dos módulos futuros
// globalmente, sem isolar matrículas ou garantir paginação e recuperação.
// Manter desativada até existir um plano por curso e origem, com prévia segura.
export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await getNativeUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    return Response.json({
      success: false,
      error: 'Exclusão de progresso de módulos futuros desativada: revise os vínculos por curso e a recuperação dos dados antes de qualquer alteração.',
    }, { status: 409 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
