/**
 * buildStudentAcademicData
 * ─────────────────────────
 * Computes a student's academic summary DIRECTLY from raw delivery records
 * (LessonProgress, TaskSubmission, ExamSubmission, ForumPost/Reply,
 * TherapistPairing, Mentorship, DailyChallengeResponse).
 *
 * ScoreItems are used only as ENRICHMENT (custom score/notes set by the
 * teacher) — never as a gatekeeper. This removes the dependency on
 * background automations to populate the academic record.
 *
 * Used by HistoricoAcademico, CertificateGenerator, and AcademicItemSelector.
 *
 * @param {object} params
 * @param {string}   params.studentEmail
 * @param {Array}    params.scoreItems           - all ScoreItems (filtered internally)
 * @param {Array}    params.lessons              - RecordedLesson list for the course
 * @param {Array}    params.tasks                - Task list for the course
 * @param {Array}    [params.exams]              - Exam list for the course
 * @param {Array}    [params.examSubs]           - ExamSubmission list for the student
 * @param {Array}    [params.pairings]           - TherapistPairing list (all)
 * @param {Array}    [params.challengeResponses] - DailyChallengeResponse list (all)
 * @param {Array}    [params.lessonProgress]     - LessonProgress list (all)
 * @param {Array}    [params.taskSubmissions]    - TaskSubmission list (all)
 * @param {Array}    [params.forumPosts]         - ForumPost list (all)
 * @param {Array}    [params.forumReplies]       - ForumReply list (all)
 * @param {Array}    [params.mentorships]        - Mentorship list (all)
 * @returns {object} { rows, totalMinutes, totalHours, totalScore, totalMaxScore, approvalRate, averageGrade, classes }
 */

import { ACTIVITY_MINUTES, parseDurationToMinutes } from '@/lib/durationUtils';
import { resolveActivityModule, parseModuleNumber } from '@/lib/academicModules';
import { resolveItemModule } from '@/lib/moduleAttribution';
import { isExamPassed } from '@/lib/autoCorrectionResponses';
import { workbookProgressCourse } from '@/lib/participationUtils';
import { challengeResponseCourse } from '../../base44/shared/courseProgress.js';
import { academicScoreKey, deduplicateAcademicScores, partitionAcademicScores } from '@/lib/academicScoreScope';

// A carga horária é contada em MINUTOS e exibida como tempo (HH:MM:SS).
export const MINUTES_MAP = ACTIVITY_MINUTES;

// Compatibilidade: mapa antigo em horas decimais.
export const HOURS_MAP = Object.fromEntries(
  Object.entries(ACTIVITY_MINUTES).map(([k, v]) => [k, v / 60])
);

const toHours = (minutes) => Math.round(((Number(minutes) || 0) / 60) * 1000) / 1000;

export const STUDY_SCORE_RULES = {
  lesson: 2,
  task: 5,
  quiz: 50,
  exam: 50,
  therapist: 10,
  mentorship: 10,
  forum: 0.1,
};

function roundScore(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}

const normEmail = (v = '') => String(v || '').trim().toLowerCase();

// Chaves do histórico usam um prefixo próprio para a apostila; as demais
// acompanham as categorias do ScoreItem, inclusive suas versões legadas.
export function academicRowScoreKey(row) {
  const key = String(row?.key || '');
  if (key.startsWith('apostila_')) return academicScoreKey({ category: 'lesson', ref_id: key.slice('apostila_'.length) });
  const separator = key.indexOf('_');
  return separator < 0 ? '' : academicScoreKey({ category: key.slice(0, separator), ref_id: key.slice(separator + 1) });
}

export function buildStudentAcademicData({
  studentEmail,
  course = null,
  scoreItems = [],
  lessons = [],
  podcasts = [],
  liveSessions = [],
  tasks = [],
  exams = [],
  examSubs = [],
  pairings = [],
  challengeResponses = [],
  lessonProgress = [],
  taskSubmissions = [],
  forumPosts = [],
  forumReplies = [],
  mentorships = [],
  challenges = [],
  moduleClosures = [],
}) {
  const challengeById = new Map(challenges.map((c) => [c.id, c]));
  const email = normEmail(studentEmail);

  // ScoreItems legados não têm curso: usar a origem antes de enriquecer o
  // histórico, evitando atribuir uma nota desconhecida a outra matrícula.
  const { scoped: courseScores } = partitionAcademicScores({
    course, scoreItems, lessons, podcasts, liveSessions, tasks, exams, pairings, forumPosts, forumReplies, mentorships, challenges,
  });
  const studentScores = deduplicateAcademicScores(courseScores.filter((s) => normEmail(s.student_email) === email));
  const scoreByKey = new Map(studentScores.map((item) => [academicScoreKey(item), item]));
  const findScore = (category, refId) => scoreByKey.get(academicScoreKey({ category, ref_id: refId })) || null;

  const rows = [];

  // ── Aulas gravadas — "assistida" vem direto do LessonProgress ──
  // CORREÇÃO: ScoreItems não verificados (criados em massa pela sincronização
  // de alunos) NÃO devem contar como atividade concluída. Apenas registros
  // reais de entrega (watched) ou ScoreItems verificados pelo professor.
  const watchedLessonIds = new Set(
    lessonProgress.filter((p) => p.watched && normEmail(p.student_email) === email).map((p) => p.lesson_id)
  );
  lessons.filter((lesson) => !course || (lesson.course || 'tcc') === course).forEach((l) => {
    const si = findScore('lesson', l.id);
    const done = watchedLessonIds.has(l.id) || si?.verified === true;
    // A carga da aula é a duração do vídeo cadastrado pelo professor.
    const lessonMinutes = parseDurationToMinutes(l.duration);
    rows.push({
      key: `lesson_${l.id}`,
      category: 'Aula Gravada',
      title: l.title,
      score: done ? roundScore(si?.score ?? STUDY_SCORE_RULES.lesson) : null,
      max: STUDY_SCORE_RULES.lesson,
      minutes: lessonMinutes,
      hours: toHours(lessonMinutes),
      status: done ? 'Avaliado' : 'Pendente',
      notes: si?.notes || '',
      module: Number(l.module_number) || null,
    });
  });

  // ── Capítulos da apostila marcados como lidos — 30 minutos por capítulo ──
  // Cada capítulo da apostila marcado como "lido" pelo aluno conta como
  // atividade concluída com 30 minutos de carga horária.
  const apostilaProgress = lessonProgress.filter((p) => {
    const id = String(p.lesson_id || '');
    if (!p.watched || normEmail(p.student_email) !== email || !id.startsWith('apostila:')) return false;
    // Chamadores antigos sem curso continuam usando apenas a apostila de TC.
    return workbookProgressCourse(id) === (course || 'tcc');
  });
  const seenApostilaIds = new Set();
  apostilaProgress.forEach((p) => {
    const lessonId = p.lesson_id;
    if (seenApostilaIds.has(lessonId)) return;
    seenApostilaIds.add(lessonId);
    const moduleMatch = String(lessonId).match(/mod(\d+)/);
    const moduleNum = moduleMatch ? Number(moduleMatch[1]) : null;
    const chapterLabel = String(lessonId).split(':').slice(2).join(':').replace(/_/g, ' ');
    const si = findScore('lesson', lessonId);
    rows.push({
      key: `apostila_${lessonId}`,
      category: 'Aula Gravada',
      title: `Apostila — Módulo ${moduleNum || '?'} — Capítulo ${chapterLabel}`,
      score: roundScore(si?.score ?? STUDY_SCORE_RULES.lesson),
      max: STUDY_SCORE_RULES.lesson,
      minutes: ACTIVITY_MINUTES.apostila,
      hours: toHours(ACTIVITY_MINUTES.apostila),
      status: 'Avaliado',
      notes: si?.notes || 'Capítulo da apostila marcado como lido',
      module: moduleNum,
      date: p.updated_date || p.created_date,
    });
  });

  // Lives não entram na pontuação de estudos/histórico/certificado.

  // ── Tarefas / Provas (Task entity) — "entregue" vem do TaskSubmission ──
  // CORREÇÃO: mesmo princípio das aulas — apenas entregas reais ou ScoreItems
  // verificados pelo professor contam como concluído.
  const submittedTaskIds = new Set(
    taskSubmissions.filter((s) => normEmail(s.student_email) === email).map((s) => s.task_id)
  );
  tasks.filter((task) => !course || (task.course || 'tcc') === course).forEach((t) => {
    const cat = t.type === 'quiz' ? 'quiz' : 'task';
    const si = findScore(cat, t.id);
    const done = submittedTaskIds.has(t.id) || si?.verified === true;
    const maxPts = t.type === 'quiz' ? STUDY_SCORE_RULES.quiz : STUDY_SCORE_RULES.task;
    rows.push({
      key: `${cat}_${t.id}`,
      category: t.type === 'quiz' ? 'Prova' : 'Tarefa',
      title: t.title,
      score: done ? roundScore(si?.score ?? maxPts) : null,
      max: maxPts,
      minutes: t.type === 'quiz' ? ACTIVITY_MINUTES.quiz : ACTIVITY_MINUTES.task,
      hours: toHours(t.type === 'quiz' ? ACTIVITY_MINUTES.quiz : ACTIVITY_MINUTES.task),
      status: done ? 'Avaliado' : 'Pendente',
      notes: si?.notes || '',
      module: Number(t.module_number) || null,
    });
  });

  // ── Provas aprovadas (>= 50% de acerto) ──
  const seenExams = new Set();
  examSubs.forEach((sub) => {
    if (!isExamPassed(sub) || normEmail(sub.student_email) !== email) return;
    const exam = exams.find((e) => e.id === sub.exam_id && (!course || (e.course || 'tcc') === course));
    if (!exam || seenExams.has(exam.id)) return;
    seenExams.add(exam.id);
    rows.push({
      key: `exam_${exam.id}`,
      category: 'Prova',
      title: exam.title,
      score: 1,
      max: 1,
      minutes: ACTIVITY_MINUTES.exam,
      hours: toHours(ACTIVITY_MINUTES.exam),
      status: 'Avaliado',
      notes: sub.feedback || '',
      module: Number(String(exam.module_ref || '').match(/\d+/)?.[0]) || null,
    });
  });

  // ── Atividades complementares ─────────────────────────────────────────────

  // Fórum e Sala de Debates — publicações do aluno
  const coursePosts = forumPosts.filter((post) => !course || (post.course || 'tcc') === course);
  coursePosts
    .filter((p) => normEmail(p.author_email) === email)
    .forEach((p) => {
      const si = findScore('forum', p.id);
      const space = p.space === 'debates' ? 'Sala de Debates' : 'Fórum';
      rows.push({
        key: `forum_${p.id}`,
        category: 'Fórum',
        title: `Publicação — ${space}`,
        score: roundScore(si?.score ?? STUDY_SCORE_RULES.forum),
        max: 0.4,
        minutes: ACTIVITY_MINUTES.forum,
        hours: toHours(ACTIVITY_MINUTES.forum),
        status: 'Avaliado',
        notes: si?.notes || '',
        module: null,
        date: p.created_date,
      });
    });

  // Respostas a colegas no fórum/debates
  const postById = new Map(coursePosts.map((p) => [p.id, p]));
  forumReplies
    .filter((r) => normEmail(r.author_email) === email)
    .forEach((r) => {
      const parent = postById.get(r.post_id);
      if (!parent || normEmail(parent.author_email) === email) return;
      const si = findScore('forum', r.id);
      const space = r.space === 'debates' ? 'Sala de Debates' : 'Fórum';
      rows.push({
        key: `forum_${r.id}`,
        category: 'Fórum',
        title: `Resposta a colega — ${space}`,
        score: roundScore(si?.score ?? STUDY_SCORE_RULES.forum),
        max: 0.4,
        minutes: ACTIVITY_MINUTES.forum,
        hours: toHours(ACTIVITY_MINUTES.forum),
        status: 'Avaliado',
        notes: si?.notes || '',
        module: null,
        date: r.created_date,
      });
    });

  // Terapeuta da Semana — relatos enviados (como terapeuta e como paciente)
  pairings.forEach((p) => {
    const roles = [
      { role: 'therapist', ok: normEmail(p.therapist_email) === email && p.therapist_submitted, label: 'Relato Terapeuta da Semana' },
      { role: 'patient', ok: normEmail(p.patient_email) === email && p.patient_submitted, label: 'Relato Terapeuta da Semana — Paciente' },
    ];
    roles.forEach(({ role, ok, label }) => {
      if (!ok) return;
      const refId = `therapist_pairing:${p.id}:${role}`;
      const si = findScore('task', refId) || findScore('therapist', refId);
      rows.push({
        key: `task_${refId}`,
        category: 'Terapeuta da Semana',
        title: `${label} (${p.pairing_date || 'data não informada'})`,
        score: roundScore(si?.score ?? STUDY_SCORE_RULES.therapist),
        max: STUDY_SCORE_RULES.therapist,
        minutes: ACTIVITY_MINUTES.therapist,
        hours: toHours(ACTIVITY_MINUTES.therapist),
        status: 'Avaliado',
        notes: si?.notes || '',
        module: Number(p.module_number) || null,
        date: p.pairing_date || p.created_date,
      });
    });
  });

  // Mentorias — participações registradas pelo admin
  mentorships
    .filter((m) => m.status !== 'cancelada' && (!course || m.is_general === true || (m.course || 'tcc') === course)
      && (m.participant_emails || []).map(normEmail).includes(email))
    .forEach((m) => {
      const si = findScore('mentorship', m.id);
      rows.push({
        key: `mentorship_${m.id}`,
        category: 'Mentoria',
        title: `Mentoria: ${m.theme || 'Encontro'} (${m.date || 'data não informada'})`,
        score: roundScore(si?.score ?? STUDY_SCORE_RULES.mentorship),
        max: STUDY_SCORE_RULES.mentorship,
        minutes: Number(m.duration_minutes) || ACTIVITY_MINUTES.mentorship,
        hours: toHours(Number(m.duration_minutes) || ACTIVITY_MINUTES.mentorship),
        status: 'Avaliado',
        notes: si?.notes || '',
        module: Number(m.module_number) || null,
        date: m.date || m.created_date,
      });
    });

  // Ofensivas Diárias — apenas uma participação por desafio, preservando a
  // melhor resposta quando coexistem registros duplicados.
  const responseByChallenge = new Map();
  challengeResponses
    .filter((r) => normEmail(r.student_email) === email
      && (!course || challengeResponseCourse(r, challengeById) === course)
      && ((Number(r.questions_answered) || (r.answers || []).length) > 0))
    .forEach((response) => {
      const key = response.challenge_id || response.id || response.date;
      if (!key) return;
      const previous = responseByChallenge.get(key);
      if (!previous || (Number(response.points_earned) || 0) > (Number(previous.points_earned) || 0)) responseByChallenge.set(key, response);
    });
  [...responseByChallenge.values()].forEach((r) => {
      const refId = `ofensiva:${r.challenge_id}:${r.student_email}`;
      const si = findScore('forum', refId) || findScore('ofensiva', refId);
      // A ofensiva herda o módulo registrado na geração do desafio.
      const challenge = challengeById.get(r.challenge_id);
      const challengeModule =
        parseModuleNumber(challenge?.module_number) ||
        parseModuleNumber(challenge?.lesson_id) ||
        parseModuleNumber(challenge?.lesson_ref);
      rows.push({
        key: `forum_${refId}`,
        category: 'Ofensiva Diária',
        title: `Ofensiva Diária (${r.date || 'data'})${challengeModule ? ` — Módulo ${challengeModule}` : ''}`,
        score: roundScore(si?.score ?? r.points_earned),
        max: 1,
        minutes: ACTIVITY_MINUTES.ofensiva,
        hours: toHours(ACTIVITY_MINUTES.ofensiva),
        status: 'Avaliado',
        notes: si?.notes || '',
        module: challengeModule || null,
        date: r.date || r.created_date,
      });
    });

  // ── Módulo definitivo de cada atividade ──
  // Nenhuma atividade fica sem módulo: quando não há módulo gravado, ele é
  // deduzido pela data (períodos dos encerramentos de módulo). Assim cada
  // atividade aparece em um único módulo do histórico, sem duplicidade.
  rows.forEach((row) => {
    row.module = resolveActivityModule({
      explicitModule: row.module,
      dateValue: row.date,
      moduleClosures: course ? moduleClosures.filter((item) => (item.course || 'tcc') === course) : moduleClosures,
    });
  });

  // ── Totals ──
  // Aproveitamento = percentual de atividades NÚCLEO concluídas (aulas, tarefas,
  // provas). Atividades complementares (fórum, terapeuta, ofensivas, etc.)
  // contabilizam carga horária mas não entram no percentual de aproveitamento.
  const evaluatedRows = rows.filter((r) => r.status === 'Avaliado');
  const totalScore = evaluatedRows.reduce(
    (sum, r) => roundScore(sum + (r.score !== null ? roundScore(r.score) : 0)),
    0
  );
  const totalMaxScore = evaluatedRows.reduce((sum, r) => roundScore(sum + roundScore(r.max)), 0);
  const totalMinutes = evaluatedRows.reduce((sum, r) => sum + (Number(r.minutes) || 0), 0);
  const totalHours = toHours(totalMinutes);
  const totalActivities = rows.length;
  const completedActivities = evaluatedRows.length;
  // Aproveitamento considera apenas atividades núcleo (aulas, tarefas, provas).
  const CORE_CATEGORIES = new Set(['Aula Gravada', 'Tarefa', 'Prova']);
  const coreRows = rows.filter((r) => CORE_CATEGORIES.has(r.category));
  const coreEvaluated = coreRows.filter((r) => r.status === 'Avaliado');
  const approvalRate =
    coreRows.length > 0
      ? String(Math.round((coreEvaluated.length / coreRows.length) * 1000) / 10)
      : '0';

  // averageGrade exibe total de atividades concluídas (sem pontos)
  const averageGrade = `${completedActivities} ativ.`;

  // ── classes para verso do certificado ──
  // Aulas Gravadas: listadas individualmente
  // Tarefas:        uma linha única "Trabalhos Entregues" com somatória
  // Provas:         uma linha única "Provas" com somatória
  // Complementares: uma linha única "Atividades Complementares" com somatória

  const GROUPED_CATEGORIES = new Set(['Tarefa', 'Prova', 'Fórum', 'Terapeuta da Semana', 'Mentoria', 'Ofensiva Diária']);
  const GROUP_LABELS = {
    'Tarefa': 'Trabalhos Entregues',
    'Prova': 'Provas',
    'Fórum': 'Atividades Complementares',
    'Terapeuta da Semana': 'Atividades Complementares',
    'Mentoria': 'Atividades Complementares',
    'Ofensiva Diária': 'Atividades Complementares',
  };

  const classesMap = {}; // key -> { title, hours, scoreSum, maxSum }
  let uid = 0;

  evaluatedRows.forEach((r) => {
    if (r.category === 'Aula Gravada') {
      // individual
      uid++;
      classesMap[`individual_${uid}`] = {
        title: r.title,
        minutes: Number(r.minutes) || 0,
        hours: r.hours,
        scoreSum: r.score !== null ? r.score : 0,
        maxSum: r.max,
        id: String(uid),
      };
    } else if (GROUPED_CATEGORIES.has(r.category)) {
      const groupKey = `group_${GROUP_LABELS[r.category] || r.category}`;
      if (!classesMap[groupKey]) {
        uid++;
        classesMap[groupKey] = {
          title: GROUP_LABELS[r.category] || r.category,
          minutes: 0,
          hours: 0,
          scoreSum: 0,
          maxSum: 0,
          id: String(uid),
        };
      }
      classesMap[groupKey].minutes += Number(r.minutes) || 0;
      classesMap[groupKey].hours = toHours(classesMap[groupKey].minutes);
      classesMap[groupKey].scoreSum += r.score !== null ? r.score : 0;
      classesMap[groupKey].maxSum += r.max;
    }
  });

  const classes = Object.values(classesMap).map((c) => ({
    id: c.id,
    title: c.title,
    minutes: c.minutes,
    hours: c.hours,
    grade: 'Concluído',
  }));

  return { rows, totalMinutes, totalHours, totalScore, totalMaxScore, approvalRate, averageGrade, classes };
}

/**
 * Single source of truth used by the academic history, score control and
 * ranking. Unscoped summaries retain verified manual scores; course summaries
 * leave unidentified origins for administrative review instead of guessing.
 */
export function buildStudentScoreSummary(params, { studentUnlocks = [], moduleNumber = null } = {}) {
  const academic = buildStudentAcademicData(params);
  const email = normEmail(params.studentEmail);
  const { scoped: courseScores, unresolved } = partitionAcademicScores(params);
  const evaluatedRows = academic.rows.filter((row) => row.status === 'Avaliado');
  const representedKeys = new Set(evaluatedRows.map(academicRowScoreKey));
  const studentScores = deduplicateAcademicScores(courseScores.filter((item) => normEmail(item.student_email) === email));

  const complementaryRows = studentScores
    .filter((item) => item.verified && item.category !== 'live_attendance')
    .filter((item) => !representedKeys.has(academicScoreKey(item)))
    .map((item) => ({
      key: `complementary_${item.id || `${item.category}_${item.ref_id}`}`,
      category: 'Atividade Complementar',
      title: item.ref_title || 'Atividade complementar',
      score: roundScore(item.score),
      max: roundScore(item.max_score || item.score),
      minutes: 0,
      hours: 0,
      status: 'Avaliado',
      notes: item.notes || '',
      module: resolveActivityModule({
        explicitModule: item.module_number,
        dateValue: item.created_date,
        moduleClosures: params.moduleClosures || [],
      }),
    }));

  // Keep the same individual module timeline used by the history for legacy
  // ScoreItems whose module was inferred from unlock dates.
  const scoreByKey = new Map(studentScores.map((item) => [academicScoreKey(item), item]));
  const rows = [...evaluatedRows, ...complementaryRows].map((row) => {
    const scoreItem = scoreByKey.get(academicRowScoreKey(row));
    // Passa row.module como fallback: se o ScoreItem não tem module_number,
    // usamos o módulo da atividade de origem (lesson/task/exam) antes de
    // recorrer à linha do tempo de liberações do aluno.
    return {
      ...row,
      module: resolveItemModule(scoreItem || { module_number: row.module, created_date: row.date }, studentUnlocks, row.module),
    };
  });
  const scopedRows = moduleNumber ? rows.filter((row) => row.module === Number(moduleNumber)) : rows;

  // Quando um módulo está selecionado, o totalScore reflete apenas os pontos
  // daquele módulo — não o somatório de todos os módulos. Isso garante que ao
  // trocar de módulo no Controle de Pontuação, os valores exibidos sejam
  // próprios de cada módulo, sem espelhamento.
  const scopedScore = scopedRows.filter((r) => r.status === 'Avaliado').reduce(
    (sum, r) => roundScore(sum + (r.score !== null ? roundScore(r.score) : 0)),
    0
  );

  return {
    ...academic,
    totalScore: scopedScore,
    rows,
    scopedRows,
    unresolvedScores: unresolved.filter((item) => normEmail(item.student_email) === email),
    activityCount: scopedRows.filter((r) => r.status === 'Avaliado').length,
    availableCount: scopedRows.length,
  };
}