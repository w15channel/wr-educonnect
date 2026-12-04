import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { synchronizeScoreCache } from '../../shared/scoreCache.js';
import { getNativeUser } from '../../shared/adminReport.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const currentUser = await getNativeUser(base44);
    const norm = (value) => String(value || '').trim().toLowerCase();
    const targetEmail = norm(payload?.student_email || payload?.email) || null;
    const isOwner = !!currentUser?.email && !!targetEmail && norm(currentUser.email) === targetEmail;
    if (currentUser?.role !== 'admin' && !isOwner) {
      return Response.json({ error: 'Acesso restrito ao administrador nativo ou ao aluno autenticado proprietário do cache.' }, { status: 403 });
    }
    if (!targetEmail && payload.confirm_update_all !== true) {
      return Response.json({ error: 'Atualização global exige confirm_update_all=true após revisão do impacto.' }, { status: 400 });
    }

    const result = await synchronizeScoreCache(base44.asServiceRole.entities, {
      targetEmail,
      targetCourse: payload?.course || null,
    });
    const totals = Object.fromEntries(Object.entries(result.totals).map(([key, value]) => [key, value.total]));
    const studyTotals = Object.fromEntries(Object.entries(result.totals).map(([key, value]) => [key, value.study]));
    const response = {
      success: result.failures.length === 0,
      student_email: targetEmail,
      updatedStudents: new Set(Object.keys(result.totals).map((key) => key.split('|')[0])).size,
      updatedRecords: result.updated,
      totals,
      studyTotals,
      warnings: result.warnings,
      failures: result.failures,
      ...(result.failures.length ? { error: 'Alguns caches não foram atualizados; outras alterações podem ter sido aplicadas.' } : {}),
    };
    return Response.json(response, { status: result.failures.length ? 500 : 200 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
