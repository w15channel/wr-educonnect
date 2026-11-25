import { rawBase44Entities } from '@/api/base44Client';
import { lessonCoursePresentation } from '@/lib/lessonCoursePresentation';
import { resolveLessonContent } from '@/lib/apostila/resolveLessonContent';

// adminSave armazena as apostilas em entidades separadas. BookChapter também
// é consultada para preservar aulas antigas salvas antes dessa separação.
export const WORKBOOK_ENTITIES = {
  tcc: 'TCBookChapter',
  psicanalise: 'PsychoanalysisBookChapter',
  sexologia: 'SexologyBookChapter',
  'aconselhamento-familiar': 'FamilyBookChapter',
};

export const workbookBookId = (course) => `apostila-${course}`;
export const workbookLessonKey = (record) => `${record.chapter_id}__${record.lesson_id}`;

export function defaultWorkbookChapters(course) {
  return lessonCoursePresentation(course).chapters;
}

/** A entidade própria prevalece sobre o registro legado com a mesma aula. */
export function mergeWorkbookRecords(legacyRecords, courseRecords, course) {
  const bookId = workbookBookId(course);
  const byLesson = new Map();
  for (const record of [...legacyRecords, ...courseRecords]) {
    if (record?.book_id !== bookId || !record.chapter_id || !record.lesson_id) continue;
    byLesson.set(workbookLessonKey(record), record);
  }
  return [...byLesson.values()];
}

async function resolveStoredLesson(record, fetchFile) {
  if (!record?.content_url) return record;
  const response = await fetchFile(record.content_url);
  if (!response.ok) throw new Error('Não foi possível carregar o conteúdo salvo da apostila.');
  return { ...record, content: await response.text() };
}

/** Busca somente a apostila identificada pelo curso; falhas não viram apostila vazia. */
export async function loadWorkbookRecords(course, entities = rawBase44Entities, fetchFile = fetch) {
  const entityName = WORKBOOK_ENTITIES[course];
  if (!entityName) throw new Error('Curso sem apostila configurada.');
  const filter = { book_id: workbookBookId(course) };
  const [legacy, current] = await Promise.all([
    entities.BookChapter.filter(filter, 'order', 500),
    entities[entityName].filter(filter, 'order', 500),
  ]);
  const merged = mergeWorkbookRecords(legacy || [], current || [], course);
  return Promise.all(merged.map((record) => resolveStoredLesson(record, fetchFile)));
}

export function mergeWorkbookChapters(chapters, records) {
  const byLesson = new Map(records.map((record) => [workbookLessonKey(record), record]));
  return chapters.map((chapter) => ({
    ...chapter,
    lessons: chapter.lessons.map((lesson) => {
      const saved = byLesson.get(`${chapter.id}__${lesson.id}`);
      return {
        ...lesson,
        title: saved?.title || lesson.title,
        content: resolveLessonContent(lesson, saved),
      };
    }),
  }));
}
