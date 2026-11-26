import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { isNativeAdmin } from '../../shared/adminReport.js';

// A implementação antiga considerava órfão qualquer progresso cujo pai não
// estivesse no curso solicitado e o remapeava por ordem. Isso podia associar
// registros de outros cursos à TC ou a uma atividade errada. Desativada até
// existir um plano de reparo por matrícula e origem, com prévia e revisão.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
    }
    return Response.json({
      success: false,
      error: 'Reparo automático de histórico desativado: os vínculos por curso precisam de revisão antes de qualquer alteração.',
    }, { status: 409 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
