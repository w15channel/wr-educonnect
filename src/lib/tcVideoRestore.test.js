import { describe, expect, it } from 'vitest';
import { MODULE1_VIDEO_LESSONS } from './lessonVideos/index.js';
import { buildTcVideoRestorePlan, tcVideoRestorePlanFingerprint } from './lessonVideoImport.js';
import { getVideoSource } from './videoEmbed.js';

const oldVideo = 'https://www.youtube.com/watch?v=xxxxxxxxxxx';
function existingLesson(seed, extra = {}) {
  return {
    id: `tc-${seed.apostila_lesson_id}`, course: 'tcc', module_type: 'apostila', module_number: 1,
    apostila_chapter_id: seed.apostila_chapter_id, apostila_lesson_id: seed.apostila_lesson_id,
    lesson_type: 'video_external', title: 'Título preservado', description: 'Descrição preservada',
    video_url: oldVideo, thumbnail_url: 'https://i.ytimg.com/vi/xxxxxxxxxxx/hqdefault.jpg',
    material_links: 'Material preservado', duration: '00:30:00', is_hidden: false, order: 3,
    ...extra,
  };
}

function applyPlan(rows, plan) {
  const updates = new Map(plan.toUpdate.map(({ existing, payload }) => [existing.id, payload]));
  return rows.map((row) => ({ ...row, ...updates.get(row.id) }));
}

describe('restauração conservadora dos cinco vídeos originais de TC', () => {
  it('altera somente os links e miniaturas automáticas, sem criar aulas nem tocar outros cursos', () => {
    const tc = MODULE1_VIDEO_LESSONS.map((seed, index) => existingLesson(seed, index === 1 ? { course: null } : {}));
    const otherCourse = existingLesson(MODULE1_VIDEO_LESSONS[0], { id: 'psi', course: 'psicanalise' });
    const module2 = existingLesson(MODULE1_VIDEO_LESSONS[0], {
      id: 'm2', apostila_chapter_id: 'mod2', apostila_lesson_id: 'mod2-a1', module_number: 2,
    });
    const rows = [...tc, otherCourse, module2];
    const before = structuredClone(rows);
    const plan = buildTcVideoRestorePlan(rows);
    expect(rows).toEqual(before);
    expect(plan.toUpdate).toHaveLength(5);
    expect(plan.alreadyCorrect).toEqual([]);
    expect(plan.needsReview).toEqual([]);
    plan.toUpdate.forEach(({ seed, payload }) => {
      expect(payload).toEqual({
        video_url: seed.video_url,
        thumbnail_url: `https://i.ytimg.com/vi/${getVideoSource(seed.video_url).videoId}/hqdefault.jpg`,
      });
    });
    const after = applyPlan(rows, plan);
    expect(after.slice(5)).toEqual(before.slice(5));
    after.slice(0, 5).forEach((item, index) => {
      for (const field of ['id', 'course', 'title', 'description', 'lesson_type', 'module_number', 'material_links', 'duration', 'order', 'is_hidden']) {
        expect(item[field]).toEqual(before[index][field]);
      }
    });
    const retry = buildTcVideoRestorePlan(after);
    expect(retry.toUpdate).toEqual([]);
    expect(retry.alreadyCorrect).toHaveLength(5);
    expect(retry.needsReview).toEqual([]);
  });

  it('não trata curso desconhecido como TC e não cria aula substituta', () => {
    const unknown = existingLesson(MODULE1_VIDEO_LESSONS[0], { course: ' ' });
    const plan = buildTcVideoRestorePlan([unknown]);
    expect(plan.toUpdate).toEqual([]);
    expect(plan.needsReview).toHaveLength(5);
  });

  it('não substitui capa personalizada nem troca URLs equivalentes para o mesmo vídeo', () => {
    const [seed1, seed2] = MODULE1_VIDEO_LESSONS;
    const custom = existingLesson(seed1, { thumbnail_url: 'https://example.org/capa.png' });
    const same = existingLesson(seed2, { video_url: `https://www.youtube.com/watch?v=${getVideoSource(seed2.video_url).videoId}` });
    const plan = buildTcVideoRestorePlan([custom, same]);
    expect(plan.toUpdate).toHaveLength(1);
    expect(plan.toUpdate[0].payload).toEqual({ video_url: seed1.video_url });
    expect(plan.alreadyCorrect.map(({ seed }) => seed.apostila_lesson_id)).toEqual(['mod1-a2']);
    expect(plan.needsReview).toHaveLength(3);
  });

  it('identidades ausentes, duplicadas e com vínculos ou tipo divergentes requerem revisão', () => {
    const [a1, a2, a3, a4, a5] = MODULE1_VIDEO_LESSONS;
    const valid = existingLesson(a1);
    const duplicate = existingLesson(a2);
    const plan = buildTcVideoRestorePlan([
      valid, duplicate, { ...duplicate, id: 'duplicada' },
      existingLesson(a3, { apostila_chapter_id: '' }),
      existingLesson(a4, { module_number: 2 }),
      existingLesson(a5, { lesson_type: 'text_written' }),
    ]);
    expect(plan.toUpdate.map(({ existing }) => existing.id)).toEqual([valid.id]);
    expect(plan.needsReview.map(({ reason }) => reason)).toEqual([
      'vínculo de aula duplicado ou ambíguo', 'capítulo da apostila ausente ou divergente',
      'módulo de apresentação ausente ou divergente', 'tipo de aula não é vídeo externo',
    ]);
    const empty = buildTcVideoRestorePlan([]);
    expect(empty.toUpdate).toEqual([]);
    expect(empty.needsReview).toHaveLength(5);
  });

  it('não atualiza ID duplicado, módulo incerto ou aula fora da apostila e sinaliza aula oculta', () => {
    const [a1, a2, a3, a4, a5] = MODULE1_VIDEO_LESSONS;
    const duplicatedId = existingLesson(a1);
    const otherCourse = existingLesson(a2, { id: duplicatedId.id, course: 'psicanalise' });
    const rows = [
      duplicatedId, otherCourse,
      existingLesson(a2, { module_number: null }),
      existingLesson(a3, { module_type: 'tutorial' }),
      existingLesson(a4, { id: null }),
      existingLesson(a5, { is_hidden: true }),
    ];
    const plan = buildTcVideoRestorePlan(rows);
    expect(plan.toUpdate).toHaveLength(1);
    expect(plan.toUpdate[0].seed.apostila_lesson_id).toBe('mod1-a5');
    expect(plan.toUpdate[0].payload).not.toHaveProperty('is_hidden');
    expect(plan.needsReview).toHaveLength(5);
    expect(plan.needsReview.map(({ reason }) => reason)).toContain('aula oculta para alunos; visibilidade preservada');
  });

  it('a impressão é independente da ordem e detecta mudanças nas aulas da prévia', () => {
    const first = existingLesson(MODULE1_VIDEO_LESSONS[0]);
    const second = existingLesson(MODULE1_VIDEO_LESSONS[1]);
    const fingerprint = (rows) => tcVideoRestorePlanFingerprint(buildTcVideoRestorePlan(rows));
    expect(fingerprint([first, second])).toBe(fingerprint([second, first]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, video_url: 'https://youtu.be/aaaaaaaaaaa' }, second]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, is_hidden: true }, second]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, module_number: 2 }, second]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([first, second, { ...first, id: 'duplicate' }]));
  });
});
