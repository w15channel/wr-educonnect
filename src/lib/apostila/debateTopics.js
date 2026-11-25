import { defaultWorkbookChapters } from '@/lib/courseWorkbook';

/**
 * Temas de debate espelhando a apostila: cada módulo vira um grupo e cada
 * aula do módulo vira um tema numerado como está na apostila (ex: "3.2 ...").
 */
export const FREE_TOPIC = 'Tema livre (proposto por alunos)';

export function getDebateTopicGroups(course) {
  return defaultWorkbookChapters(course).map((chapter, chapterIndex) => ({
    moduleNumber: chapterIndex + 1,
    label: `Módulo ${chapterIndex + 1} — ${course === 'tcc' ? String(chapter.title || '').replace(/^Módulo \d+\s*[—-]\s*/, '') : chapter.subtitle || chapter.title}`,
    topics: (chapter.lessons || []).map((lesson, lessonIndex) => `${chapterIndex + 1}.${lessonIndex + 1} ${lesson.title}`),
  }));
}

// Exports legados continuam representando os temas de TC.
export const DEBATE_TOPIC_GROUPS = getDebateTopicGroups('tcc');
export const DEBATE_TOPICS = [...DEBATE_TOPIC_GROUPS.flatMap((g) => g.topics), FREE_TOPIC];

export const topicModuleNumber = (topic = '') => {
  const match = String(topic).match(/^(\d+)\./);
  return match ? Number(match[1]) : null;
};