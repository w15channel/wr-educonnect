import { describe, expect, it } from 'vitest';
import { MOD2 } from './apostila/mod2.js';
import { MOD3 } from './apostila/mod3.js';
import { MOD4 } from './apostila/mod4.js';
import { MOD5 } from './apostila/mod5.js';
import { MOD6 } from './apostila/mod6.js';
import { MOD7 } from './apostila/mod7.js';
import { MOD8 } from './apostila/mod8.js';
import { MOD9 } from './apostila/mod9.js';
import { MOD10 } from './apostila/mod10.js';
import {
  ALL_CURATED_VIDEO_LESSONS,
  MODULE1_VIDEO_LESSONS,
  PSYCHOANALYSIS_VIDEO_LESSONS,
} from './lessonVideos/index.js';
import { buildCuratedVideoImportPlan, videoThumbnail } from './lessonVideoImport.js';
import { getVideoSource } from './videoEmbed.js';

// URLs da triagem anterior e propostas locais desta revisão. Os testes não
// verificam acesso ao YouTube, conteúdo, incorporação nem adequação clínica.
const replacements = [
  ['mod2-a2', 'fZlpe76TXjU', 'IOGXytA_LcI'],
  ['mod3-a2', 'W0R3EY0B1H4', 'Ed8YqPZvX0k'],
  ['mod3-a3', '8JGecb1gF6s', '1RGS8UiOTSU'],
  ['mod3-a4', 'qSf1l2pHX2o', '9l_i8My1U_8'],
  ['mod3-a5', 'e0U__Z5lk5I', 'jzd_EqQ3AwE'],
  ['mod5-a1', 'tf1ZjTRUZE0', '6mzqhMr5Gzg'],
  ['mod5-a2', 'R7WUrZ4jEqw', 'haovhTiLDng'],
  ['mod5-a4', 'lHFV00LBlZo', 'JmC-J_r-nmQ'],
  ['mod5-a5', 'exsjJGEVqw4', 'uXM83dWkGy0'],
  ['mod6-a1', 'oMGUcOxc2uM', 'sNmTJW1kVWw'],
  ['mod7-a1', 'hrHuSNZuaAI', 'hwEUR3pXVBc'],
  ['mod7-a4', 'fsx_HYpQQuM', '4Ksl-CHYygE'],
  ['mod8-a1', 'jSruaLbuqBY', 'G0fOaTGRjcI'],
  ['mod8-a2', 'GDgWHOB3MNs', '_g43pZtBt1U'],
  ['mod9-a1', 'iR9bWhNf_FM', 'rwe2uLGp8I0'],
  ['mod9-a4', 'kUN5N6Q-DmY', 'NHxJB46wGD8'],
  ['mod10-a3', 'hHcx-w7tk8Y', 'D4lVjGtZQA4'],
  ['mod10-a5', 'kGuHwRmBmGs', 'CEkwxSlcNek'],
];
const videoUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
const previousUrls = new Map(replacements.map(([lesson, previous]) => [lesson, videoUrl(previous)]));
const chapters = [MOD2, MOD3, MOD4, MOD5, MOD6, MOD7, MOD8, MOD9, MOD10];

function recordsBeforeReview() {
  return ALL_CURATED_VIDEO_LESSONS.map((seed, index) => ({
    id: `tc-${seed.apostila_lesson_id}`,
    course: 'tcc',
    apostila_chapter_id: seed.apostila_chapter_id,
    apostila_lesson_id: seed.apostila_lesson_id,
    module_number: seed.module_number,
    module_type: 'apostila',
    title: `Título publicado ${seed.apostila_lesson_id}`,
    description: `Descrição publicada ${seed.apostila_lesson_id}`,
    lesson_type: 'video_external',
    video_url: previousUrls.get(seed.apostila_lesson_id) || seed.video_url,
    thumbnail_url: 'capa anterior',
    duration: '00:42:00',
    material_links: 'Material preservado',
    order: 101 + index * 2,
    is_hidden: index % 2 === 0,
  }));
}

function applyUpdates(records, updates) {
  const byId = new Map(updates.map(({ existing, payload }) => [existing.id, payload]));
  return records.map((record) => ({ ...record, ...(byId.get(record.id) || {}) }));
}

describe('revisão local dos vídeos de TC — módulos 2 a 10', () => {
  it('mantém cinco identidades por módulo vinculadas à apostila e URLs parseáveis', () => {
    const seeds = ALL_CURATED_VIDEO_LESSONS.filter((seed) => seed.module_number >= 2);
    expect(seeds).toHaveLength(45);
    expect(new Set(seeds.map((seed) => seed.apostila_lesson_id)).size).toBe(45);

    for (const [index, chapter] of chapters.entries()) {
      const moduleNumber = index + 2;
      const moduleSeeds = seeds.filter((seed) => seed.module_number === moduleNumber);
      expect(moduleSeeds).toHaveLength(5);
      expect(chapter.lessons).toHaveLength(5);
      chapter.lessons.forEach((lesson, lessonIndex) => {
        const seed = moduleSeeds[lessonIndex];
        expect(seed.apostila_chapter_id).toBe(chapter.id);
        expect(seed.apostila_lesson_id).toBe(lesson.id);
        // Diferença preexistente de concordância, sem alterar a apostila.
        const expectedTitle = lesson.id === 'mod3-a2'
          ? lesson.title.replace('Autoperpetua', 'Autoperpetuam')
          : lesson.title;
        expect(seed.title).toBe(expectedTitle);
        expect(seed.description.length).toBeGreaterThan(60);
        expect(seed.lesson_type).toBe('video_external');
        const source = getVideoSource(seed.video_url);
        expect(source.kind).toBe('youtube');
        expect(source.videoId).toMatch(/^[\w-]{11}$/);
      });
    }
  });

  it('registra as 18 substituições propostas sem voltar aos vídeos anteriores', () => {
    const reviewed = ALL_CURATED_VIDEO_LESSONS.filter((seed) => seed.module_number >= 2);
    const ids = new Set(reviewed.map((seed) => getVideoSource(seed.video_url).videoId));
    for (const [lessonId, previous, proposed] of replacements) {
      const seed = reviewed.find((item) => item.apostila_lesson_id === lessonId);
      expect(seed?.video_url, lessonId).toBe(videoUrl(proposed));
      expect(ids.has(previous), lessonId).toBe(false);
    }
  });

  it('escolhe o vídeo 3.5 pelos tópicos de assertividade, sem alterar título ou apostila', () => {
    const workbook = MOD3.lessons.find((lesson) => lesson.id === 'mod3-a5');
    const seed = ALL_CURATED_VIDEO_LESSONS.find((lesson) => lesson.apostila_lesson_id === workbook.id);
    expect(workbook.title).toContain('Dependência Em Autossuficiência');
    expect(workbook.content).toContain('1. A DIFERENÇA PRÁTICA ENTRE BRAVURA E ASSERTIVIDADE');
    expect(workbook.content).toContain('6. CONSOLIDANDO A MUDANÇA: PRÁTICA FORA DA SESSÃO');
    expect(seed.title).toBe(workbook.title);
    expect(seed.video_url).toBe(videoUrl('jzd_EqQ3AwE'));
    expect(seed.description).toContain('tópicos da apostila');
    expect(seed.description).toContain('assertividade');
  });

  it('simula as trocas com URLs antigas e preserva dados, ordem, visibilidade e outros cursos', () => {
    const tc = recordsBeforeReview();
    // Os registros de outros cursos têm ordem alta e até identidade de TC;
    // não podem influenciar nem receber atualizações do plano de TC.
    const others = [
      { ...tc[6], id: 'outro-curso-mesma-identidade', course: 'psicanalise', order: 9999 },
      { ...PSYCHOANALYSIS_VIDEO_LESSONS[0], id: 'psico', course: 'psicanalise', order: 9998 },
      { ...tc[7], id: 'sexo', course: 'sexologia', order: 9997 },
    ];
    const records = [...tc, ...others];
    const before = structuredClone(records);
    const plan = buildCuratedVideoImportPlan('tcc', records);
    expect(records).toEqual(before); // planejar não escreve nem altera os objetos
    expect(plan.toCreate).toEqual([]);
    expect(plan.toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(replacements.map(([id]) => id));

    for (const { seed, existing, payload } of plan.toUpdate) {
      expect(existing.id).toBe(`tc-${seed.apostila_lesson_id}`);
      expect(payload).toEqual({
        title: seed.title,
        description: seed.description,
        lesson_type: 'video_external',
        video_url: seed.video_url,
        thumbnail_url: videoThumbnail(seed.video_url),
      });
      for (const key of ['order', 'is_hidden', 'course', 'module_number', 'apostila_lesson_id', 'duration', 'material_links']) {
        expect(payload).not.toHaveProperty(key);
      }
    }
    expect(plan.toUpdate.some(({ seed }) => seed.module_number === 1)).toBe(false);

    const after = applyUpdates(records, plan.toUpdate);
    tc.forEach((record, index) => {
      for (const key of ['id', 'course', 'order', 'is_hidden', 'module_number', 'apostila_chapter_id', 'apostila_lesson_id', 'duration', 'material_links']) {
        expect(after[index][key], `${record.id}: ${key}`).toEqual(record[key]);
      }
    });
    expect(after.slice(tc.length)).toEqual(others);
    expect(buildCuratedVideoImportPlan('tcc', after)).toEqual({ toCreate: [], toUpdate: [] });

    // As 27 aulas sem troca de URL NÃO recebem a descrição alterada pelo seed.
    const descriptionOnly = after.filter((record) => (
      record.course === 'tcc' && record.module_number >= 2 && !previousUrls.has(record.apostila_lesson_id)
    ));
    expect(descriptionOnly).toHaveLength(27);
    for (const record of descriptionOnly) {
      const seed = ALL_CURATED_VIDEO_LESSONS.find((item) => item.apostila_lesson_id === record.apostila_lesson_id);
      expect(record.video_url).toBe(seed.video_url);
      expect(record.description).not.toBe(seed.description);
    }
  });

  it('simula aulas ausentes, criação pública e reexecução idempotente', () => {
    const tc = recordsBeforeReview();
    const missingIds = ['mod2-a2', 'mod10-a4']; // uma troca e uma descrição apenas
    const existing = tc.filter((record) => !missingIds.includes(record.apostila_lesson_id));
    const other = { ...tc[0], id: 'outro', course: 'psicanalise', order: 9999 };
    const plan = buildCuratedVideoImportPlan('tcc', [...existing, other]);
    expect(plan.toCreate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(missingIds);
    expect(plan.toUpdate).toHaveLength(17);
    const nextOrder = Math.max(...existing.map((record) => record.order)) + 1;
    plan.toCreate.forEach(({ seed, payload }, index) => {
      expect(payload.course).toBe('tcc');
      expect(payload.video_url).toBe(seed.video_url);
      expect(payload.description).toBe(seed.description);
      expect(payload.thumbnail_url).toBe(videoThumbnail(seed.video_url));
      expect(payload.order).toBe(nextOrder + index);
      expect(payload.is_hidden).toBe(false); // criação é pública
    });
    const after = applyUpdates([...existing, other], plan.toUpdate);
    after.push(...plan.toCreate.map(({ payload }, index) => ({ ...payload, id: `created-${index}` })));
    expect(buildCuratedVideoImportPlan('tcc', after)).toEqual({ toCreate: [], toUpdate: [] });
  });

  it('mantém o módulo 1 e o catálogo de Psicanálise fora das substituições', () => {
    expect(MODULE1_VIDEO_LESSONS).toHaveLength(5);
    expect(replacements.every(([id]) => !id.startsWith('mod1-'))).toBe(true);
    const existing = PSYCHOANALYSIS_VIDEO_LESSONS.map((seed, index) => ({
      ...seed, course: 'psicanalise', id: `psi-${index}`, video_url: videoUrl('xxxxxxxxxxx'), order: index + 1,
    }));
    const before = structuredClone(existing);
    expect(buildCuratedVideoImportPlan('psicanalise', existing)).toEqual({ toCreate: [], toUpdate: [] });
    expect(existing).toEqual(before);
    for (const course of ['sexologia', 'aconselhamento-familiar', 'outro']) {
      expect(buildCuratedVideoImportPlan(course, existing)).toEqual({ toCreate: [], toUpdate: [] });
    }
  });
});
