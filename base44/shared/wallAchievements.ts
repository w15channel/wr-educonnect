import { challengeResponseCourse } from './courseProgress.js';

const norm = (value) => String(value || '').trim().toLowerCase();
const dateOf = (record) => record.updated_date || record.submitted_at || record.created_date || record.date || new Date().toISOString();
const DAY_MS = 24 * 60 * 60 * 1000;
const WORKBOOK_ENTITIES = {
  tcc: 'TCBookChapter',
  psicanalise: 'PsychoanalysisBookChapter',
  sexologia: 'SexologyBookChapter',
  'aconselhamento-familiar': 'FamilyBookChapter',
};

export async function syncAchievements(base44, user, requestedCourse) {
  const service = base44.asServiceRole.entities;
  const course = requestedCourse || user.course || 'tcc';
  const bookId = `apostila-${course}`;
  const workbookStore = WORKBOOK_ENTITIES[course];
  const [codes, allLessons, legacyBooks, courseBooks, allTasks, allExams, progresses, submissions, examSubs, challenges, challengeDefinitions, existing] = await Promise.all([
    service.AccessCode.list('-created_date', 10000), service.RecordedLesson.list('order', 1000),
    service.BookChapter.filter({ book_id: bookId }, 'order', 1000),
    workbookStore ? service[workbookStore].filter({ book_id: bookId }, 'order', 1000) : Promise.resolve([]),
    service.Task.list('-created_date', 1000), service.Exam.list('-created_date', 1000),
    service.LessonProgress.list('-updated_date', 10000), service.TaskSubmission.list('-created_date', 10000),
    service.ExamSubmission.list('-submitted_at', 10000), service.DailyChallengeResponse.list('-created_date', 10000),
    service.DailyChallenge.list('-created_date', 10000), service.Achievement.list('-occurred_at', 20000),
  ]);
  const belongs = (item) => (item?.course || 'tcc') === course;
  const lessons = allLessons.filter(belongs);
  const tasks = allTasks.filter(belongs);
  const exams = allExams.filter(belongs);
  // A entidade específica prevalece sobre o capítulo legado, sem o alterar.
  const bookById = new Map();
  for (const book of [...legacyBooks, ...courseBooks]) {
    if (book.book_id === bookId && book.chapter_id && book.lesson_id) bookById.set(`${book.chapter_id}:${book.lesson_id}`, book);
  }
  const books = [...bookById.values()];
  const students = new Set(codes.filter((c) => c.student_email && belongs(c)).map((c) => norm(c.student_email)));
  const lessonMap = new Map(lessons.map((x) => [x.id, x]));
  const bookMap = new Map(books.map((x) => [`apostila:${x.chapter_id}:${x.lesson_id}`, x]));
  const taskMap = new Map(tasks.map((x) => [x.id, x]));
  const examMap = new Map(exams.map((x) => [x.id, x]));
  const challengeById = new Map(challengeDefinitions.map((x) => [x.id, x]));
  const known = new Set(existing.map((x) => x.dedupe_key));
  const candidates = [];
  const add = (key, record, kind, message, title = '') => {
    const email = norm(record.student_email);
    if (!students.has(email) || known.has(key)) return;
    known.add(key); candidates.push({ dedupe_key: key, student_email: email, course, kind, title, message, source_id: record.id, occurred_at: dateOf(record) });
  };
  for (const record of progresses.filter((x) => x.watched)) {
    const video = lessonMap.get(record.lesson_id);
    const book = bookMap.get(record.lesson_id);
    if (video) add(`lesson:${record.id}`, record, 'lesson', `concluiu a aula “${video.title || 'Nova aula'}”.`, video.title);
    if (book) add(`book:${record.student_email}:${record.lesson_id}`, record, 'book_lesson', `concluiu a aula “${book.lesson_title || book.title || 'Aula da apostila'}” na apostila.`, book.lesson_title || book.title);
  }
  // A primeira atividade concluída marca o início da jornada. Uma única coroa
  // é mantida por aluno, mesmo se houver Aula 1 em vídeo e na apostila.
  const firstVideoIds = new Set(lessons.filter((lesson) => Number(lesson.order) === 1 || /^aula\s*1\b/i.test(String(lesson.title || ''))).map((lesson) => lesson.id));
  const firstBookIds = new Set(books.filter((lesson) => Number(lesson.lesson_id) === 1 || /^aula\s*1\b/i.test(String(lesson.lesson_title || lesson.title || ''))).map((lesson) => `apostila:${lesson.chapter_id}:${lesson.lesson_id}`));
  for (const email of students) {
    const initial = progresses.filter((progress) => norm(progress.student_email) === email && progress.watched && (firstVideoIds.has(progress.lesson_id) || firstBookIds.has(progress.lesson_id))).sort((a, b) => new Date(dateOf(a)) - new Date(dateOf(b)))[0];
    if (initial) add(`beginner:${course}:${email}`, { ...initial, student_email: email }, 'beginner', 'concluiu a atividade inicial e conquistou a Coroa Bronze do Iniciante. 👑', 'Coroa Bronze do Iniciante');
  }
  for (const record of submissions) { const item = taskMap.get(record.task_id); if (item) add(`task:${record.id}`, record, 'task', `respondeu a tarefa “${item.title || 'Nova tarefa'}”.`, item.title); }
  for (const record of examSubs.filter((r) => r.passed !== false)) { const item = examMap.get(record.exam_id); if (item) add(`exam:${record.id}`, record, 'exam', `foi aprovado(a) em “${item.title || 'uma avaliação'}”.`, item.title); }
  // Respostas podem ter curso incorreto; apenas o desafio pai identifica a
  // origem. Órfãs ficam preservadas, mas não são atribuídas a uma turma.
  for (const record of challenges.filter((item) => challengeResponseCourse(item, challengeById) === course)) {
    add(`challenge:${record.id}`, record, 'challenge', 'venceu mais uma etapa da ofensiva diária.');
  }
  const emailsWithDiamond = new Set(existing.filter((x) => x.kind === 'tuition').map((x) => norm(x.student_email)));
  for (const email of students) {
    if (emailsWithDiamond.has(email)) continue;
    const key = `diamond:all-students:${course}:${email}`;
    if (known.has(key)) continue;
    known.add(key);
    emailsWithDiamond.add(email);
    const nowIso = new Date().toISOString();
    candidates.push({
      dedupe_key: key,
      student_email: email,
      course,
      kind: 'tuition',
      title: 'Diamante da Contribuição',
      message: 'conquistou o Diamante da Contribuição por fazer parte e fortalecer nossa comunidade. 💎',
      mentioned_emails: [email],
      source_id: `diamond-all-${email}`,
      occurred_at: nowIso,
      student_feature_until: new Date(Date.now() + 15 * DAY_MS).toISOString(),
      wall_highlight_until: new Date(Date.now() + 7 * DAY_MS).toISOString(),
    });
  }
  const modules = new Map();
  for (const book of books) { if (!modules.has(book.chapter_id)) modules.set(book.chapter_id, []); modules.get(book.chapter_id).push(book); }
  for (const email of students) for (const [moduleId, moduleLessons] of modules) {
    if (!moduleLessons.length || !moduleLessons.every((lesson) => progresses.some((p) => norm(p.student_email) === email && p.watched && p.lesson_id === `apostila:${lesson.chapter_id}:${lesson.lesson_id}`))) continue;
    const latest = progresses.filter((p) => norm(p.student_email) === email && moduleLessons.some((l) => p.lesson_id === `apostila:${l.chapter_id}:${l.lesson_id}`)).sort((a,b) => new Date(dateOf(b)) - new Date(dateOf(a)))[0];
    add(`module:${email}:${moduleId}`, { ...latest, student_email: email, id: moduleId }, 'module', `concluiu o ${moduleLessons[0].chapter_title || moduleId}.`, moduleLessons[0].chapter_title || moduleId);
  }
  for (const achievement of candidates) await service.Achievement.create(achievement);
  return { created: candidates.length };
}
