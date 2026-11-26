import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { examScoreNote } from '../../shared/scoreMessages.ts';
import { refreshScopedScoreCache } from '../../shared/scoreCache.js';
import { isNativeAdmin } from '../../shared/adminReport.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
    }

    const payload = await req.json().catch(() => ({}));
    const { exam_id, student_email, grade, feedback } = payload;

    if (!exam_id || !student_email || grade === undefined) {
      return Response.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const exam = await base44.asServiceRole.entities.Exam.get(exam_id);
    if (!exam) {
      return Response.json({ error: 'Prova não encontrada' }, { status: 404 });
    }

    const existingScores = await base44.asServiceRole.entities.ScoreItem.filter({
      student_email,
      category: 'exam',
    });
    const matchingScore = existingScores?.find((item) => item.ref_id === `exam:${exam_id}` || item.ref_id === exam_id);

    const scoreData = {
      student_email,
      category: 'exam',
      ref_id: `exam:${exam_id}`,
      ref_title: exam.title,
      course: exam.course || 'tcc',
      score: 50,
      max_score: 50,
      verified: true,
      notes: feedback || matchingScore?.notes || examScoreNote(exam_id, grade),
    };

    if (matchingScore) {
      await base44.asServiceRole.entities.ScoreItem.update(matchingScore.id, scoreData);
    } else {
      await base44.asServiceRole.entities.ScoreItem.create(scoreData);
    }

    const cache = await refreshScopedScoreCache(base44.asServiceRole.entities, student_email, exam.course || 'tcc');

    return Response.json({
      success: true,
      message: cache.cache_synchronized ? 'Correção salva e pontuação atualizada' : 'Correção salva; cache pendente de conferência',
      score: scoreData.score,
      ...cache,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
