import { lessonReferenceTitle, parseLessonReference } from './lessonReference.ts';
import { lessonScoreNote } from './scoreMessages.ts';
import { refreshScopedScoreCache } from './scoreCache.js';

const WORKBOOK_ENTITIES = {
  tcc: 'TCBookChapter', psicanalise: 'PsychoanalysisBookChapter',
  sexologia: 'SexologyBookChapter', 'aconselhamento-familiar': 'FamilyBookChapter',
};

function workbookCourse(chapterId) {
  const match = String(chapterId || '').match(/^(?:(psicanalise|sexologia|aconselhamento-familiar)-)?mod([1-9]|10)$/);
  return match ? { course: match[1] || 'tcc', module: Number(match[2]) } : null;
}

// Currículo padrão embutido na aplicação: dez módulos de cinco aulas. Os
// testes conferem as chaves reais para detectar divergências futuras.
export function isBuiltInWorkbookLesson(reference) {
  if (reference?.kind !== 'apostila') return false;
  const info = workbookCourse(reference.chapterId);
  if (!info) return false;
  const { course, module } = info;
  if (course === 'tcc') return new RegExp(`^mod${module}-a[1-5]$`).test(reference.apostilaLessonId);
  return reference.apostilaLessonId === `${course}-aula${module}`
    || new RegExp(`^${course}-mod${module}-aula[2-5]$`).test(reference.apostilaLessonId);
}

async function resolveLesson(entities, reference) {
  if (reference.kind === 'apostila') {
    const info = workbookCourse(reference.chapterId);
    if (!info) return null;
    const query = { book_id: `apostila-${info.course}`, chapter_id: reference.chapterId, lesson_id: reference.apostilaLessonId };
    const [current, legacy] = await Promise.all([
      entities[WORKBOOK_ENTITIES[info.course]].filter(query, '-created_date', 10),
      entities.BookChapter.filter(query, '-created_date', 10),
    ]);
    const matches = (record) => record.book_id === query.book_id && record.chapter_id === query.chapter_id && record.lesson_id === query.lesson_id;
    const lesson = current.find(matches) || legacy.find(matches);
    if (!lesson && !isBuiltInWorkbookLesson(reference)) return null;
    return { course: info.course, lesson: lesson || { title: `Aula da apostila — Módulo ${info.module}` } };
  }
  const entity = reference.kind === 'podcast' ? entities.Podcast : entities.RecordedLesson;
  const id = reference.kind === 'podcast' ? reference.podcastId : reference.lessonId;
  const records = await entity.filter({ id }, '-created_date', 1);
  const lesson = records.find((item) => String(item.id) === id);
  return lesson ? { course: lesson.course || 'tcc', lesson } : null;
}

export async function syncLessonScore(entities, progress, refreshCache = refreshScopedScoreCache) {
  const studentEmail = String(progress?.student_email || '').trim();
  const lessonId = String(progress?.lesson_id || '').trim();
  if (!studentEmail || !lessonId) return { success: false, error: 'Dados inválidos: student_email e lesson_id são obrigatórios.' };
  if (!progress.watched || lessonId.startsWith('checklist:')) return { success: true, skipped: true, reason: 'Sem aula assistida para pontuar.' };
  const reference = parseLessonReference(lessonId);
  if (!reference) return { success: false, error: `Referência de aula inválida: ${lessonId}` };
  const origin = await resolveLesson(entities, reference);
  if (!origin) return { success: true, skipped: true, reason: 'lesson origin not found' };

  const existingScores = await entities.ScoreItem.filter({ student_email: studentEmail, category: 'lesson', ref_id: lessonId }, '-created_date', 50);
  const existing = existingScores.find((item) => item.verified === true) || existingScores[0];
  const score = {
    student_email: studentEmail, category: 'lesson', ref_id: lessonId,
    ref_title: existing?.ref_title || lessonReferenceTitle(reference, origin.lesson),
    course: origin.course,
    score: existing?.verified === true ? (existing.score ?? 2) : 2,
    max_score: existing?.verified === true ? (existing.max_score ?? 2) : 2,
    verified: true,
    notes: existing?.notes || lessonScoreNote(lessonId),
  };
  let scoreAction = 'unchanged';
  if (!existing) {
    await entities.ScoreItem.create(score);
    scoreAction = 'created';
  } else if (Object.entries(score).some(([key, value]) => existing[key] !== value)) {
    await entities.ScoreItem.update(existing.id, score);
    scoreAction = 'updated';
  }
  const cache = await refreshCache(entities, studentEmail, origin.course);
  return { success: true, student_email: studentEmail, lesson_id: lessonId, course: origin.course, score_action: scoreAction, ...cache };
}
