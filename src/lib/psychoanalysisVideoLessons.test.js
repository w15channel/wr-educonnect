import { describe, expect, it } from 'vitest';
import courseWorkbookChapters from '@/components/courses/courseWorkbookChapters';
import { PORTAL_COURSES } from '@/components/courses/portalCourses';
import { parseDurationToMinutes } from '@/lib/durationUtils';
import { getVideoSource } from '@/lib/videoEmbed';
import {
  ALL_CURATED_VIDEO_LESSONS,
  getCuratedVideoLessons,
  PSYCHOANALYSIS_VIDEO_LESSONS,
} from './lessonVideos/index.js';
import {
  buildCuratedVideoImportPlan,
  buildLessonSeedPayloads,
  lessonIdentityKey,
} from './lessonVideoImport.js';

describe('vídeos de Psicanálise', () => {
  const chapters = courseWorkbookChapters('psicanalise');

  it('associa um vídeo diferente a cada uma das 50 aulas da apostila', () => {
    expect(chapters).toHaveLength(10);
    expect(PSYCHOANALYSIS_VIDEO_LESSONS).toHaveLength(50);
    const videoIds = new Set();
    chapters.forEach((chapter, moduleIndex) => {
      const seeds = PSYCHOANALYSIS_VIDEO_LESSONS.filter((lesson) => lesson.module_number === moduleIndex + 1);
      expect(seeds).toHaveLength(5);
      chapter.lessons.forEach((workbookLesson, index) => {
        const seed = seeds[index];
        expect(seed.apostila_chapter_id).toBe(chapter.id);
        expect(seed.apostila_lesson_id).toBe(workbookLesson.id);
        expect(seed.title).toBe(workbookLesson.title);
        expect(seed.lesson_type).toBe('video_external');
        expect(seed.description.length).toBeGreaterThan(60);
        const source = getVideoSource(seed.video_url);
        expect(source.kind).toBe('youtube');
        expect(source.videoId).toMatch(/^[\w-]{11}$/);
        videoIds.add(source.videoId);
        // HH:MM:SS, não MM:SS: o cálculo de carga horária lê 2 campos como horas:minutos.
        expect(seed.duration).toMatch(/^00:\d{2}:\d{2}$/);
        expect(parseDurationToMinutes(seed.duration)).toBeGreaterThanOrEqual(20);
        expect(parseDurationToMinutes(seed.duration)).toBeLessThanOrEqual(30);
      });
    });
    expect(videoIds.size).toBe(50);
    expect(new Set(PSYCHOANALYSIS_VIDEO_LESSONS.map(lessonIdentityKey)).size).toBe(50);
  });

  it('seleciona os seeds por curso e não usa TC para cursos sem seleção', () => {
    expect(PORTAL_COURSES.find((course) => course.id === 'psicanalise').available).toBe(false);
    expect(getCuratedVideoLessons('tcc')).toBe(ALL_CURATED_VIDEO_LESSONS);
    expect(getCuratedVideoLessons('psicanalise')).toBe(PSYCHOANALYSIS_VIDEO_LESSONS);
    for (const course of ['sexologia', 'aconselhamento-familiar', 'desconhecido', '', null, 'constructor']) {
      expect(getCuratedVideoLessons(course)).toEqual([]);
      expect(buildCuratedVideoImportPlan(course, [])).toEqual({ toCreate: [], toUpdate: [] });
    }
    expect(ALL_CURATED_VIDEO_LESSONS).toHaveLength(50);
    expect(ALL_CURATED_VIDEO_LESSONS.every((seed) => !seed.apostila_chapter_id.startsWith('psicanalise-'))).toBe(true);
    expect(PSYCHOANALYSIS_VIDEO_LESSONS.every((seed) => seed.apostila_chapter_id.startsWith('psicanalise-'))).toBe(true);
  });

  it('cria registros com curso, ordem, duração e thumbnails corretos', () => {
    const { toCreate, toUpdate } = buildCuratedVideoImportPlan('psicanalise', []);
    expect(toCreate).toHaveLength(50);
    expect(toUpdate).toEqual([]);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    toCreate.forEach(({ seed, payload }) => {
      expect(payload.course).toBe('psicanalise');
      expect(payload.title).toBe(seed.title);
      expect(payload.duration).toBe(seed.duration);
      expect(payload.video_url).toBe(seed.video_url);
      expect(payload.thumbnail_url).toBe(`https://i.ytimg.com/vi/${getVideoSource(seed.video_url).videoId}/hqdefault.jpg`);
      expect(payload.is_hidden).toBe(false);
      expect(payload.module_type).toBe('apostila');
    });
  });

  it('uma nova execução preserva integralmente aulas e vídeos editados', () => {
    const first = buildCuratedVideoImportPlan('psicanalise', []).toCreate;
    const existing = first.map(({ payload }, index) => ({ ...payload, id: `id-${index}` }));
    Object.assign(existing[0], {
      title: 'Título personalizado', description: 'Descrição editada', duration: '00:22:00',
      video_url: 'https://www.youtube.com/watch?v=xxxxxxxxxxx',
      is_hidden: true, order: 91, module_number: 8,
    });
    const snapshot = structuredClone(existing);
    expect(buildCuratedVideoImportPlan('psicanalise', existing)).toEqual({ toCreate: [], toUpdate: [] });
    expect(existing).toEqual(snapshot);
  });

  it('após falha parcial cria somente o restante e ignora registros de outros cursos', () => {
    const fullPlan = buildCuratedVideoImportPlan('psicanalise', []).toCreate;
    const firstTwelve = fullPlan.slice(0, 12).map(({ payload }, index) => ({ ...payload, id: `saved-${index}` }));
    const anotherCourse = { ...fullPlan[12].payload, course: 'tcc', order: 900, id: 'other' };
    const retry = buildCuratedVideoImportPlan('psicanalise', [...firstTwelve, anotherCourse]);
    expect(retry.toCreate).toHaveLength(38);
    expect(retry.toUpdate).toEqual([]);
    expect(retry.toCreate[0].payload.apostila_lesson_id).toBe(fullPlan[12].payload.apostila_lesson_id);
    expect(retry.toCreate.map(({ payload }) => payload.order)).toEqual(Array.from({ length: 38 }, (_, i) => i + 13));
  });

  it('TC mantém seu comportamento de sincronização e duração vazia', () => {
    const seed = ALL_CURATED_VIDEO_LESSONS[0];
    const existing = [{
      id: 'tc-1', course: 'tcc', apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id, video_url: 'https://www.youtube.com/watch?v=xxxxxxxxxxx',
      title: 'Aula anterior', is_hidden: true, order: 7,
    }];
    const plan = buildCuratedVideoImportPlan('tcc', existing);
    expect(plan.toCreate).toHaveLength(49);
    expect(plan.toCreate[0].payload.order).toBe(8);
    expect(plan.toCreate.every(({ payload }) => payload.duration === '')).toBe(true);
    expect(plan.toUpdate).toHaveLength(1);
    expect(plan.toUpdate[0].payload.video_url).toBe(seed.video_url);
    expect(plan.toUpdate[0].payload).not.toHaveProperty('order');
    expect(plan.toUpdate[0].payload).not.toHaveProperty('is_hidden');
  });

  it('não cria a mesma identidade duas vezes se um seed for repetido', () => {
    const seed = PSYCHOANALYSIS_VIDEO_LESSONS[0];
    const payloads = buildLessonSeedPayloads([seed, seed], [], { course: 'psicanalise', startOrder: 1 });
    expect(payloads).toHaveLength(1);
  });
});
