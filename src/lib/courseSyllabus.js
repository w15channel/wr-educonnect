import { PORTAL_COURSES } from '@/components/courses/portalCourses';
import { COURSE_CURRICULA } from '@/components/courses/courseWorkbookChapters';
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

const TCC_MODULES = [MOD1, MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10];

const ACCENTS = ['#5b5ef4', '#1db89e', '#a855f7', '#f59e0b', '#0ea5e9', '#ec4899'];

// Remove o prefixo "Módulo N —" / "Aula N —" para o título ficar limpo na ementa.
const cleanTitle = (value) =>
  String(value || '').replace(/^(m[óo]dulo|aula)\s*\d+\s*[—–-]\s*/i, '').trim();

function modulesFor(courseId) {
  if (courseId === 'tcc') {
    return TCC_MODULES.map((module) => ({
      title: cleanTitle(module.title),
      lessons: module.lessons.map((lesson) => cleanTitle(lesson.title)),
    }));
  }
  const curriculum = COURSE_CURRICULA[courseId] || [];
  return curriculum.map(([subtitle, lessons]) => ({
    title: subtitle,
    lessons: lessons.map(([title]) => title),
  }));
}

export function buildCourseSyllabus() {
  return PORTAL_COURSES.map((course, index) => {
    const modules = modulesFor(course.id);
    return {
      id: course.id,
      title: course.title,
      qualification: course.qualification,
      description: course.description,
      division: course.division,
      accent: ACCENTS[index % ACCENTS.length],
      modules,
      moduleCount: modules.length,
      lessonCount: modules.reduce((total, module) => total + module.lessons.length, 0),
    };
  });
}