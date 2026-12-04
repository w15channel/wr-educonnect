import { describe, expect, it } from 'vitest';
import { buildTcVideoRemovalPlan, tcVideoRemovalPlanFingerprint } from './tcVideoRemoval.js';

const video = 'https://www.youtube.com/watch?v=abcDEF12345';
function lesson(moduleNumber, index, extra = {}) {
  return {
    id: `m${moduleNumber}-${index}`, course: 'tcc', module_type: 'apostila',
    module_number: moduleNumber, apostila_chapter_id: `mod${moduleNumber}`,
    apostila_lesson_id: `mod${moduleNumber}-a${index}`, title: `Aula ${moduleNumber}.${index}`,
    lesson_type: 'video_external', video_url: video,
    thumbnail_url: 'https://i.ytimg.com/vi/abcDEF12345/hqdefault.jpg',
    duration: '00:30:00', description: 'Descrição preservada', order: moduleNumber * 5 + index,
    is_hidden: false, material_links: 'Material preservado', research_links: 'Pesquisa preservada',
    ...extra,
  };
}

function applyPlan(records, plan) {
  const updates = new Map(plan.toClear.map(({ existing, payload }) => [existing.id, payload]));
  return records.map((item) => ({ ...item, ...updates.get(item.id) }));
}

describe('planejamento da retirada de vídeos de TC', () => {
  it('planeja 45 links dos módulos 2–10, preserva módulo 1, outros cursos e todos os dados fora dos vídeos', () => {
    const tc = Array.from({ length: 10 }, (_, moduleIndex) => (
      Array.from({ length: 5 }, (_, lessonIndex) => lesson(moduleIndex + 1, lessonIndex + 1))
    )).flat();
    const others = [lesson(2, 1, { id: 'outro', course: 'psicanalise' }), lesson(10, 1, { id: 'sexo', course: 'sexologia' })];
    const records = [...tc, ...others];
    const before = structuredClone(records);
    const plan = buildTcVideoRemovalPlan(records);
    expect(records).toEqual(before);
    expect(plan.toClear).toHaveLength(45);
    expect(plan.needsReview).toEqual([]);
    expect(plan.toClear.every(({ moduleNumber }) => moduleNumber >= 2 && moduleNumber <= 10)).toBe(true);
    expect(plan.toClear.every(({ payload }) => JSON.stringify(payload) === JSON.stringify({ video_url: '', thumbnail_url: '' }))).toBe(true);

    const after = applyPlan(records, plan);
    expect(after.slice(0, 5)).toEqual(before.slice(0, 5));
    expect(after.slice(50)).toEqual(others);
    after.slice(5, 50).forEach((item, index) => {
      expect(item.video_url).toBe('');
      expect(item.thumbnail_url).toBe('');
      for (const key of ['id', 'course', 'title', 'description', 'module_number', 'apostila_lesson_id', 'duration', 'order', 'is_hidden', 'material_links', 'research_links']) {
        expect(item[key]).toEqual(before[index + 5][key]);
      }
    });
    expect(buildTcVideoRemovalPlan(after)).toEqual({ toClear: [], needsReview: [] });
  });

  it('inclui curso legado, mas encaminha à revisão a aula cujo módulo de apresentação é incerto', () => {
    const legacy = lesson(2, 1, { course: null, module_number: null });
    const blank = lesson(10, 1, { course: '', apostila_chapter_id: '', apostila_lesson_id: '' });
    const plan = buildTcVideoRemovalPlan([legacy, blank]);
    expect(plan.toClear.map(({ moduleNumber }) => moduleNumber)).toEqual([10]);
    expect(plan.needsReview).toHaveLength(1);
    expect(plan.needsReview[0].reason).toBe('módulo de apresentação não definido');
  });

  it('não pressupõe TC quando o curso é desconhecido nem quando os IDs indicam outra apostila', () => {
    const unknownCourse = lesson(2, 1, { course: ' ', id: 'curso-inválido' });
    const psiLegacy = lesson(2, 2, {
      course: null, id: 'capítulo-outro-curso', apostila_chapter_id: 'psicanalise-mod2',
      apostila_lesson_id: 'psicanalise-aula6',
    });
    const plan = buildTcVideoRemovalPlan([unknownCourse, psiLegacy]);
    expect(plan.toClear).toEqual([]);
    expect(plan.needsReview).toHaveLength(1);
    expect(plan.needsReview[0].reason).toBe('capítulo da apostila não reconhecido');
  });

  it('não remove capas personalizadas ou miniaturas de outro vídeo', () => {
    const custom = lesson(2, 1, { thumbnail_url: 'https://example.org/capa.png' });
    const different = lesson(2, 2, { thumbnail_url: 'https://i.ytimg.com/vi/xxxxxxxxxxx/hqdefault.jpg' });
    const webp = lesson(2, 3, { thumbnail_url: 'https://i.ytimg.com/vi_webp/abcDEF12345/hqdefault.webp' });
    const plan = buildTcVideoRemovalPlan([custom, different, webp]);
    expect(plan.toClear.map(({ payload }) => payload)).toEqual([
      { video_url: '' }, { video_url: '' }, { video_url: '', thumbnail_url: '' },
    ]);
  });

  it('encaminha módulos inconsistentes, não identificados, inválidos ou sem ID à revisão manual', () => {
    const conflict = lesson(2, 1, { apostila_lesson_id: 'mod1-a1' });
    const unknown = lesson(2, 2, { module_number: '', apostila_chapter_id: '', apostila_lesson_id: '' });
    const invalid = lesson(2, 3, { module_number: 12 });
    const missingId = lesson(2, 4, { id: null });
    const tutorial = lesson(3, 1, { module_type: 'tutorial' });
    const plan = buildTcVideoRemovalPlan([conflict, unknown, invalid, missingId, tutorial]);
    expect(plan.toClear).toEqual([]);
    expect(plan.needsReview.map(({ reason }) => reason)).toEqual([
      'vínculos de módulo divergentes', 'módulo não identificado', 'número de módulo inválido',
      'registro sem identificador', 'módulo não é da apostila',
    ]);
  });

  it('não escreve duas vezes em registros repetidos e não trata tutoriais avulsos como módulo da apostila', () => {
    const duplicate = lesson(2, 1);
    const standalone = lesson(2, 2, { id: 'tutorial', module_type: 'tutorial', module_number: '', apostila_chapter_id: '', apostila_lesson_id: '' });
    const plan = buildTcVideoRemovalPlan([duplicate, { ...duplicate }, standalone]);
    expect(plan.toClear).toEqual([]);
    expect(plan.needsReview).toHaveLength(1);
    expect(plan.needsReview[0].reason).toBe('registro duplicado na consulta');
  });

  it('não altera um vídeo dentro de material externo sem revisão, nem apaga o material', () => {
    const external = lesson(3, 1, { video_url: '', lesson_type: 'content_external', external_url: 'https://youtu.be/abcDEF12345' });
    const both = lesson(3, 2, { lesson_type: 'content_external', external_url: 'https://youtu.be/abcDEF12345' });
    const plan = buildTcVideoRemovalPlan([external, both]);
    expect(plan.toClear).toHaveLength(1);
    expect(plan.toClear[0].payload).not.toHaveProperty('external_url');
    expect(plan.needsReview).toHaveLength(2);
    const after = applyPlan([external, both], plan);
    expect(after.map((item) => item.external_url)).toEqual([external.external_url, both.external_url]);
    expect(buildTcVideoRemovalPlan(after).toClear).toEqual([]);
    expect(buildTcVideoRemovalPlan(after).needsReview).toHaveLength(2);
  });

  it('sinaliza vídeos ou arquivos incertos nos links de apoio e pesquisa sem apagá-los', () => {
    const linked = lesson(4, 1, {
      video_url: '', external_url: '',
      material_links: 'https://exemplo.com/documento.pdf,https://www.instagram.com/reel/123',
      research_links: 'Apresentação|https://youtu.be/abcDEF12345,Arquivo|https://drive.google.com/file/d/test/preview',
    });
    const plan = buildTcVideoRemovalPlan([linked]);
    expect(plan.toClear).toEqual([]);
    expect(plan.needsReview).toHaveLength(1);
    expect(plan.needsReview[0].reason).toContain('materiais de suporte');
    expect(plan.needsReview[0].reason).toContain('links de pesquisa');
    expect(linked.material_links).toContain('instagram.com');
    expect(linked.research_links).toContain('youtu.be');
  });

  it('a impressão da prévia é independente da ordem e detecta mudanças de URL, título e vínculo', () => {
    const first = lesson(2, 1);
    const second = lesson(3, 1);
    const fingerprint = (records) => tcVideoRemovalPlanFingerprint(buildTcVideoRemovalPlan(records));
    expect(fingerprint([first, second])).toBe(fingerprint([second, first]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, video_url: 'https://youtu.be/xxxxxxxxxxx' }, second]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, title: 'Nova aula' }, second]));
    expect(fingerprint([first, second])).not.toBe(fingerprint([{ ...first, module_number: 1 }, second]));
  });
});
