import { describe, expect, it } from 'vitest';
import { lessonCoursePresentation } from './lessonCoursePresentation';
import { parseLessonReference } from '../../base44/shared/lessonReference.ts';
import { isBuiltInWorkbookLesson } from '../../base44/shared/syncLessonScore.js';

describe('chaves de apostilas padrão reconhecidas pela automação', () => {
  it.each(['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar'])('abrange o currículo completo de %s', (course) => {
    const chapters = lessonCoursePresentation(course).chapters;
    expect(chapters).toHaveLength(10);
    for (const chapter of chapters) {
      expect(chapter.lessons).toHaveLength(5);
      for (const lesson of chapter.lessons) {
        expect(isBuiltInWorkbookLesson(parseLessonReference(`apostila:${chapter.id}:${lesson.id}`))).toBe(true);
      }
    }
  });
});
