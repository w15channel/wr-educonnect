import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { isNativeAdmin } from '../../shared/adminReport.js';

// A rotina antiga classificava registros sem curso como TC e recalculava
// contagens a partir de uma lista limitada de respostas. Não corrigir o
// histórico automaticamente sem origem comprovada e prévia auditável.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
    }
    return Response.json({
      success: false,
      error: 'Migração automática do fórum desativada: revise curso, origem e contagens antes de qualquer alteração.',
    }, { status: 409 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
