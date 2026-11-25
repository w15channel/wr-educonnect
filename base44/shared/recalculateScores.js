import {
  lessonScoreNote,
  taskScoreNote,
  examScoreNote,
  forumScoreNote,
  ofensivaScoreNote,
  therapistScoreNote,
  preserveOrGenerateFeedback,
  LIVE_ATTENDANCE_NOTE,
} from './scoreMessages.ts';
import { academicScoreKey, preferAcademicScore } from './academicScoreScope.js';
import { challengeResponseCourse } from './courseProgress.js';
import { fetchAllEntityRecords, synchronizeScoreCache } from './scoreCache.js';

// ═══════════════════════════════════════════════════════════════════════════════
// SCORING RULES — canonical reference (update here, propagates everywhere)
// ─────────────────────────────────────────────────────────────────────────────
// lesson              watched        + 2.0 pts  (per lesson; study + ranking)
// live_attendance     confirmed      + 0.0 pts  (lives no longer generate points)
// task                submitted      + 5.0 pts  (per assignment; study + ranking)
// quiz / exam         graded         +50.0 pts  (per exam; study + ranking)
// forum post          created        + 0.1 pts  base (includes debates space)
// forum reply         to colleague   + 0.1 pts  base (includes debates space)
//   ranking bonus (post OR reply)   + 0.1 pts  if author is 3rd place
//                                   + 0.2 pts  if author is 2nd place
//                                   + 0.3 pts  if author is 1st place
// therapist_pairing   submitted eval +10.0 pts  (per role per pairing — therapist + patient separately)
// ofensiva            points_earned  variable   (sum of DailyChallengeResponse.points_earned per day)
// ═══════════════════════════════════════════════════════════════════════════════

const COURSES = ['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar'];

const STUDY_POINTS = { lesson: 2, task: 5, quiz: 50, exam: 50 };
const THERAPIST_SESSION_POINTS = 10;
const LIVE_ATTENDANCE_POINTS = 0;

function sameCourse(record, course) {
  return record?.course === course || (course === 'tcc' && !record?.course);
}

const normEmail = (value) => String(value || '').trim().toLowerCase();

function displayName(code) {
  return code?.profile_name || code?.student_name || code?.student_email || '';
}

function scoreKey(studentEmail, category, refId) {
  return `${String(studentEmail || '').trim().toLowerCase()}|${academicScoreKey({ category, ref_id: refId })}`;
}

function roundScore(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric + Number.EPSILON) * 1000) / 1000;
}

export async function recalculateScores(req, createClientFromRequest, { delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {}) {
  let createdScores = 0;
  let updatedScores = 0;
  let correctedSubmissions = 0;
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const isAutomation = ['scheduled', 'entity'].includes(payload?.automation?.type);
    const user = await base44.auth.me().catch(() => null);

    // Auth: native admin, automation, AdminCredential, or AccessCode with admin/management profile
    let isAdmin = isAutomation || user?.role === 'admin';
    if (!isAdmin && payload?.admin_email) {
      const normAdmin = String(payload.admin_email).trim().toLowerCase();
      const credentials = await base44.asServiceRole.entities.AdminCredential.list('-updated_date', 100);
      isAdmin = credentials.some((c) => String(c.email || '').trim().toLowerCase() === normAdmin);
      if (!isAdmin) {
        const codes = await base44.asServiceRole.entities.AccessCode.filter(
          { student_email: normAdmin }, '-created_date', 10
        );
        isAdmin = codes.some((c) =>
          c.is_active !== false &&
          ['admin', 'management'].includes(c.profile_category)
        );
      }
    }
    if (!isAdmin) {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Carrega todas as páginas antes de qualquer escrita: dados incompletos
    // não devem provocar recálculo ou remoção de registros existentes.
    const entities = base44.asServiceRole.entities;
    const all = (name, sort) => fetchAllEntityRecords(entities[name], sort);
    const [accessCodes, lessons, progresses, tasks, submissions, exams, examSubmissions,
      liveSessions, attendances, forumPosts, forumReplies, scoreItems, therapistPairings,
      dailyChallenges, challengeResponses] = await Promise.all([
      all('AccessCode', '-created_date'), all('RecordedLesson', 'order'), all('LessonProgress', '-created_date'),
      all('Task', '-created_date'), all('TaskSubmission', '-created_date'), all('Exam', '-created_date'),
      all('ExamSubmission', '-submitted_at'), all('LiveSession', '-scheduled_at'), all('LiveAttendance', '-created_date'),
      all('ForumPost', '-created_date'), all('ForumReply', '-created_date'), all('ScoreItem', '-created_date'),
      all('TherapistPairing', '-pairing_date'), all('DailyChallenge', '-date'), all('DailyChallengeResponse', '-created_date'),
    ]);

    // ── Build existingScores Map: deduplicate in-memory ───────────────────
    const existingScores = new Map();
    for (const item of scoreItems) {
      if (!item.student_email || !item.category || !item.ref_id) continue;
      const k = scoreKey(item.student_email, item.category, item.ref_id);
      if (preferAcademicScore(item, existingScores.get(k))) existingScores.set(k, item);
    }

    const postById = new Map(forumPosts.map((post) => [post.id, post]));
    const challengeById = new Map(dailyChallenges.map((challenge) => [challenge.id, challenge]));
    const responsesByChallenge = new Map();
    for (const response of challengeResponses) {
      if (!response?.challenge_id || !normEmail(response.student_email)) continue;
      const key = JSON.stringify([normEmail(response.student_email), String(response.challenge_id)]);
      const previous = responsesByChallenge.get(key);
      if (!previous || roundScore(response.points_earned) > roundScore(previous.points_earned)) {
        responsesByChallenge.set(key, response);
      }
    }
    const bestChallengeResponses = [...responsesByChallenge.values()];

    // Uma entrega pode ter versões duplicadas; uma atividade é enfileirada
    // somente uma vez, sem apagar os registros antigos.
    const scoreCreates = new Map();
    const scoreUpdates = new Map();

    const queueScore = ({ studentEmail, category, refId, refTitle, score, maxScore, notes, moduleNumber, scoreCourse }) => {
      if (!studentEmail || !refId) return;
      const key = scoreKey(studentEmail, category, refId);
      const existing = existingScores.get(key);
      const p = {
        student_email: studentEmail,
        category,
        ref_id: refId,
        ref_title: refTitle,
        score: existing?.reviewed_by && existing.verified ? roundScore(existing.score ?? score) : roundScore(score),
        max_score: existing?.reviewed_by && existing.verified ? roundScore(existing.max_score ?? maxScore) : roundScore(maxScore),
        verified: true,
        notes: existing?.notes || notes || '',
        ...(scoreCourse ? { course: scoreCourse } : {}),
        ...(Number(moduleNumber) ? { module_number: Number(moduleNumber) } : {}),
      };
      if (existing) {
        const changed =
          roundScore(existing.score) !== p.score ||
          roundScore(existing.max_score) !== p.max_score ||
          existing.category !== p.category || existing.ref_id !== p.ref_id ||
          existing.verified !== true || existing.notes !== p.notes ||
          (scoreCourse && existing.course !== scoreCourse) ||
          (Number(moduleNumber) && Number(existing.module_number) !== Number(moduleNumber));
        if (changed) scoreUpdates.set(key, { id: existing.id, data: p, key });
      } else if (!scoreCreates.has(key)) {
        scoreCreates.set(key, { data: p, key });
      }
    };

    const flushScoreBatches = async () => {
      const creates = [...scoreCreates.values()];
      const updates = [...scoreUpdates.values()];
      const applyBatch = async (batch, action) => {
        // Espera todos os resultados da onda antes de informar uma falha;
        // outras operações podem ter sido gravadas mesmo se uma rejeitou.
        const results = await Promise.allSettled(batch.map(async ({ id, data, key }) => ({
          key, data: action === 'create'
            ? await entities.ScoreItem.create(data)
            : await entities.ScoreItem.update(id, data),
        })));
        results.forEach((result) => {
          if (result.status !== 'fulfilled') return;
          existingScores.set(result.value.key, result.value.data);
          if (action === 'create') createdScores++;
          else updatedScores++;
        });
        const failure = results.find((result) => result.status === 'rejected');
        if (failure) throw new Error(`Falha ao salvar pontuação: ${failure.reason?.message || failure.reason}`);
      };
      for (let i = 0; i < creates.length; i += 50) {
        await applyBatch(creates.slice(i, i + 50), 'create');
        if (i + 50 < creates.length) await delay(300);
      }
      scoreCreates.clear();
      for (let i = 0; i < updates.length; i += 50) {
        await applyBatch(updates.slice(i, i + 50), 'update');
        if (i + 50 < updates.length) await delay(300);
      }
      scoreUpdates.clear();
    };

    // ── Per-course processing ─────────────────────────────────────────────
    for (const course of COURSES) {
      const courseCodes = accessCodes
        .filter((code) => code.student_email && code.is_active !== false && sameCourse(code, course))
        .sort((a, b) => displayName(a).localeCompare(displayName(b), 'pt-BR'));
      const courseEmails = new Set(courseCodes.map((code) => normEmail(code.student_email)));

      // Os módulos não têm janela temporal: todo registro válido do curso conta.
      const afterCutoff = () => true;

      const courseLessons = lessons.filter((lesson) => sameCourse(lesson, course));
      const courseTasks = tasks.filter((task) => sameCourse(task, course));
      const courseExams = exams.filter((exam) => sameCourse(exam, course));
      const courseLives = liveSessions.filter((live) => live.is_general === true || sameCourse(live, course));
      const coursePosts = forumPosts.filter((post) => sameCourse(post, course));

      const lessonMap = new Map(courseLessons.map((lesson) => [lesson.id, lesson]));
      const taskMap = new Map(courseTasks.map((task) => [task.id, task]));
      const examMap = new Map(courseExams.map((exam) => [exam.id, exam]));
      // O curso da prova pai prevalece sobre carimbos antigos de entrega.
      const courseExamSubs = examSubmissions.filter((submission) => examMap.has(submission.exam_id) && submission.status === 'graded');
      const liveMap = new Map(courseLives.map((live) => [live.id, live]));
      const coursePostIds = new Set(coursePosts.map((post) => post.id));

      // ── Base totals for monitor pre-ranking ─────────────────────────────
      const baseTotals = new Map(courseCodes.map((code) => [normEmail(code.student_email), 0]));
      const addBase = (email, pts) => {
        const key = normEmail(email);
        baseTotals.set(key, roundScore((baseTotals.get(key) || 0) + roundScore(pts)));
      };

      progresses.forEach((p) => {
        if (p.watched && courseEmails.has(normEmail(p.student_email)) && lessonMap.has(p.lesson_id) && afterCutoff(p)) addBase(p.student_email, STUDY_POINTS.lesson);
      });
      attendances.forEach((a) => {
        if (courseEmails.has(normEmail(a.student_email)) && liveMap.has(a.session_id) && afterCutoff(a)) addBase(a.student_email, LIVE_ATTENDANCE_POINTS);
      });
      submissions.forEach((s) => {
        if (courseEmails.has(normEmail(s.student_email)) && taskMap.has(s.task_id) && afterCutoff(s)) {
          const task = taskMap.get(s.task_id);
          addBase(s.student_email, task?.type === 'quiz' ? STUDY_POINTS.exam : STUDY_POINTS.task);
        }
      });
      coursePosts.forEach((p) => {
        if (courseEmails.has(normEmail(p.author_email)) && afterCutoff(p)) addBase(p.author_email, 0.1);
      });
      forumReplies.forEach((r) => {
        const parent = postById.get(r.post_id);
        if (parent && coursePostIds.has(parent.id) && courseEmails.has(normEmail(r.author_email)) && normEmail(parent.author_email) !== normEmail(r.author_email) && afterCutoff(r)) {
          addBase(r.author_email, 0.1);
        }
      });
      therapistPairings.forEach((p) => {
        if (courseEmails.has(normEmail(p.therapist_email)) && p.therapist_submitted && afterCutoff(p)) addBase(p.therapist_email, 10);
        if (courseEmails.has(normEmail(p.patient_email))   && p.patient_submitted   && afterCutoff(p)) addBase(p.patient_email,   10);
      });
      bestChallengeResponses.forEach((r) => {
        if (courseEmails.has(normEmail(r.student_email)) && challengeResponseCourse(r, challengeById) === course && afterCutoff(r)) {
          addBase(r.student_email, roundScore(r.points_earned || 0));
        }
      });

      // A definição de monitores é explícita na interface e preserva os lotes anteriores.
      // Itens antigos ou órfãos também são preservados para revisão, nunca apagados aqui.

      // ── Forum ranking bonus — based on baseTotals ranking position ─────
      // Rank all course students by baseTotals (descending); ties broken by name.
      const rankingForForum = [...baseTotals.entries()]
        .sort((a, b) => b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0], 'pt-BR'));
      // Map email → 1-based rank position
      const rankPositionMap = new Map(rankingForForum.map(([email], idx) => [email, idx + 1]));

      // Returns base forum pts (0.1) + bonus for top-3 ranked authors
      function forumScore(authorEmail) {
        const base = 0.1;
        const pos = rankPositionMap.get(normEmail(authorEmail)) ?? Number.MAX_SAFE_INTEGER;
        const bonus = pos === 1 ? 0.3 : pos === 2 ? 0.2 : pos === 3 ? 0.1 : 0;
        return roundScore(base + bonus);
      }

      // ── Queue all ScoreItems for this course ────────────────────────────
      // Lessons
      for (const p of progresses) {
        const lesson = lessonMap.get(p.lesson_id);
        if (!p.watched || !courseEmails.has(normEmail(p.student_email)) || !lesson) continue;
        queueScore({ scoreCourse: course, studentEmail: p.student_email, category: 'lesson', refId: lesson.id, refTitle: lesson.title, score: STUDY_POINTS.lesson, maxScore: STUDY_POINTS.lesson, notes: lessonScoreNote(lesson.id) });
      }

      // Live attendance
      for (const a of attendances) {
        const live = liveMap.get(a.session_id);
        if (!courseEmails.has(normEmail(a.student_email)) || !live) continue;
        queueScore({ scoreCourse: live.is_general ? null : course, studentEmail: a.student_email, category: 'live_attendance', refId: live.id, refTitle: live.title || a.session_title || 'Presença em live', score: LIVE_ATTENDANCE_POINTS, maxScore: LIVE_ATTENDANCE_POINTS, notes: LIVE_ATTENDANCE_NOTE });
      }

      // Task/quiz submissions
      for (const s of submissions) {
        const task = taskMap.get(s.task_id);
        if (!courseEmails.has(normEmail(s.student_email)) || !task) continue;
        const baseScore = task.type === 'quiz' ? STUDY_POINTS.quiz : STUDY_POINTS.task;
        const score = baseScore;
        const category = task.type === 'quiz' ? 'quiz' : 'task';
        const existingScore = existingScores.get(scoreKey(s.student_email, category, task.id));
        // Never replace a professor's evaluation with the automatic message.
        // Existing feedback is also used to repair a missing/stale ScoreItem.
        const feedback = preserveOrGenerateFeedback(
          s.feedback,
          existingScore?.notes,
          taskScoreNote(task.id, roundScore(baseScore), task.type === 'quiz')
        );
        queueScore({ scoreCourse: course, studentEmail: s.student_email, category, refId: task.id, refTitle: task.title, score, maxScore: score, notes: feedback });
        const hasExistingGrade = s.grade !== null && s.grade !== undefined
          && s.grade !== '' && Number.isFinite(Number(s.grade));
        if (!hasExistingGrade || s.feedback !== feedback) {
          await entities.TaskSubmission.update(s.id, { grade: hasExistingGrade ? s.grade : roundScore(score), feedback, status: 'graded' });
          correctedSubmissions++;
        }
      }

      // A nota da prova (percentual) não é a pontuação de participação.
      // O crédito automático é de 50 pontos, como em saveExamGrade; uma
      // pontuação revisada manualmente continua sendo preservada por queueScore.
      for (const sub of courseExamSubs) {
        const exam = examMap.get(sub.exam_id);
        if (!courseEmails.has(normEmail(sub.student_email)) || !exam || sub.status !== 'graded') continue;
        const points = STUDY_POINTS.exam;
        const refId = `exam:${sub.exam_id}`;
        queueScore({
          studentEmail: sub.student_email,
          scoreCourse: course,
          category: 'exam',
          refId,
          refTitle: exam.title,
          score: points,
          maxScore: STUDY_POINTS.exam,
          notes: sub.feedback || examScoreNote(refId, points)
        });
      }

      // Forum posts
      for (const post of coursePosts) {
        if (!courseEmails.has(normEmail(post.author_email))) continue;
        const space = post.space === 'debates' ? 'Sala de Debates' : 'Fórum';
        const pts = forumScore(post.author_email);
        const pos = rankPositionMap.get(normEmail(post.author_email)) ?? 0;
        const bonusNote = pos <= 3 ? ` (bônus de classificação: ${pos}º lugar)` : '';
        queueScore({ scoreCourse: course, studentEmail: post.author_email, category: 'forum', refId: post.id, refTitle: `Publicação — ${space}`, score: pts, maxScore: 0.4, notes: `${forumScoreNote(post.id, pts, space, false)}${bonusNote}` });
      }

      // Forum replies
      for (const reply of forumReplies) {
        const parent = postById.get(reply.post_id);
        if (!parent || !coursePostIds.has(parent.id) || !courseEmails.has(normEmail(reply.author_email)) || normEmail(parent.author_email) === normEmail(reply.author_email)) continue;
        const space = reply.space === 'debates' ? 'Sala de Debates' : 'Fórum';
        const pts = forumScore(reply.author_email);
        const pos = rankPositionMap.get(normEmail(reply.author_email)) ?? 0;
        const bonusNote = pos <= 3 ? ` (bônus de classificação: ${pos}º lugar)` : '';
        queueScore({ scoreCourse: course, studentEmail: reply.author_email, category: 'forum', refId: reply.id, refTitle: `Resposta a colega — ${space}`, score: pts, maxScore: 0.4, notes: `${forumScoreNote(reply.id, pts, space, true)}${bonusNote}` });
      }

      // Therapist pairings
      for (const pairing of therapistPairings) {
        const pairingInCourse = courseEmails.has(normEmail(pairing.therapist_email)) || courseEmails.has(normEmail(pairing.patient_email));
        if (!pairingInCourse) continue;

        if (courseEmails.has(normEmail(pairing.therapist_email)) && pairing.therapist_submitted) {
          const refId = `therapist_pairing:${pairing.id}:therapist`;
          const dateStr = pairing.pairing_date || 'data não informada';
          queueScore({ studentEmail: pairing.therapist_email, category: 'task', refId, refTitle: `Relato Terapeuta da Semana (${dateStr})`, score: THERAPIST_SESSION_POINTS, maxScore: THERAPIST_SESSION_POINTS, notes: therapistScoreNote(refId, 'terapeuta'), moduleNumber: pairing.module_number });
        }

        if (courseEmails.has(normEmail(pairing.patient_email)) && pairing.patient_submitted) {
          const refId = `therapist_pairing:${pairing.id}:patient`;
          const dateStr = pairing.pairing_date || 'data não informada';
          queueScore({ studentEmail: pairing.patient_email, category: 'task', refId, refTitle: `Relato Terapeuta da Semana — Paciente (${dateStr})`, score: THERAPIST_SESSION_POINTS, maxScore: THERAPIST_SESSION_POINTS, notes: therapistScoreNote(refId, 'paciente'), moduleNumber: pairing.module_number });
        }
      }

      // Ofensivas Diárias
      const courseResponses = bestChallengeResponses.filter((r) => courseEmails.has(normEmail(r.student_email)) && challengeResponseCourse(r, challengeById) === course);
      for (const r of courseResponses) {
        const pts = roundScore(r.points_earned || 0);
        if (pts <= 0) continue;
        const refId = `ofensiva:${r.challenge_id}:${r.student_email}`;
        queueScore({ scoreCourse: course, studentEmail: r.student_email, category: 'ofensiva', refId, refTitle: `Ofensiva Diária (${r.date || 'data'})`, score: pts, maxScore: 1.0, notes: ofensivaScoreNote(refId, pts, r.questions_answered || 0) });
      }

      // ── Flush batched ScoreItem operations ──────────────────────────────
      await flushScoreBatches();

      // Delay between courses to avoid rate limiting
      if (course !== COURSES[COURSES.length - 1]) {
        await delay(500);
      }
    }

    // O recálculo nunca publica totais gerais ou altera o ranking manual.
    // O cache de estudos considera também apostilas e outras fontes, e deixa
    // pontuações ambíguas intactas para revisão.
    let cache;
    try {
      cache = await synchronizeScoreCache(entities, { studyOnly: true });
    } catch (error) {
      return Response.json({ success: false, createdScores, updatedScores, correctedSubmissions,
        error: `As pontuações podem ter sido salvas, mas o cache de estudos não foi atualizado: ${error.message}` }, { status: 500 });
    }
    if (cache.failures.length) {
      return Response.json({ success: false, createdScores, updatedScores, correctedSubmissions,
        scoreCachesUpdated: cache.updated, cacheFailures: cache.failures, cacheWarnings: cache.warnings,
        error: 'Alguns caches de estudos falharam; outras alterações podem ter sido aplicadas.' }, { status: 500 });
    }

    return Response.json({
      success: true,
      rules: {
        lesson_watched:               { pts: 2,     note: 'por aula assistida (pontuação de estudos)' },
        live_attendance:              { pts: 0,     note: 'lives não geram pontuação' },
        task_submission:              { pts: 5,     note: 'por trabalho entregue (pontuação de estudos)' },
        quiz_or_exam_graded:          { pts: 50,    note: 'por prova entregue/corrigida (pontuação de estudos)' },
        forum_post:                   { pts: '0.1–0.4', note: 'base 0.1 + bônus: +0.1 (3º), +0.2 (2º), +0.3 (1º lugar no ranking)' },
        forum_reply_to_colleague:     { pts: '0.1–0.4', note: 'base 0.1 + mesmo bônus de classificação' },
        therapist_week_submitted:     { pts: 10,    note: 'por relato enviado (como terapeuta OU paciente)' },
        ofensiva_diaria:              { pts: '0–1', note: 'soma dos points_earned do DailyChallengeResponse do dia' },
        monitor_selection:            { note: 'Monitores são definidos explicitamente na tela de monitoria; o histórico é preservado.' },
      },
      createdScores,
      updatedScores,
      correctedSubmissions,
      monitorsDefined: 0,
      profilesUpdated: cache.updatedByEntity.StudentProfile || 0,
      scoreCachesUpdated: cache.updated,
      cacheWarnings: cache.warnings,
    });
  } catch (error) {
    return Response.json({ success: false, createdScores, updatedScores, correctedSubmissions,
      error: `Recálculo interrompido; confira possíveis alterações parciais antes de tentar novamente: ${error.message}` }, { status: 500 });
  }
}
