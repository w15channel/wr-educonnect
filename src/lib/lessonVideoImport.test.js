import { describe, expect, it } from 'vitest';
import { getVideoSource } from './videoEmbed.js';
import {
  ALL_CURATED_VIDEO_LESSONS,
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
import { buildCuratedVideoImportPlan, buildLessonSeedPayloads, buildLessonSeedUpdates, lessonIdentityKey, videoThumbnail } from './lessonVideoImport.js';

describe('videoThumbnail (derivada do id do vídeo)', () => {
  it('thumbnail derivada do id do vídeo (CDN público do YouTube)', () => {
    const first = MODULE2_VIDEO_LESSONS[0];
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

describe('seed do Módulo 4 (lessonVideos/mod4.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod4-a1…a5)', () => {
    expect(MODULE4_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE4_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod4-a1', 'mod4-a2', 'mod4-a3', 'mod4-a4', 'mod4-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE4_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(4);
      expect(lesson.apostila_chapter_id).toBe('mod4');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 5 (lessonVideos/mod5.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod5-a1…a5)', () => {
    expect(MODULE5_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE5_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod5-a1', 'mod5-a2', 'mod5-a3', 'mod5-a4', 'mod5-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE5_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(5);
      expect(lesson.apostila_chapter_id).toBe('mod5');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 6 (lessonVideos/mod6.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod6-a1…a5)', () => {
    expect(MODULE6_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE6_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod6-a1', 'mod6-a2', 'mod6-a3', 'mod6-a4', 'mod6-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE6_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(6);
      expect(lesson.apostila_chapter_id).toBe('mod6');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 7 (lessonVideos/mod7.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod7-a1…a5)', () => {
    expect(MODULE7_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE7_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod7-a1', 'mod7-a2', 'mod7-a3', 'mod7-a4', 'mod7-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE7_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(7);
      expect(lesson.apostila_chapter_id).toBe('mod7');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 8 (lessonVideos/mod8.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod8-a1…a5)', () => {
    expect(MODULE8_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE8_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod8-a1', 'mod8-a2', 'mod8-a3', 'mod8-a4', 'mod8-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE8_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(8);
      expect(lesson.apostila_chapter_id).toBe('mod8');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 9 (lessonVideos/mod9.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod9-a1…a5)', () => {
    expect(MODULE9_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE9_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod9-a1', 'mod9-a2', 'mod9-a3', 'mod9-a4', 'mod9-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE9_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(9);
      expect(lesson.apostila_chapter_id).toBe('mod9');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('seed do Módulo 10 (lessonVideos/mod10.js)', () => {
  it('tem 5 aulas, uma por cada aula do módulo (mod10-a1…a5)', () => {
    expect(MODULE10_VIDEO_LESSONS).toHaveLength(5);
    const ids = MODULE10_VIDEO_LESSONS.map((l) => l.apostila_lesson_id);
    expect([...ids].sort()).toEqual(['mod10-a1', 'mod10-a2', 'mod10-a3', 'mod10-a4', 'mod10-a5']);
  });

  it('todos os vídeos são do YouTube (gratuitos) e parseáveis pelo player', () => {
    for (const lesson of MODULE10_VIDEO_LESSONS) {
      const source = getVideoSource(lesson.video_url);
      expect(source.kind, lesson.apostila_lesson_id).toBe('youtube');
      expect(source.videoId, lesson.apostila_lesson_id).toBeTruthy();
      expect(lesson.module_number).toBe(10);
      expect(lesson.apostila_chapter_id).toBe('mod10');
      expect(lesson.lesson_type).toBe('video_external');
      expect(lesson.title.length).toBeGreaterThan(10);
      expect(lesson.description.length).toBeGreaterThan(30);
    }
  });
});

describe('agregação dos seeds curados (lessonVideos/index.js)', () => {
  it('Módulos 2 a 10 = 45 aulas, com identidades únicas (Módulo 1 sem seed)', () => {
    expect(ALL_CURATED_VIDEO_LESSONS).toHaveLength(45);
    const keys = ALL_CURATED_VIDEO_LESSONS.map(lessonIdentityKey);
    expect(new Set(keys).size).toBe(45);
    expect(ALL_CURATED_VIDEO_LESSONS.some((seed) => seed.module_number === 1)).toBe(false);
  });

  it('importação limpa: 45 payloads, order 1–45, 5 por módulo (2 → … → 10)', () => {
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, [], { course: 'tcc', startOrder: 1 });
    expect(toCreate.map(({ payload }) => payload.order)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
    for (const moduleNumber of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      expect(toCreate.filter(({ payload }) => payload.module_number === moduleNumber)).toHaveLength(5);
    }
  });

  it('Módulo 2 já publicado: importa só os Módulos 3 a 10 (vídeos do 2 intocados)', () => {
    const existing = MODULE2_VIDEO_LESSONS.map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 6 });
    expect(toCreate).toHaveLength(40);
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id).slice(0, 5)).toEqual([
      'mod3-a1', 'mod3-a2', 'mod3-a3', 'mod3-a4', 'mod3-a5',
    ]);
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id).slice(-5)).toEqual([
      'mod10-a1', 'mod10-a2', 'mod10-a3', 'mod10-a4', 'mod10-a5',
    ]);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual(Array.from({ length: 40 }, (_, i) => i + 6));
  });

  it('Módulos 2 e 3 já publicados: importa só os Módulos 4 a 10 (vídeos dos 2 e 3 intocados)', () => {
    const existing = [...MODULE2_VIDEO_LESSONS, ...MODULE3_VIDEO_LESSONS].map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    const toCreate = buildLessonSeedPayloads(ALL_CURATED_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 11 });
    expect(toCreate).toHaveLength(35);
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id).slice(0, 5)).toEqual([
      'mod4-a1', 'mod4-a2', 'mod4-a3', 'mod4-a4', 'mod4-a5',
    ]);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual(Array.from({ length: 35 }, (_, i) => i + 11));
  });
});

describe('restauração do Módulo 1 de TC (estado anterior aos vídeos curados)', () => {
  it('não há seed do Módulo 1 no catálogo de TC', () => {
    expect(ALL_CURATED_VIDEO_LESSONS.filter((seed) => seed.apostila_chapter_id === 'mod1')).toEqual([]);
  });

  it('importação não cria nem substitui aulas do Módulo 1 já registradas', () => {
    // Registros do Módulo 1 como o professor os deixou (vídeos próprios).
    const existing = ['mod1-a1', 'mod1-a2', 'mod1-a3', 'mod1-a4', 'mod1-a5'].map((id, i) => ({
      id: `manual-${id}`,
      course: 'tcc',
      apostila_chapter_id: 'mod1',
      apostila_lesson_id: id,
      module_number: 1,
      video_url: `https://www.youtube.com/watch?v=original${i + 1}`,
      order: i + 1,
      is_hidden: false,
    }));
    const plan = buildCuratedVideoImportPlan('tcc', existing);
    // Nada do Módulo 1 é criado…
    expect(plan.toCreate.some(({ seed }) => seed.module_number === 1)).toBe(false);
    expect(plan.toCreate.every(({ seed }) => seed.apostila_chapter_id !== 'mod1')).toBe(true);
    // …nem atualizado: os vídeos originais do professor permanecem intactos.
    expect(plan.toUpdate).toEqual([]);
  });
});

describe('buildLessonSeedPayloads (importação idempotente)', () => {
  const opts = { course: 'tcc', startOrder: 1 };

  it('sem aulas existentes: cria as 5, em ordem global consecutiva', () => {
    const toCreate = buildLessonSeedPayloads(MODULE2_VIDEO_LESSONS, [], opts);
    expect(toCreate).toHaveLength(5);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([1, 2, 3, 4, 5]);
    const payload = toCreate[0].payload;
    expect(payload.course).toBe('tcc');
    expect(payload.is_hidden).toBe(false); // disponibilidade pública
    expect(payload.module_type).toBe('apostila');
    expect(payload.module_number).toBe(2);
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
      { course: 'tcc', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1', order: 1 },
      { course: 'tcc', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a3', order: 3 },
      { course: 'tcc', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a5', order: 5 },
    ];
    const toCreate = buildLessonSeedPayloads(MODULE2_VIDEO_LESSONS, existing, { course: 'tcc', startOrder: 6 });
    expect(toCreate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(['mod2-a2', 'mod2-a4']);
    expect(toCreate.map(({ payload }) => payload.order)).toEqual([6, 7]);
  });

  it('aula existente de OUTRO curso não bloqueia (escopo por curso)', () => {
    const existing = [{ course: 'psicanalise', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1' }];
    const toCreate = buildLessonSeedPayloads(MODULE2_VIDEO_LESSONS, existing, opts);
    expect(toCreate).toHaveLength(5);
  });

  it('tudo existente: nada a criar (retorno vazio)', () => {
    const existing = MODULE2_VIDEO_LESSONS.map((seed) => ({
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
    }));
    expect(buildLessonSeedPayloads(MODULE2_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('startOrder não numérico cai em 1 (nunca ordem inválida)', () => {
    const toCreate = buildLessonSeedPayloads(MODULE2_VIDEO_LESSONS, [], { course: 'tcc', startOrder: Number.NaN });
    expect(toCreate[0].payload.order).toBe(1);
  });

  it('chaves de identidade distintas por capítulo+aula', () => {
    expect(lessonIdentityKey({ apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1' })).toBe('mod2|mod2-a1');
    expect(lessonIdentityKey({})).toBe('|');
    expect(lessonIdentityKey(null)).toBe('|');
  });
});

describe('buildLessonSeedUpdates (sincronização de vídeos já publicados)', () => {
  const opts = { course: 'tcc' };

  it('sem diferença de vídeo: nada a atualizar (idempotente)', () => {
    const existing = MODULE2_VIDEO_LESSONS.map((seed) => ({
      id: `id-${seed.apostila_lesson_id}`,
      course: 'tcc',
      apostila_chapter_id: seed.apostila_chapter_id,
      apostila_lesson_id: seed.apostila_lesson_id,
      video_url: seed.video_url,
      is_hidden: false,
      order: 1,
    }));
    expect(buildLessonSeedUpdates(MODULE2_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('troca de vídeo no seed: um update por aula divergente, só campos de vídeo', () => {
    const swapped = { ...MODULE2_VIDEO_LESSONS[0], video_url: 'https://www.youtube.com/watch?v=novovideo123' };
    const seed = [swapped, ...MODULE2_VIDEO_LESSONS.slice(1)];
    const existing = MODULE2_VIDEO_LESSONS.map((l) => ({
      id: `id-${l.apostila_lesson_id}`,
      course: 'tcc',
      title: l.title,
      apostila_chapter_id: l.apostila_chapter_id,
      apostila_lesson_id: l.apostila_lesson_id,
      video_url: l.video_url,
      is_hidden: false,
      order: 1,
    }));
    const toUpdate = buildLessonSeedUpdates(seed, existing, opts);
    expect(toUpdate).toHaveLength(1);
    const { seed: s, existing: e, payload } = toUpdate[0];
    expect(s.apostila_lesson_id).toBe('mod2-a1');
    expect(e.id).toBe('id-mod2-a1');
    expect(payload.video_url).toBe('https://www.youtube.com/watch?v=novovideo123');
    expect(payload.thumbnail_url).toBe('https://i.ytimg.com/vi/novovideo123/hqdefault.jpg');
    expect(payload.title).toBe(swapped.title);
    expect(payload.description).toBe(swapped.description);
    expect(payload.lesson_type).toBe('video_external');
    // NUNCA toca posição/visibilidade/módulo — o professor mantém o controle
    expect(payload).not.toHaveProperty('order');
    expect(payload).not.toHaveProperty('is_hidden');
    expect(payload).not.toHaveProperty('module_number');
    expect(payload).not.toHaveProperty('course');
  });

  it('aula que ainda não existe não gera update (cabe à criação)', () => {
    const existing = [
      { id: 'x1', course: 'tcc', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1', video_url: 'https://www.youtube.com/watch?v=antigo00001' },
    ];
    const toUpdate = buildLessonSeedUpdates(MODULE2_VIDEO_LESSONS, existing, opts);
    expect(toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual(['mod2-a1']);
  });

  it('escopo por curso: aula de outro curso não gera update nem bloqueia', () => {
    const existing = [
      { id: 'y1', course: 'psicanalise', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1', video_url: 'https://www.youtube.com/watch?v=outrors0001' },
    ];
    expect(buildLessonSeedUpdates(MODULE2_VIDEO_LESSONS, existing, opts)).toEqual([]);
  });

  it('Módulo 2 todo trocado: 5 updates na ordem do seed (cenário da PR de reposição)', () => {
    const swapped = MODULE2_VIDEO_LESSONS.map((l) => ({ ...l, video_url: 'https://www.youtube.com/watch?v=trocadoXXXX' }));
    const existing = MODULE2_VIDEO_LESSONS.map((l, i) => ({
      id: `pub-${i + 1}`,
      course: 'tcc',
      apostila_chapter_id: l.apostila_chapter_id,
      apostila_lesson_id: l.apostila_lesson_id,
      video_url: l.video_url,
      order: i + 1,
    }));
    const toUpdate = buildLessonSeedUpdates(swapped, existing, opts);
    expect(toUpdate.map(({ seed }) => seed.apostila_lesson_id)).toEqual([
      'mod2-a1', 'mod2-a2', 'mod2-a3', 'mod2-a4', 'mod2-a5',
    ]);
    expect(toUpdate.every(({ payload }) => payload.video_url === 'https://www.youtube.com/watch?v=trocadoXXXX')).toBe(true);
  });
});
