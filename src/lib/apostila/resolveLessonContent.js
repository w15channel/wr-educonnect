// Um registro antigo que apenas reproduz a descrição provisória não deve
// esconder a apostila nova. Qualquer edição diferente continua prioritária.
export function resolveLessonContent(lesson, savedLesson) {
  const savedContent = savedLesson?.content;
  const previousDefault = lesson?.previousDefaultContent;

  if (lesson?.fallbackOnEmptyContent && typeof savedContent === 'string' && !savedContent.trim()) {
    return lesson.content ?? '';
  }

  if (typeof savedContent === 'string' && previousDefault) {
    const value = savedContent.trim();
    if (value === previousDefault || value === `<p>${previousDefault}</p>`) {
      return lesson.content ?? '';
    }
  }

  return savedContent ?? lesson?.content ?? '';
}