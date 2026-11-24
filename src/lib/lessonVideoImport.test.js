import { describe, expect, it } from 'vitest';
import { getVideoSource } from './videoEmbed.js';
import { ALL_CURATED_VIDEO_LESSONS, MODULE1_VIDEO_LESSONS, MODULE2_VIDEO_LESSONS, MODULE3_VIDEO_LESSONS } from './lessonVideos/index.js';
import { buildLessonSeedPayloads, lessonIdentityKey, videoThumbnail } from './lessonVideoImport.js';

describe('seed do Módulo 1 (lessonVideos/mod1.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod1-a1…a5)', () => {
    expect(MODULE1_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE1_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod1-a1', 'mod1-a2', 'mod1-a3', 'mod1-a4', 'mod1-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE1_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(1);
      expect(lesson.apostila_chapter_id).toBe('mod1');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });

  it('thumbnail derivada do id do vídeo (CDN público do YouTube)', () => {
    const first = MODULE1_VIDEO_LESSONS[0];
    const id = getVideoSource(first.video_url).videoId;
    expect(videoThumbnail(first.video_url)).toBe(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    // url não suportada → vazio (o campo aceita string vazia)
    expect(videoThumbnail('https://exemplo.com/x.mp4')).toBe('');
    expect(videoThumbnail('')).toBe('');
  });
});

describe('seed do Módulo 2 (lessonVideos/mod2.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod2-a1…a5)', () => {
    expect(MODULE2_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE2_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod2-a1', 'mod2-a2', 'mod2-a3', 'mod2-a4', 'mod2-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE2_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(2);
      expect(lesson.apostila_chapter_id).toBe('mod2');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 3 (lessonVideos/mod3.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod3-a1…a5)', () => {
    expect(MODULE3_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE3_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod3-a1', 'mod3-a2', 'mod3-a3', 'mod3-a4', 'mod3-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE3_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(3);
      expect(lesson.apostila_chapter_id).toBe('mod3');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('agregação dos seeds curados (lessonVideos/index.js)', () => {
  it('Módulos 1 + 2 + 3 = 15 aulas, com identidades únicas', () => {
    expect(ALL_CURATED_VIDEO_LESSONS).toHaveLength(15);
    const keys = ALL_CURATED_VIDEO_LESSONS.map(lessonIdentityKey);
    expect(new Set(keys).size).toBe(15);
  });

  it('importação limpa: 15 payloads, order 1–15, 5 por módulo (1 → 2 → 3)', () => {
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, [], { course: 'tcc', startOrder: 1 });
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    for (const moduleNumber of [1, 2, 3]) {
      expect(toCreate.filter(({ payload }) => payload.module_number === moduleNumber)).toHaveLength(5);
    }
  });

  it('Módulo 1 já publicado: importa só os Módulos 2 e 3 (vídeos do 1 intocados)', () => {
    const existing = MODULE1_VIDEO_LESSONS.map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 6 });
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id)).toEqual([
      'mod2-a1', 'mod2-a2', 'mod2-a3', 'mod2-a4', 'mod2-a5',
      'mod3-a1', 'mod3-a2', 'mod3-a3', 'mod3-a4', 'mod3-a5',
    ]);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  });

  it('Módulos 1 e 2 já publicados: importa só o Módulo 3 (vídeos dos 1 e 2 intocados)', () => {
    const existing = [...MODULE1_VIDEO_LESSONS, ...MODULE2_VIDEO_LESSONS].map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 11 });
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id)).toEqual([
      'mod3-a1', 'mod3-a2', 'mod3-a3', 'mod3-a4', 'mod3-a5',
    ]);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([11, 12, 13, 14, 15]);
  });
});

describe('buildLessonSeedPayloads (importação idempotente)', () => {
  const opts = { course: 'tcc', startOrder: 1 };

  it('sem aulas existentes: cria as 5, em ordem global consecutiva', () => {
    const toCreate = buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, [], opts);
    expect(toCreate).toHaveLength(5);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([1, 2, 3, 4, 5]);
    const payload = toCreate[0].payload;
    expect(payload.course).toBe('tcc');
    expect(payload.is_hidden).toBe(false); // disponibilidade pública
    expect(payload.module_type).toBe('apostila');
    expect(payload.module_number).toBe(1);
    expect(payload.lesson_type).toBe('video_external');
    expect(payload.video_url).toMatch(/^https:\/\/(www\.)?youtube\.com\/watch\?v=\w+/);
    expect(payload.thumbnail_url).toMatch(/^https:\/\/i\.ytimg\.com\/vi\/\w+\/hqdefault\.jpg$/);
    // campos vazios do formulário "Nova Aula" também presentes
    for (const field of ['external_url', 'text_content', 'material_links', 'research_links', 'duration']) {
      expect(payload[field]).toBe('');
    }
  });

  it('idempotente: aulas já existentes (mesmo apostila_lesson_id) são puladas', () => {
    const existing = [
      { course: 'tcc', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1', order: 1 },
      { course: 'tcc', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a3', order: 3 },
      { course: 'tcc', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a5', order: 5 },
    ];
    const toCreate = buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 6 });
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(['mod1-a2', 'mod1-a4']);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([6, 7]);
  });

  it('aula existente de OUTRO curso não bloqueia (escopo por curso)', () => {
    const existing = [{ course: 'psicanalise', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1' }];
    const toCreate = buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, existing, opts);
    expect(toCreate).toHaveLength(5);
  });

  it('tudo existente: nada a criar (retorno vazio)', () => {
    const existing = MODULE1_VIDEO_LESSONS.map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    expect(buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('startOrder não numérico cai em 1 (nunca ordem inválida)', () => {
    const toCreate = buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, [], { course: 'tcc', startOrder: Number.NaN });
    expect(toCreate[0].payload.order).toBe(1);
  });

  it('chaves de identidade distintas por capítulo+aula', () => {
    expect(lessonIdentityKey({ apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1' })).toBe('mod1|mod1-a1');
    expect(lessonIdentityKey({})).toBe('|');
    expect(lessonIdentityKey(null)).toBe('|');
  });
});
