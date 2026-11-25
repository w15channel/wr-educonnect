/** Registra a presença sem pontuação e sem misturar caches de cursos. */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { syncLiveScore } from '../../shared/syncLiveScore.js';

function normalizePayload(raw) {
  return raw?.data && typeof raw.data === 'object' ? raw.data : raw;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const rawPayload = await req.json().catch(() => ({}));
    const payload = normalizePayload(rawPayload);
    const attendance = payload?.data || payload;
    const result = await syncLiveScore(base44.asServiceRole.entities, base44.asServiceRole.functions, attendance);
    return Response.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
