/**
 * syncOfensivaScore
 * 
 * Triggered automatically when a DailyChallengeResponse is created or updated.
 * Credits the student's ScoreItem for the ofensiva and updates their pontuacao_total
 * in AccessCode and StudentProfile — so points appear immediately without waiting
 * for manual recalculateScores run.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { ofensivaScoreNote } from '../../shared/scoreMessages.ts';
import { completedOffensivePoints } from '../../shared/offensiveScore.ts';

const MAX_RANKING_POINTS = 100;

function roundScore(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric + Number.EPSILON) * 1000) / 1000;
}

function capRankingScore(value) {
  return Math.min(roundScore(value), MAX_RANKING_POINTS);
}

function sameCourse(record, course) {
  return record?.course === course || (course === 'tcc' && !record?.course);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const isAutomation = ['scheduled', 'entity'].includes(body?.automation?.type);
    const user = await base44.auth.me().catch(() => null);
    if (!isAutomation && user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get the changed DailyChallengeResponse record
    let response = body?.data || null;
    const entityId = body?.event?.entity_id;

    if (!response && entityId) {
      response = await base44.asServiceRole.entities.DailyChallengeResponse.get(entityId).catch(() => null);
    }

    if (!response) {
      return Response.json({ success: true, skipped: true, reason: 'no response data' });
    }

    const { student_email, challenge_id, date, course, questions_answered } = response;
    const pts = completedOffensivePoints(response);

    if (!student_email || !challenge_id || pts <= 0) {
      return Response.json({ success: true, skipped: true, reason: 'no completed offensive points to credit' });
    }

    const challenge = await base44.asServiceRole.entities.DailyChallenge.get(challenge_id).catch(() => null);
    const refId = `ofensiva:${challenge_id}:${student_email}`;

    // Busca pelo ref_id independente da categoria: itens legados foram salvos
    // com category 'forum' e precisam ser migrados para 'ofensiva'.
    const existingItems = await base44.asServiceRole.entities.ScoreItem.filter(
      { student_email, ref_id: refId },
      '-created_date',
      5
    );

    const scorePayload = {
      student_email,
      category: 'ofensiva',
      ref_id: refId,
      ref_title: `Ofensiva Diária (${date || 'data'})`,
      module_number: Number(challenge?.module_number) || 1,
      score: pts,
      max_score: 1.0,
      verified: true,
      notes: ofensivaScoreNote(refId, pts, questions_answered || 0),
    };

    if (existingItems.length > 0) {
      const existing = existingItems[0];
      if (roundScore(existing.score) !== pts || existing.category !== 'ofensiva') {
        await base44.asServiceRole.entities.ScoreItem.update(existing.id, scorePayload);
      }
    } else {
      await base44.asServiceRole.entities.ScoreItem.create(scorePayload);
    }

    // Now recalculate the student's total by summing all their verified ScoreItems
    const allStudentScores = await base44.asServiceRole.entities.ScoreItem.filter(
      { student_email },
      '-created_date',
      5000
    );

    // Deduplicate by (category|ref_id) keeping highest verified score
    const seen = new Map();
    for (const s of allStudentScores) {
      if (!s.category || !s.ref_id || !s.verified) continue;
      const key = `${s.category}|${s.ref_id}`;
      const prev = seen.get(key);
      if (!prev || (Number(s.score) || 0) > (Number(prev.score) || 0)) seen.set(key, s);
    }
    const total = capRankingScore([...seen.values()].reduce((sum, s) => roundScore(sum + roundScore(s.score)), 0));

    // Update AccessCode
    const codes = await base44.asServiceRole.entities.AccessCode.filter({ student_email }, '-created_date', 5);
    for (const code of codes) {
      if (roundScore(code.pontuacao_total) !== total) {
        await base44.asServiceRole.entities.AccessCode.update(code.id, { pontuacao_total: total });
      }
    }

    // Update StudentProfile
    const profiles = await base44.asServiceRole.entities.StudentProfile.filter(
      { student_email },
      '-updated_date',
      5
    );
    const courseName = course || 'tcc';
    const matchingProfile = profiles.find(p => sameCourse(p, courseName));
    const profilePayload = {
      student_email,
      points: total,
      pontuacao_total: total,
      dashboard_course: courseName,
    };
    if (matchingProfile) {
      await base44.asServiceRole.entities.StudentProfile.update(matchingProfile.id, profilePayload);
    } else {
      await base44.asServiceRole.entities.StudentProfile.create(profilePayload);
    }

    return Response.json({
      success: true,
      student_email,
      pts_credited: pts,
      new_total: total,
      ref_id: refId,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});