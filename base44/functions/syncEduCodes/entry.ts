import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { requireStaff, authFailure } from '../../shared/sessionAuth.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));

    // Auth: antes, uma chamada sem `admin_email` executava a atualização em
    // massa de graça. Agora a identidade é conferida no servidor.
    try {
      await requireStaff(base44, payload);
    } catch (authError) {
      return authFailure(authError);
    }

    const codes = await base44.asServiceRole.entities.AccessCode.list('-created_date', 1000);
    const eduCodesToSync = codes.filter((code) => String(code.code || '').startsWith('EDU-') && code.course !== 'tcc');

    let updated = 0;
    for (const code of eduCodesToSync) {
      await base44.asServiceRole.entities.AccessCode.update(code.id, { course: 'tcc' });
      updated += 1;
    }

    return Response.json({ success: true, message: `${updated} código(s) vinculados à turma TC.`, updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});