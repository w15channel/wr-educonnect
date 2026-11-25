import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { synchronizeScoreCache } from '../../shared/scoreCache.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const isAutomation = payload?.automation?.type === 'scheduled';
    const currentUser = await base44.auth.me().catch(() => null);
    const targetEmail = payload?.student_email || payload?.email || null;
    const norm = (value) => String(value || '').trim().toLowerCase();

    // Preserva os fluxos de autorização existentes; a segurança de cada
    // entidade e das automações deve também ser validada no Base44.
    let isAuthorized = isAutomation || currentUser?.role === 'admin'
      || (targetEmail && norm(targetEmail) === norm(currentUser?.email));
    if (!isAuthorized && payload?.admin_email) {
      const normAdmin = norm(payload.admin_email);
      const credentials = await base44.asServiceRole.entities.AdminCredential.list('-updated_date', 100);
      isAuthorized = credentials.some((credential) => norm(credential.email) === normAdmin);
      if (!isAuthorized) {
        const codes = await base44.asServiceRole.entities.AccessCode.filter({ student_email: normAdmin }, '-created_date', 10);
        isAuthorized = codes.some((code) => code.is_active !== false && ['admin', 'management'].includes(code.profile_category));
      }
    }
    if (!isAuthorized) {
      return Response.json({ error: 'Forbidden: only admins or the owner student can update this cache' }, { status: 403 });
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
