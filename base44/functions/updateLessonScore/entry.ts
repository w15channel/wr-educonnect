/** Credita uma aula pela origem e atualiza apenas o cache do respectivo curso. */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { syncLessonScore } from '../../shared/syncLessonScore.js';

function normalizePayload(raw) {
  return raw?.data && typeof raw.data === 'object' ? raw.data : raw;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const rawPayload = await req.json().catch(() => ({}));
    const payload = normalizePayload(rawPayload);
    const progress = payload?.data || payload;
    const result = await syncLessonScore(base44.asServiceRole.entities, base44.asServiceRole.functions, progress);
    return Response.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
