import { ofensivaScoreNote } from './scoreMessages.ts';
import { refreshScopedScoreCache } from './scoreCache.js';

const round = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round((number + Number.EPSILON) * 1000) / 1000 : 0;
};

/** Credita apenas quando o desafio pai existe; nunca escolhe o curso da resposta. */
export async function syncChallengeScore(entities, response, refreshCache = refreshScopedScoreCache) {
  const studentEmail = String(response?.student_email || '').trim();
  const challengeId = String(response?.challenge_id || '').trim();
  const points = round(response?.points_earned);
  if (!studentEmail || !challengeId || points <= 0) {
    return { success: true, skipped: true, reason: 'no points to credit' };
  }
  const challenges = await entities.DailyChallenge.filter({ id: challengeId }, '-date', 1);
  const challenge = challenges.find((item) => String(item.id) === challengeId);
  if (!challenge) return { success: true, skipped: true, reason: 'challenge origin not found' };

  const course = challenge.course || 'tcc';
  const refId = `ofensiva:${challengeId}:${studentEmail}`;
  const existingItems = await entities.ScoreItem.filter({ student_email: studentEmail, ref_id: refId }, '-created_date', 50);
  const existing = existingItems.find((item) => item.category === 'ofensiva') || existingItems[0];
  const score = {
    student_email: studentEmail,
    category: 'ofensiva',
    ref_id: refId,
    ref_title: `Ofensiva Diária (${response?.date || 'data'})`,
    course,
    module_number: Number(challenge.module_number) || 1,
    score: points,
    max_score: 1,
    verified: true,
    // Não apaga observações já registradas pelo professor.
    notes: existing?.notes || ofensivaScoreNote(refId, points, response?.questions_answered || 0),
  };
  let scoreAction = 'unchanged';
  if (!existing) {
    await entities.ScoreItem.create(score);
    scoreAction = 'created';
  } else if (Object.entries(score).some(([key, value]) => existing[key] !== value)) {
    await entities.ScoreItem.update(existing.id, score);
    scoreAction = 'updated';
  }
  const cache = await refreshCache(entities, studentEmail, course);
  return {
    success: true, student_email: studentEmail, course, pts_credited: points,
    ref_id: refId, score_action: scoreAction, ...cache,
    ...(existingItems.length > 1 ? { duplicate_warning: 'Há pontuações duplicadas preservadas para revisão.' } : {}),
  };
}
