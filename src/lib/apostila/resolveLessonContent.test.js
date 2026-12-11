import { describe, expect, it } from 'vitest';
import courseWorkbookChapters from '@/components/courses/courseWorkbookChapters';
import { resolveLessonContent } from './resolveLessonContent.js';

describe('resolução de conteúdo salvo na apostila', () => {
  const chapters = courseWorkbookChapters('psicanalise');
  const lessons = chapters.flatMap((chapter) => chapter.lessons);
  const lesson = lessons[0];

  it('mostra a apostila nova quando não há registro ou conteúdo salvo', () => {
    expect(resolveLessonContent(lesson)).toBe(lesson.content);
    expect(resolveLessonContent(lesson, {})).toBe(lesson.content);
    expect(resolveLessonContent(lesson, { content: null })).toBe(lesson.content);
    expect(resolveLessonContent({}, null)).toBe('');
  });

  it('substitui somente as descrições provisórias exatas, em texto ou no HTML simples salvo pelo editor', () => {
    lessons.forEach((item) => {
      const legacy = item.previousDefaultContent;
      expect(resolveLessonContent(item, { content: legacy })).toBe(item.content);
      expect(resolveLessonContent(item, { content: `  ${legacy}  ` })).toBe(item.content);
      expect(resolveLessonContent(item, { content: `<p>${legacy}</p>` })).toBe(item.content);
      expect(resolveLessonContent(item, { content: `\n<p>${legacy}</p>\n` })).toBe(item.content);
    });
  });

  it('mantém conteúdos editados, formatação personalizada e até um conteúdo vazio salvo', () => {
    const customContents = [
      'Texto escrito pela equipe.',
      `<p>${lesson.previousDefaultContent} Complemento da equipe.</p>`,
      `<p><strong>${lesson.previousDefaultContent}</strong></p>`,
      '',
      ' ',
    ];
    customContents.forEach((content) => expect(resolveLessonContent(lesson, { content })).toBe(content));
  });

  it('usa o texto inicial quando o registro do curso novo está vazio e preserva edições feitas', () => {
    const familyLesson = courseWorkbookChapters('aconselhamento-familiar')[0].lessons[0];
    expect(resolveLessonContent(familyLesson, { content: '' })).toBe(familyLesson.content);
    expect(resolveLessonContent(familyLesson, { content: '   ' })).toBe(familyLesson.content);
    expect(resolveLessonContent(familyLesson, { content: 'Texto editado pela equipe.' })).toBe('Texto editado pela equipe.');
  });

  it('não altera a precedência de conteúdo salvo de outros cursos ou da apostila TC', () => {
    const familyLesson = courseWorkbookChapters('aconselhamento-familiar')[0].lessons[0];
    const tccLesson = { content: 'Conteúdo padrão TC' };
    expect(resolveLessonContent(familyLesson, { content: familyLesson.content })).toBe(familyLesson.content);
    expect(resolveLessonContent(familyLesson, { content: 'Edição salva' })).toBe('Edição salva');
    expect(resolveLessonContent(tccLesson, { content: 'Conteúdo salvo TC' })).toBe('Conteúdo salvo TC');
    expect(resolveLessonContent(tccLesson, { content: '' })).toBe('');
  });
});