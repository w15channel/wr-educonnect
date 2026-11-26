import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { isNativeAdmin } from '../../shared/adminReport.js';

// A rotina antiga substituía termos em títulos, textos e links de aulas e
// trabalhos em massa. A substituição pode alterar sentido e quebrar URLs;
// preservar conteúdo até haver uma prévia com revisão item a item.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
    }
    return Response.json({
      success: false,
      error: 'Renomeação automática de conteúdo TC desativada: revise textos e links antes de qualquer alteração.',
    }, { status: 409 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
