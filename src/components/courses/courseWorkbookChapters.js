import familyCurriculum from '@/components/courses/familyCurriculum';
import psychoanalysisCurriculum, { legacyPsychoanalysisCurriculum } from '@/components/courses/psychoanalysisCurriculum';
import sexualityCurriculum, { legacySexualityCurriculum } from '@/components/courses/sexualityCurriculum';
import elderlyCareCurriculum from '@/components/courses/elderlyCareCurriculum';
import theologicalConsultingCurriculum from '@/components/courses/theologicalConsultingCurriculum';
import educationalCurricula from '@/components/courses/educationalCurricula';
import { PORTAL_COURSES } from '@/components/courses/portalCourses';
import createLessonStarterContent from '@/components/courses/lessonStarterContent';
import {
  behavioralEducationalCurricula,
  behavioralProfissionalCurricula,
} from '@/components/courses/behavioralCurricula';

const curricula = {
  ...educationalCurricula,
  ...behavioralProfissionalCurricula,
  ...behavioralEducationalCurricula,
  'aconselhamento-familiar': familyCurriculum,
  psicanalise: psychoanalysisCurriculum,
  sexologia: sexualityCurriculum,
  'cuidados-idosos': elderlyCareCurriculum,
  'consultoria-teologica': theologicalConsultingCurriculum,
};

export const COURSE_CURRICULA = curricula;

function emptyCourseWorkbook(course) {
  return Array.from({ length: 10 }, (_, moduleIndex) => {
    const moduleNumber = moduleIndex + 1;
    return {
      id: `${course}-mod${moduleNumber}`,
      title: `Módulo ${moduleNumber}`,
      subtitle: 'Conteúdo em preparação',
      colorLight: 'text-course',
      bgLight: 'bg-course/10',
      lessons: Array.from({ length: 5 }, (_, lessonIndex) => {
        const lessonNumber = lessonIndex + 1;
        return {
          id: lessonIndex === 0 ? `${course}-aula${moduleNumber}` : `${course}-mod${moduleNumber}-aula${lessonNumber}`,
          title: `Aula ${lessonNumber}`,
          content: '',
        };
      }),
    };
  });
}

export default function courseWorkbookChapters(course) {
  if (!curricula[course] && PORTAL_COURSES.some((item) => item.id === course)) return emptyCourseWorkbook(course);
  return (curricula[course] || []).map(([subtitle, lessons], index) => ({
    id: `${course}-mod${index + 1}`,
    title: `Módulo ${index + 1}`,
    subtitle,
    colorLight: 'text-course',
    bgLight: 'bg-course/10',
    lessons: lessons.map(([title, content], lessonIndex) => {
      const starterContent = createLessonStarterContent(course, subtitle, title);
      const filled = Boolean(String(content || '').trim());
      const useStarterContent = !filled && Boolean(starterContent);
      // Um registro salvo vazio não deve esconder a apostila nova; para a
      // Psicanálise vale o comportamento testado: a edição vazia é preservada.
      const fallbackOnEmptyContent = course !== 'psicanalise' && (useStarterContent || filled);
      // Registros antigos que salvaram apenas o texto provisório não devem
      // esconder a apostila completa publicada depois.
      const previousDefaultContent = course === 'psicanalise'
        ? legacyPsychoanalysisCurriculum[index]?.[1]?.[lessonIndex]?.[1]
        : course === 'sexologia'
          ? legacySexualityCurriculum[index]?.[1]?.[lessonIndex]?.[1]
          : filled && starterContent
            ? starterContent
            : undefined;
      return {
        id: lessonIndex === 0 ? `${course}-aula${index + 1}` : `${course}-mod${index + 1}-aula${lessonIndex + 1}`,
        title: `Aula ${lessonIndex + 1} — ${title}`,
        content: useStarterContent ? starterContent : (content || ''),
        ...(fallbackOnEmptyContent ? { fallbackOnEmptyContent: true } : {}),
        ...(previousDefaultContent ? { previousDefaultContent } : {}),
      };
    }),
  }));
}