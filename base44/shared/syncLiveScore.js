import { refreshScopedScoreCache } from './scoreCache.js';

/** Lives não geram pontos. Um resíduo antigo só atualiza caches resolvidos. */
export async function syncLiveScore(entities, attendance, refreshCache = refreshScopedScoreCache) {
  const studentEmail = String(attendance?.student_email || '').trim();
  const sessionId = String(attendance?.session_id || '').trim();
  if (!studentEmail || !sessionId) return { success: false, error: 'Dados inválidos: student_email e session_id são obrigatórios.' };
  const sessions = await entities.LiveSession.filter({ id: sessionId }, '-created_date', 1);
  const session = sessions.find((item) => String(item.id) === sessionId);
  if (!session) return { success: true, skipped: true, reason: 'live origin not found' };
  const scores = await entities.ScoreItem.filter({ student_email: studentEmail, category: 'live_attendance', ref_id: sessionId }, '-created_date', 50);
  const existing = scores.find((item) => item.verified === true) || scores[0];
  const priorScore = Number(existing?.score);
  const hadPoints = existing?.verified === true && Number.isFinite(priorScore) && priorScore !== 0;
  const score = {
    student_email: studentEmail, category: 'live_attendance', ref_id: sessionId,
    ref_title: session.title || 'Presença em live',
    ...(!session.is_general ? { course: session.course || 'tcc' } : {}),
    score: 0, max_score: 0, verified: true,
    notes: existing?.notes || 'Presença confirmada em live: sem pontuação pela regra atual.',
  };
  let scoreAction = 'unchanged';
  if (!existing) {
    await entities.ScoreItem.create(score);
    scoreAction = 'created';
  } else if (Object.entries(score).some(([key, value]) => existing[key] !== value)) {
    await entities.ScoreItem.update(existing.id, score);
    scoreAction = 'updated';
  }
  if (!hadPoints) return { success: true, student_email: studentEmail, session_id: sessionId, score_action: scoreAction };

  try {
    let courses = [session.course || 'tcc'];
    if (session.is_general) {
      const codes = await entities.AccessCode.filter({ student_email: studentEmail }, '-created_date', 1000);
      courses = [...new Set(codes.filter((code) => code.is_active !== false).map((code) => code.course || 'tcc'))];
    }
    if (!courses.length) return { success: true, score_action: scoreAction, cache_synchronized: false, cache_warning: 'Presença atualizada; nenhuma matrícula ativa identificada.' };
    const results = await Promise.all(courses.map(async (course) => ({ course, ...await refreshCache(entities, studentEmail, course) })));
    return { success: true, student_email: studentEmail, session_id: sessionId, score_action: scoreAction,
      cache_synchronized: results.every((item) => item.cache_synchronized), cache_results: results };
  } catch (error) {
    return { success: true, score_action: scoreAction, cache_synchronized: false,
      cache_warning: `Presença atualizada; não foi possível conferir o cache: ${error?.message || error}` };
  }
}
