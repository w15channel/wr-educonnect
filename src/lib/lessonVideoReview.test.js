import { describe, expect, it } from 'vitest';
import { MOD1 } from './apostila/mod1.js';
import { MOD2 } from './apostila/mod2.js';
import { MOD3 } from './apostila/mod3.js';
import { MOD4 } from './apostila/mod4.js';
import { MOD5 } from './apostila/mod5.js';
import { MOD6 } from './apostila/mod6.js';
import { MOD7 } from './apostila/mod7.js';
import { MOD8 } from './apostila/mod8.js';
import { MOD9 } from './apostila/mod9.js';
import { MOD10 } from './apostila/mod10.js';
import { ALL_CURATED_VIDEO_LESSONS, PSYCHOANALYSIS_VIDEO_LESSONS } from './lessonVideos/index.js';
import { buildCuratedVideoImportPlan } from './lessonVideoImport.js';
import { getVideoSource } from './videoEmbed.js';

const chapters = [MOD1, MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10];

function recordsWithOldVideos() {
  return chapters.flatMap((chapter, moduleIndex) => chapter.lessons.map((lesson, lessonIndex) => ({
    id: `tc-${moduleIndex + 1}-${lessonIndex + 1}`,
    course: 'tcc', module_type: 'apostila', module_number: moduleIndex + 1,
    apostila_chapter_id: chapter.id, apostila_lesson_id: lesson.id,
    title: lesson.title, description: 'Descrição anterior', lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=xxxxxxxxxxx', thumbnail_url: 'capa anterior',
    duration: '00:20:00', order: moduleIndex * 5 + lessonIndex + 1, is_hidden: false,
    material_links: 'Material preservado',
  })));
}

describe('retorno das aulas originais de TC e retirada da seleção dos demais módulos', () => {
  it('mantém os dez módulos e as 50 aulas da apostila', () => {
    expect(chapters).toHaveLength(10);
    chapters.forEach((chapter, index) => {
      expect(chapter.id).toBe(`mod${index + 1}`);
      expect(chapter.lessons).toHaveLength(5);
      chapter.lessons.forEach((lesson, lessonIndex) => {
        expect(lesson.id).toBe(`mod${index + 1}-a${lessonIndex + 1}`);
        expect(lesson.content.length).toBeGreaterThan(100);
      });
    });
  });

  it('o catálogo ativo contém apenas as cinco aulas originais vinculadas ao módulo 1', () => {
    expect(ALL_CURATED_VIDEO_LESSONS).toHaveLength(5);
    expect(ALL_CURATED_VIDEO_LESSONS.map((seed) => getVideoSource(seed.video_url).videoId)).toEqual([
      'Yh49-xNJktk', 'Hx5uDYor3WU', 'ldnoj0X6St4', '46rjHtyY34Q', 'a9Ud_bXLFNM',
    ]);
    ALL_CURATED_VIDEO_LESSONS.forEach((seed, index) => {
      expect(seed.apostila_chapter_id).toBe(MOD1.id);
      expect(seed.apostila_lesson_id).toBe(MOD1.lessons[index].id);
      expect(seed.title).toBe(MOD1.lessons[index].title);
    });
  });

  it('o plano de importação restaura apenas o módulo 1 e não altera outras aulas ou cursos', () => {
    const records = recordsWithOldVideos();
    const other = { ...PSYCHOANALYSIS_VIDEO_LESSONS[0], id: 'other', course: 'psicanalise', order: 900 };
    const input = [...records, other];
    const before = structuredClone(input);
    const plan = buildCuratedVideoImportPlan('tcc', input);
    expect(input).toEqual(before); // planejamento não escreve no banco
    expect(plan.toCreate).toEqual([]);
    expect(plan.toUpdate).toHaveLength(5);
    expect(plan.toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(MOD1.lessons.map((lesson) => lesson.id));
    for (const { existing, payload } of plan.toUpdate) {
      expect(existing.module_number).toBe(1);
      for (const field of ['order', 'is_hidden', 'course', 'module_number', 'material_links', 'duration']) {
        expect(payload).not.toHaveProperty(field);
      }
    }
    const updates = new Map(plan.toUpdate.map(({ existing, payload }) => [existing.id, payload]));
    const after = input.map((item) => ({ ...item, ...updates.get(item.id) }));
    expect(after.slice(5)).toEqual(before.slice(5));
    const retry = buildCuratedVideoImportPlan('tcc', after);
    expect(retry.toCreate).toEqual([]);
    expect(retry.toUpdate).toEqual([]);
    expect(retry.alreadyCorrect).toHaveLength(5);
    expect(retry.needsReview).toEqual([]);
  });
});
