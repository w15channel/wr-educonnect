import { describe, expect, it } from 'vitest';
import { getVideoSource } from './videoEmbed.js';
import {
  ALL_CURATED_VIDEO_LESSONS,
  MODULE1_VIDEO_LESSONS,
  MODULE2_VIDEO_LESSONS,
  MODULE3_VIDEO_LESSONS,
  MODULE4_VIDEO_LESSONS,
  MODULE5_VIDEO_LESSONS,
  MODULE6_VIDEO_LESSONS,
  MODULE7_VIDEO_LESSONS,
  MODULE8_VIDEO_LESSONS,
  MODULE9_VIDEO_LESSONS,
  MODULE10_VIDEO_LESSONS,
} from './lessonVideos/index.js';
import { buildCuratedVideoImportPlan, buildLessonSeedPayloads, buildLessonSeedUpdates, findCuratedLessonConflicts, lessonIdentityKey, videoThumbnail } from './lessonVideoImport.js';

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

  it('associa cada aula ao vídeo original correspondente do canal WR Mídia', () => {
    expect(MODULE1_VIDEO_LESSONS.map((lesson) => getVideoSource(lesson.video_url).videoId)).toEqual([
      'Yh49-xNJktk', 'Hx5uDYor3WU', 'ldnoj0X6St4', '46rjHtyY34Q', 'a9Ud_bXLFNM',
    ]);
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

describe('catálogo ativo de TC — somente os vídeos originais do módulo 1', () => {
  it('módulos 2 a 10 não oferecem seleções para importação', () => {
    for (const lessons of [MODULE2_VIDEO_LESSONS, MODULE3_VIDEO_LESSONS, MODULE4_VIDEO_LESSONS,
      MODULE5_VIDEO_LESSONS, MODULE6_VIDEO_LESSONS, MODULE7_VIDEO_LESSONS,
      MODULE8_VIDEO_LESSONS, MODULE9_VIDEO_LESSONS, MODULE10_VIDEO_LESSONS]) {
      expect(lessons).toEqual([]);
    }
    expect(ALL_CURATED_VIDEO_LESSONS).toEqual(MODULE1_VIDEO_LESSONS);
    expect(new Set(ALL_CURATED_VIDEO_LESSONS.map(lessonIdentityKey)).size).toBe(5);
  });

  it('restauração de TC não cria aulas quando os registros não são encontrados', () => {
    const plan = buildCuratedVideoImportPlan('tcc', []);
    expect(plan.toCreate).toEqual([]);
    expect(plan.toUpdate).toEqual([]);
    expect(plan.needsReview).toHaveLength(5);
  });

  it('módulo 1 existente não reintroduz seleções dos módulos 2 a 10', () => {
    const existing = MODULE1_VIDEO_LESSONS.map((seed) => ({ ...seed, course: 'tcc' }));
    expect(buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 6 })).toEqual([]);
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
    expect(payload.video_url).toMatch(/^https:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]{11}$/);
    expect(payload.thumbnail_url).toMatch(/^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/hqdefault\.jpg$/);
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

  it('registros legados sem curso pertencem a TC e não geram duplicatas', () => {
    const existing = [{ id: 'legado', course: null, apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1' }];
    const created = buildLessonSeedPayloads(MODULE1_VIDEO_LESSONS, existing, opts);
    expect(created).toHaveLength(4);
    expect(created.some(({ seed }) => seed.apostila_lesson_id === 'mod1-a1')).toBe(false);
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

describe('verificação de identidades antes da restauração', () => {
  it('aponta duplicatas ou registros sem ID e ignora outros cursos', () => {
    const seed = MODULE1_VIDEO_LESSONS[0];
    const first = { ...seed, course: 'tcc', id: '1' };
    const second = { ...seed, course: null, id: '2' };
    const other = { ...seed, course: 'psicanalise', id: '3' };
    expect(findCuratedLessonConflicts('tcc', [first, second, other])).toHaveLength(1);
    expect(findCuratedLessonConflicts('tcc', [first, other])).toEqual([]);
    expect(findCuratedLessonConflicts('tcc', [{ ...first, id: null }])).toHaveLength(1);
  });
});

describe('buildLessonSeedUpdates (sincronização de vídeos já publicados)', () => {
  const opts = { course: 'tcc' };

  it('sem diferença de vídeo: nada a atualizar (idempotente)', () => {
    const existing = MODULE1_VIDEO_LESSONS.map((seed) => ({
      id: `id-${seed.apostila_lesson_id}`,
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
      video_url: seed.video_url,
      is_hidden: false,
      order: 1,
    }));
    expect(buildLessonSeedUpdates(MODULE1_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('URLs diferentes do mesmo vídeo não sobrescrevem personalizações', () => {
    const seed = MODULE1_VIDEO_LESSONS[2];
    const existing = [{
      id: 'original', course: null, apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
      video_url: `https://www.youtube.com/watch?v=${getVideoSource(seed.video_url).videoId}`,
      title: 'Título personalizado',
    }];
    expect(buildLessonSeedUpdates([seed], existing, opts)).toEqual([]);
  });

  it('troca de vídeo no seed: um update por aula divergente, só campos de vídeo', () => {
    const swapped = { ...MODULE1_VIDEO_LESSONS[0], video_url: 'https://www.youtube.com/watch?v=novovideo123' };
    const seed = [swapped, ...MODULE1_VIDEO_LESSONS.slice(1)];
    const existing = MODULE1_VIDEO_LESSONS.map((l) => ({
      id: `id-${l.apostila_lesson_id}`,
      course: 'tcc',
      title: l.title,
      apostila_chapter_id: l.apostila_chapter_id,
      apostila_lesson_id: l.apostila_lesson_id,
      video_url: l.video_url,
      thumbnail_url: videoThumbnail(l.video_url),
      is_hidden: false,
      order: 1,
    }));
    const toUpdate = buildLessonSeedUpdates(seed, existing, opts);
    expect(toUpdate).toHaveLength(1);
    const { seed: s, existing: e, payload } = toUpdate[0];
    expect(s.apostila_lesson_id).toBe('mod1-a1');
    expect(e.id).toBe('id-mod1-a1');
    expect(payload.video_url).toBe('https://www.youtube.com/watch?v=novovideo123');
    expect(payload.thumbnail_url).toBe('https://i.ytimg.com/vi/novovideo123/hqdefault.jpg');
    expect(payload).not.toHaveProperty('title');
    expect(payload).not.toHaveProperty('description');
    expect(payload).not.toHaveProperty('lesson_type');
    // NUNCA toca posição/visibilidade/módulo — o professor mantém o controle
    expect(payload).not.toHaveProperty('order');
    expect(payload).not.toHaveProperty('is_hidden');
    expect(payload).not.toHaveProperty('module_number');
    expect(payload).not.toHaveProperty('course');
  });

  it('preserva capa personalizada e ignora identidades duplicadas', () => {
    const seed = MODULE1_VIDEO_LESSONS[0];
    const existing = {
      id: 'x1', course: 'tcc', apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id, video_url: 'https://youtu.be/xxxxxxxxxxx',
      thumbnail_url: 'https://example.org/capa-personalizada.png',
    };
    expect(buildLessonSeedUpdates([seed], [existing], opts)[0].payload).toEqual({ video_url: seed.video_url });
    expect(buildLessonSeedUpdates([seed], [existing, { ...existing, id: 'x2' }], opts)).toEqual([]);
  });

  it('aula que ainda não existe não gera update', () => {
    const existing = [
      { id: 'x1', course: 'tcc', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1', video_url: 'https://www.youtube.com/watch?v=antigo00001' },
    ];
    const toUpdate = buildLessonSeedUpdates(MODULE1_VIDEO_LESSONS, existing, opts);
    expect(toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(['mod1-a1']);
  });

  it('escopo por curso: aula de outro curso não gera update nem bloqueia', () => {
    const existing = [
      { id: 'y1', course: 'psicanalise', apostila_chapter_id: 'mod1', apostila_lesson_id: 'mod1-a1', video_url: 'https://www.youtube.com/watch?v=outrors0001' },
    ];
    expect(buildLessonSeedUpdates(MODULE1_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('restaura os cinco vídeos originais quando todas as URLs divergem', () => {
    const existing = MODULE1_VIDEO_LESSONS.map((seed, i) => ({
      id: `pub-${i + 1}`,
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
      video_url: `https://www.youtube.com/watch?v=antigo${i}`,
      order: i + 1,
    }));
    const toUpdate = buildLessonSeedUpdates(MODULE1_VIDEO_LESSONS, existing, opts);
    expect(toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual([
      'mod1-a1', 'mod1-a2', 'mod1-a3', 'mod1-a4', 'mod1-a5',
    ]);
    expect(toUpdate.map(({ payload }) => payload.video_url)).toEqual(MODULE1_VIDEO_LESSONS.map((seed) => seed.video_url));
  });
});
