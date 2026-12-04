import { academicScoreOrigin, createAcademicScoreOriginIndex, deduplicateAcademicScores, hasFiniteAcademicScore } from './academicScoreScope.js';
import { resolveEnrollmentProfileCourse } from './enrollmentProfile.js';

const COURSES = new Set(['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar']);
const CATEGORIES = new Set(['lesson', 'task', 'quiz', 'exam', 'forum', 'mentorship', 'therapist', 'ofensiva', 'live_attendance']);
const normEmail = (value) => String(value || '').trim().toLowerCase();
const round = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round((number + Number.EPSILON) * 1000) / 1000 : 0;
};
const courseOfCode = (code) => code.course || 'tcc';

function groupByEmail(items, field) {
  const groups = new Map();
  for (const item of items) {
    const email = normEmail(item?.[field]);
    if (!email) continue;
    if (!groups.has(email)) groups.set(email, []);
    groups.get(email).push(item);
  }
  return groups;
}

/** Planeja atualizações sem escrever nem excluir dados. */
export function buildScoreCachePlan({ scoreItems = [], accessCodes = [], profiles = [], parents = {}, targetEmail = null, targetCourse = null, studyOnly = false }) {
  if (targetCourse && !COURSES.has(targetCourse)) throw new Error('Curso inválido para atualização do cache.');
  const scoresByEmail = groupByEmail(scoreItems, 'student_email');
  const codesByEmail = groupByEmail(accessCodes, 'student_email');
  const profilesByEmail = groupByEmail(profiles, 'student_email');
  const index = createAcademicScoreOriginIndex(parents);
  const emails = targetEmail ? [normEmail(targetEmail)] : [...new Set([...codesByEmail.keys(), ...profilesByEmail.keys()])];
  const writes = [];
  const warnings = [];
  const totals = {};

  for (const email of emails) {
    if (!email) continue;
    const allCodes = codesByEmail.get(email) || [];
    const codes = allCodes.filter((code) => code.is_active !== false);
    const studentProfiles = profilesByEmail.get(email) || [];
    const enrollmentCourses = new Set(codes.map(courseOfCode));
    const courses = new Set([...enrollmentCourses, ...studentProfiles.map((profile) => profile.dashboard_course).filter(Boolean)]);
    const verified = (scoresByEmail.get(email) || []).filter((item) => item.verified === true);
    // Presenças em lives não geram pontos, mesmo quando um registro legado
    // contém valor diferente de zero; não precisam bloquear a atualização.
    const relevant = verified.filter((item) => item.category !== 'live_attendance');
    const unresolved = relevant.filter((item) => {
      if (!item.category || !item.ref_id || !CATEGORIES.has(item.category)) return true;
      const origin = academicScoreOrigin(item, index);
      return !origin.shared && (!origin.course || !COURSES.has(origin.course));
    });
    const invalidScores = relevant.filter((item) => !hasFiniteAcademicScore(item));

    for (const course of courses) {
      if (targetCourse && course !== targetCourse) continue;
      if (!COURSES.has(course)) {
        warnings.push({ email, course, reason: 'curso_desconhecido' });
        continue;
      }
      if (unresolved.length) {
        warnings.push({ email, course, reason: 'origem_nao_identificada', count: unresolved.length });
        continue;
      }
      const invalidForCourse = invalidScores.filter((item) => {
        const origin = academicScoreOrigin(item, index);
        return origin.shared || origin.course === course;
      });
      if (invalidForCourse.length) {
        warnings.push({ email, course, reason: 'valor_de_pontuacao_invalido', count: invalidForCourse.length,
          scoreItemIds: invalidForCourse.map((item) => item.id).filter(Boolean) });
        continue;
      }
      const scoped = deduplicateAcademicScores(relevant.filter((item) => {
        const origin = academicScoreOrigin(item, index);
        return origin.shared || origin.course === course;
      }));
      if (!scoped.length) {
        // Não zera caches históricos de uma matrícula para a qual ainda não
        // há pontuação de origem conhecida.
        warnings.push({ email, course, reason: 'sem_pontuacao_identificada' });
        continue;
      }
      const total = Math.min(100, round(scoped.reduce((sum, item) => sum + round(item.score), 0)));
      const study = round(scoped.reduce((sum, item) => {
        const studyItem = ['lesson', 'task', 'quiz', 'exam'].includes(item.category)
          && !String(item.ref_id || '').startsWith('therapist_pairing:');
        return sum + (studyItem ? round(item.score) : 0);
      }, 0));
      const matchingProfiles = studentProfiles.filter((profile) => resolveEnrollmentProfileCourse(profile, allCodes) === course);
      const manual = matchingProfiles.some((profile) => profile.pontuacao_total_manual_ativa === true);
      totals[`${email}|${course}`] = { total, study, manual_preserved: manual };
      const addWrite = (entity, record, values) => {
        if (!record.id) return;
        const changed = Object.entries(values).some(([key, value]) => round(record[key]) !== round(value));
        if (changed) writes.push({ entity, id: record.id, values });
      };
      for (const code of codes.filter((item) => courseOfCode(item) === course)) {
        addWrite('AccessCode', code, manual || studyOnly ? { pontuacao_estudos: study } : { pontuacao_total: total, pontuacao_estudos: study });
      }
      for (const profile of matchingProfiles) {
        addWrite('StudentProfile', profile, manual || studyOnly ? { pontuacao_estudos: study } : { points: total, pontuacao_total: total, pontuacao_estudos: study });
      }
      if (studentProfiles.some((profile) => !resolveEnrollmentProfileCourse(profile, allCodes))) {
        warnings.push({ email, course, reason: 'perfil_sem_matricula_identificada' });
      }
    }
  }
  return { writes, warnings, totals };
}

async function fetchPages(query, sort, max = 50000) {
  const pageSize = 500;
  const records = [];
  const seenIds = new Set();
  for (let skip = 0; skip < max; skip += pageSize) {
    const page = await query(sort, pageSize, skip);
    if (!Array.isArray(page)) throw new Error('Resposta inválida ao carregar registros.');
    for (const item of page) {
      if (item?.id && seenIds.has(String(item.id))) {
        throw new Error('Paginação inconsistente; interrompida para evitar dados incompletos.');
      }
      if (item?.id) seenIds.add(String(item.id));
      records.push(item);
    }
    if (page.length < pageSize) return records;
  }
  throw new Error('Limite de registros atingido; operação interrompida para evitar dados incompletos.');
}

/** Leitura completa para auditorias que não podem descartar páginas antigas. */
export function fetchAllEntityRecords(entity, sort = '-created_date') {
  return fetchPages((order, limit, skip) => entity.list(order, limit, skip), sort);
}

async function fetchByIds(entity, ids) {
  const values = [...ids].filter(Boolean);
  const records = new Map();
  for (let i = 0; i < values.length; i += 100) {
    const chunk = values.slice(i, i + 100);
    const expected = new Set(chunk);
    const page = await entity.filter({ id: { $in: chunk } }, '-created_date', chunk.length);
    if (!Array.isArray(page)) throw new Error('Resposta inválida ao carregar a origem da pontuação.');
    for (const item of page) if (expected.has(String(item.id))) records.set(String(item.id), item);
  }
  return [...records.values()];
}

/** Consulta somente os pais referenciados e propaga erros antes de qualquer escrita. */
export async function loadScoreOrigins(entities, scoreItems) {
  const ids = Object.fromEntries(['lessons', 'podcasts', 'tasks', 'exams', 'posts', 'replies', 'mentorships', 'pairings', 'challenges', 'lives'].map((key) => [key, new Set()]));
  for (const item of scoreItems) {
    const ref = String(item?.ref_id || '');
    if (!ref || item?.verified !== true || item.category === 'live_attendance') continue;
    if (ref.startsWith('ofensiva:')) ids.challenges.add(ref.slice('ofensiva:'.length).split(':')[0]);
    else if (ref.startsWith('therapist_pairing:')) ids.pairings.add(ref.slice('therapist_pairing:'.length).split(':')[0]);
    else if (item.category === 'lesson' && ref.startsWith('apostila:')) continue;
    else if (item.category === 'lesson' && ref.startsWith('podcast:')) ids.podcasts.add(ref.slice('podcast:'.length));
    else if (item.category === 'lesson') ids.lessons.add(ref);
    else if (item.category === 'task' || item.category === 'quiz') ids.tasks.add(ref);
    else if (item.category === 'exam') ids.exams.add(ref.replace(/^exam:/, ''));
    else if (item.category === 'forum') { ids.posts.add(ref); ids.replies.add(ref); }
    else if (item.category === 'mentorship') ids.mentorships.add(ref);
  }
  const names = {
    lessons: 'RecordedLesson', podcasts: 'Podcast', tasks: 'Task', exams: 'Exam', posts: 'ForumPost',
    replies: 'ForumReply', mentorships: 'Mentorship', pairings: 'TherapistPairing', challenges: 'DailyChallenge', lives: 'LiveSession',
  };
  const entries = await Promise.all(Object.entries(names).map(async ([key, name]) => [key, await fetchByIds(entities[name], ids[key])]));
  const sources = Object.fromEntries(entries);
  const knownPostIds = new Set(sources.posts.map((post) => String(post.id)));
  const replyParentIds = new Set(sources.replies.map((reply) => String(reply.post_id || '')).filter((id) => id && !knownPostIds.has(id)));
  sources.posts.push(...await fetchByIds(entities.ForumPost, replyParentIds));
  return {
    lessons: sources.lessons, podcasts: sources.podcasts, tasks: sources.tasks, exams: sources.exams,
    forumPosts: sources.posts, forumReplies: sources.replies, mentorships: sources.mentorships,
    pairings: sources.pairings, challenges: sources.challenges, liveSessions: sources.lives,
  };
}

/**
 * Atualiza o cache diretamente no handler que já possui service role, sem
 * forjar um marcador público de automação em outra chamada. Uma falha não
 * apaga a pontuação que já pode ter sido salva.
 */
export async function refreshScopedScoreCache(entities, studentEmail, course) {
  const email = normEmail(studentEmail);
  if (!email || !COURSES.has(course)) {
    return { cache_synchronized: false, cache_warning: 'Pontuação registrada; matrícula ou curso inválido para atualizar o cache.' };
  }
  try {
    const result = await synchronizeScoreCache(entities, { targetEmail: email, targetCourse: course });
    if (result.failures.length) {
      return { cache_synchronized: false, cache_warning: 'Pontuação registrada; algumas atualizações do cache falharam e outras podem ter sido aplicadas.' };
    }
    const key = `${email}|${course}`;
    const warnings = result.warnings.filter((item) => item.email === email && item.course === course);
    if (!(key in result.totals) || warnings.length) {
      return { cache_synchronized: false, cache_warning: 'Pontuação registrada; o cache requer conferência de matrícula ou de origem.', cache_warnings: warnings };
    }
    return { cache_synchronized: true };
  } catch (error) {
    return { cache_synchronized: false, cache_warning: `Pontuação registrada; não foi possível atualizar o cache: ${error?.message || error}` };
  }
}

/** Atualiza somente caches cujo curso e todas as origens puderam ser resolvidos. */
export async function synchronizeScoreCache(entities, { targetEmail = null, targetCourse = null, studyOnly = false } = {}) {
  if (targetCourse && !COURSES.has(targetCourse)) throw new Error('Curso inválido para atualização do cache.');
  const normalizedTarget = normEmail(targetEmail);
  const load = async (name, field, sort) => {
    // Filtros exatos não encontram todas as variações históricas de caixa e
    // espaços do mesmo e-mail. Uma leitura paginada completa evita gravar um
    // total parcial; somente a matrícula solicitada é planejada para escrita.
    const records = await fetchAllEntityRecords(entities[name], sort);
    return normalizedTarget ? records.filter((record) => normEmail(record?.[field]) === normalizedTarget) : records;
  };
  const [scoreItems, accessCodes, profiles] = await Promise.all([
    load('ScoreItem', 'student_email', '-created_date'),
    load('AccessCode', 'student_email', '-created_date'),
    load('StudentProfile', 'student_email', '-updated_date'),
  ]);
  const parents = await loadScoreOrigins(entities, scoreItems);
  const plan = buildScoreCachePlan({ scoreItems, accessCodes, profiles, parents, targetEmail, targetCourse, studyOnly });
  const failures = [];
  const updatedByEntity = {};
  let updated = 0;
  for (const write of plan.writes) {
    try {
      await entities[write.entity].update(write.id, write.values);
      updated++;
      updatedByEntity[write.entity] = (updatedByEntity[write.entity] || 0) + 1;
    } catch (error) {
      failures.push({ entity: write.entity, id: write.id, message: String(error?.message || error) });
    }
  }
  return { updated, updatedByEntity, failures, totals: plan.totals, warnings: plan.warnings };
}
