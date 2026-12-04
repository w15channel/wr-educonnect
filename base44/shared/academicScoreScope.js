// A origem da pontuação é a atividade pai, não o e-mail de uma matrícula.
// Sem um pai ou carimbo de curso confiável, o registro continua disponível
// para revisão e não é atribuído a uma turma por suposição.
const byId = (items = []) => new Map(items.filter((item) => item?.id).map((item) => [String(item.id), item]));

export function createAcademicScoreOriginIndex({
  lessons = [], podcasts = [], tasks = [], exams = [], forumPosts = [], forumReplies = [],
  mentorships = [], pairings = [], challenges = [], liveSessions = [],
} = {}) {
  return {
    lessons: byId(lessons), podcasts: byId(podcasts), tasks: byId(tasks), exams: byId(exams),
    posts: byId(forumPosts), replies: byId(forumReplies), mentorships: byId(mentorships),
    pairings: byId(pairings), challenges: byId(challenges), lives: byId(liveSessions),
  };
}

// Uma nota ausente, inválida ou apenas espaços não é zero comprovado.
export function hasFiniteAcademicScore(item) {
  const value = item?.score;
  if (typeof value === 'number') return Number.isFinite(value);
  return typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value));
}

export function academicScoreOrigin(item, index) {
  const ref = String(item?.ref_id || '');
  let parent;
  let shared = false;
  let inferredCourse = null;
  if (ref.startsWith('ofensiva:')) {
    parent = index.challenges.get(ref.slice('ofensiva:'.length).split(':')[0]);
    // O carimbo da resposta/ofensiva pode ser legado ou incorreto. Sem o
    // desafio pai, não há evidência para atribuí-la a nenhuma matrícula.
    if (!parent) return { course: null, shared: false };
  } else if (ref.startsWith('therapist_pairing:')) {
    parent = index.pairings.get(ref.slice('therapist_pairing:'.length).split(':')[0]);
    // Pareamentos são gerais; um curso solto não prova sua origem.
    if (!parent) return { course: null, shared: false };
    shared = true;
  } else if (item?.category === 'lesson' && /^apostila:(?:mod\d+|(?:psicanalise|sexologia|aconselhamento-familiar)-mod\d+):.+/.test(ref)) {
    const chapterId = ref.split(':')[1];
    inferredCourse = ['psicanalise', 'sexologia', 'aconselhamento-familiar'].find((slug) => chapterId.startsWith(`${slug}-`)) || 'tcc';
  } else if (item?.category === 'lesson' && ref.startsWith('podcast:')) {
    parent = index.podcasts.get(ref.slice('podcast:'.length));
  } else if (item?.category === 'lesson') {
    parent = index.lessons.get(ref);
  } else if (item?.category === 'task' || item?.category === 'quiz') {
    parent = index.tasks.get(ref);
  } else if (item?.category === 'exam') {
    parent = index.exams.get(ref.replace(/^exam:/, ''));
  } else if (item?.category === 'forum') {
    const reply = index.replies.get(ref);
    parent = index.posts.get(ref) || (reply && index.posts.get(String(reply.post_id)));
  } else if (item?.category === 'mentorship') {
    parent = index.mentorships.get(ref);
    shared = parent?.is_general === true;
  } else if (item?.category === 'live_attendance') {
    parent = index.lives.get(ref);
    shared = parent?.is_general === true;
  }
  if (shared) return { course: null, shared: true };
  // A origem conhecida prevalece sobre um carimbo eventualmente incorreto.
  return { course: inferredCourse || (parent ? parent.course || 'tcc' : item?.course || null), shared: false };
}

/** @param {{ course?: string, scoreItems?: any[], [key: string]: any }} options */
export function partitionAcademicScores({ course, scoreItems = [], ...parents } = {}) {
  if (!course) return { scoped: scoreItems, unresolved: [] };
  const index = createAcademicScoreOriginIndex(parents);
  const scoped = [];
  const unresolved = [];
  for (const item of scoreItems) {
    const origin = academicScoreOrigin(item, index);
    if (origin.shared || origin.course === course) scoped.push(item);
    else if (!origin.course) unresolved.push(item);
  }
  return { scoped, unresolved };
}

// As categorias de ofensiva, prova e relato mudaram ao longo do tempo. Uma
// atividade conta só uma vez mesmo quando coexistem versões legadas e atuais.
export function academicScoreKey(item) {
  const ref = String(item?.ref_id || '');
  let category = String(item?.category || '');
  if (ref.startsWith('ofensiva:')) {
    category = 'ofensiva';
    const [prefix, challengeId, ...email] = ref.split(':');
    return `${category}|${prefix}:${challengeId}:${email.join(':').trim().toLowerCase()}`;
  }
  if (ref.startsWith('therapist_pairing:')) category = 'therapist';
  return `${category}|${category === 'exam' ? ref.replace(/^exam:/, '') : ref}`;
}

// Uma avaliação identificada do professor prevalece sobre uma cópia
// automática, mesmo que o valor automático seja maior. Nenhum item é apagado.
export function preferAcademicScore(candidate, previous) {
  if (!previous) return true;
  const verified = candidate?.verified === true;
  const previousVerified = previous?.verified === true;
  if (verified !== previousVerified) return verified;
  const reviewed = verified && Boolean(String(candidate?.reviewed_by || '').trim());
  const previousReviewed = previousVerified && Boolean(String(previous?.reviewed_by || '').trim());
  if (reviewed !== previousReviewed) return reviewed;
  return (Number(candidate?.score) || 0) > (Number(previous?.score) || 0);
}

export function deduplicateAcademicScores(items = []) {
  const best = new Map();
  for (const item of items) {
    if (!item?.category || !item?.ref_id) continue;
    const key = academicScoreKey(item);
    if (preferAcademicScore(item, best.get(key))) best.set(key, item);
  }
  return [...best.values()];
}
