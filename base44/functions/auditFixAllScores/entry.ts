import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { inspectScoreRecords } from '../../shared/scoreAudit.js';
import { fetchAllEntityRecords } from '../../shared/scoreCache.js';

// Mantido por compatibilidade com automações antigas, mas somente relatório.
// Não apagar notas nem gravar totais por e-mail: uma pessoa pode ter vários cursos.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const isAutomation = ['scheduled', 'entity'].includes(payload?.automation?.type);
    const user = await base44.auth.me().catch(() => null);
    if (!isAutomation && user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }
    const offset = Math.max(0, Math.floor(Number(payload?.offset) || 0));
    const entities = base44.asServiceRole.entities;
    const [accessCodes, items, taskSubmissions, examSubmissions] = await Promise.all([
      fetchAllEntityRecords(entities.AccessCode), fetchAllEntityRecords(entities.ScoreItem),
      fetchAllEntityRecords(entities.TaskSubmission), fetchAllEntityRecords(entities.ExamSubmission),
    ]);
    const normalize = (email) => String(email || '').trim().toLowerCase();
    const emails = [...new Set(accessCodes.map((code) => normalize(code.student_email)).filter(Boolean))].sort();
    const batch = new Set(emails.slice(offset, offset + 40));
    const selected = (rows) => rows.filter((row) => batch.has(normalize(row.student_email)));
    const issues = inspectScoreRecords(selected(items), {
      taskSubmissions: selected(taskSubmissions), examSubmissions: selected(examSubmissions),
    });
    const count = (type) => issues.filter((issue) => issue.type === type).length;
    const hasMore = offset + batch.size < emails.length;
    return Response.json({
      success: true, dryRun: true, totalStudents: emails.length,
      processedRange: [offset, offset + batch.size], studentsInBatch: batch.size,
      hasMore, nextOffset: hasMore ? offset + batch.size : null,
      deleted: 0, failed: 0, studentsRecalculated: 0, issues,
      breakdown: { duplicates: count('duplicate'), orphanTask: count('unconfirmed_task'),
        orphanExam: count('unconfirmed_exam'), liveWithScore: count('live_with_score'), invalid: count('invalid') },
      note: 'Somente relatório; nenhuma nota ou perfil foi alterado. Consulte o próximo lote pelo nextOffset.',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
