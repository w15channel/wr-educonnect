import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { inspectScoreRecords } from '../../shared/scoreAudit.js';
import { fetchAllEntityRecords } from '../../shared/scoreCache.js';

// A auditoria automática é somente de leitura. Duplicatas podem conter
// comentários e avaliações distintos; a deduplicação para totais é em memória.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const isAutomation = ['scheduled', 'entity'].includes(payload?.automation?.type);
    const user = await base44.auth.me().catch(() => null);
    if (!isAutomation && user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const scoreItems = await fetchAllEntityRecords(base44.asServiceRole.entities.ScoreItem);
    const issues = inspectScoreRecords(scoreItems);
    return Response.json({
      success: true, dryRun: true, totalScoreItemsScanned: scoreItems.length,
      deletedLegacyTherapist: 0, deletedExactDuplicates: 0, totalDeleted: 0,
      issues, ranAt: new Date().toISOString(),
      note: 'Auditoria somente de leitura. Nenhum registro foi apagado; revise as ocorrências antes de qualquer ação.',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
