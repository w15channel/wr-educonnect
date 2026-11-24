import { MOD1 } from '@/lib/apostila/mod1';
import { MOD2 } from '@/lib/apostila/mod2';
import { MOD3 } from '@/lib/apostila/mod3';
import { MOD4 } from '@/lib/apostila/mod4';
import { MOD5 } from '@/lib/apostila/mod5';
import { MOD6 } from '@/lib/apostila/mod6';
import { MOD7 } from '@/lib/apostila/mod7';
import { MOD8 } from '@/lib/apostila/mod8';
import { MOD9 } from '@/lib/apostila/mod9';
import { MOD10 } from '@/lib/apostila/mod10';
import courseWorkbookChapters from '@/components/courses/courseWorkbookChapters';
import { PORTAL_COURSES } from '@/components/courses/portalCourses';

const TC_CHAPTERS = [MOD1, MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10];

/** Conteúdo e cabeçalho da tela de aulas seguem o curso ativo. */
export function lessonCoursePresentation(course) {
  const chapters = course === 'tcc' ? TC_CHAPTERS : courseWorkbookChapters(course);
  const courseTitle = PORTAL_COURSES.find((item) => item.id === course)?.title;
  return {
    chapters,
    heading: course === 'tcc' ? 'Aulas de Terapia Comportamental' : courseTitle ? `Aulas de ${courseTitle}` : 'Aulas',
    subtitle: chapters.length
      ? `${chapters.length} módulos · ${chapters.reduce((count, chapter) => count + chapter.lessons.length, 0)} aulas · Estude no seu ritmo`
      : 'Estude no seu ritmo',
  };
}

export function chapterOptionLabel(chapter) {
  // TC já traz o nome no título; os demais cursos o guardam no subtítulo.
  return /^Módulo \d+$/.test(chapter.title) && chapter.subtitle
    ? `${chapter.title} — ${chapter.subtitle}`
    : chapter.title;
}

/** null preserva o tema visual e o título historicamente usados em TC. */
export function courseModuleLabel(course, chapters, moduleIndex) {
  if (course === 'tcc') return null;
  return chapters[moduleIndex]?.subtitle || `Módulo ${moduleIndex + 1}`;
}

export function moduleCompletionStorageKey(email, course) {
  return `wr_mod_completions_${course}_${email}`;
}

/** Estado local separado por aluno e curso; dados inválidos não quebram a tela. */
export function readModuleCompletions(key, storage) {
  try {
    const raw = (storage || globalThis.localStorage).getItem(key);
    const items = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(items) ? items.filter((item) => Number.isInteger(item) && item >= 0 && item < 10) : []);
  } catch {
    return new Set();
  }
}

/** A chave de compartilhamento inclui curso nos novos cursos, evitando
 * colisões no mural; a chave legada de TC permanece inalterada. */
export function moduleSharePayload(session, course, moduleIndex, label) {
  const activeCourse = course || session?.course || 'tcc';
  return {
    action: 'publish',
    actor_email: session?.email,
    access_code: session?.code,
    course: activeCourse,
    kind: 'module',
    title: label,
    message: `concluiu o módulo “${label}”.`,
    source_id: activeCourse === 'tcc' ? `module:${moduleIndex}` : `module:${activeCourse}:${moduleIndex}`,
  };
}
