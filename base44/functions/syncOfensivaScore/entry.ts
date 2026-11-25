/** Atualiza a pontuação da ofensiva e somente o cache da matrícula de origem. */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { syncChallengeScore } from '../../shared/syncChallengeScore.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const isAutomation = ['scheduled', 'entity'].includes(body?.automation?.type);
    const user = await base44.auth.me().catch(() => null);
    if (!isAutomation && user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    let response = body?.data || null;
    const entityId = body?.event?.entity_id;
    if (!response && entityId) response = await base44.asServiceRole.entities.DailyChallengeResponse.get(entityId);
    if (!response) return Response.json({ success: true, skipped: true, reason: 'no response data' });

    const result = await syncChallengeScore(base44.asServiceRole.entities, base44.asServiceRole.functions, response);
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
