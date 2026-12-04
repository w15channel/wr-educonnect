// Importação dos vídeos curados por curso (src/lib/lessonVideos/)
// para a entidade RecordedLesson do Base44.
//
// Por que uma camada pura e testável: a criação/atualização em si acontece
// no browser (adminApi exige sessão autenticada — admin/teacher), mas toda
// a decisão DE O QUE criar, NA QUE ORDEM e COM QUAIS CAMPOS — e, depois
// que um seed muda, DE O QUE ATUALIZAR nas aulas já publicadas — vive
// aqui, onde a suíte de testes cobre: idempotência (por
// apostila_lesson_id + course), numeração `order` global, shape exato do
// payload de criação (igual ao formulário "Nova Aula" de Lessons.jsx +
// course + is_hidden=false) e o payload de atualização de vídeo
// (só campos de vídeo — nunca order/is_hidden/module).

import { getVideoSource } from './videoEmbed.js';
import { getCuratedVideoLessons } from './lessonVideos/index.js';

/**
 * Thumbnail derivada do id do vídeo (CDN público do YouTube — o mesmo que
 * o player usaria; funciona para qualquer URL de vídeo suportada, mas
 * apenas o YouTube tem o padrão estável i.ytimg.com).
 */
export function videoThumbnail(url) {
  const source = getVideoSource(url);
  if (source.kind === 'youtube' && source.videoId) {
    return `https://i.ytimg.com/vi/${source.videoId}/hqdefault.jpg`;
  }
  return '';
}

/** Chave de identidade de uma aula de apostila (escopo do curso). */
export function lessonIdentityKey(lesson) {
  return `${lesson?.apostila_chapter_id || ''}|${lesson?.apostila_lesson_id || ''}`;
}

/**
 * Monta os payloads prontos para `adminApi.create('RecordedLesson', …)`
 * apenas das aulas do seed que AINDA NÃO existem.
 *
 * @param {Array} seedLessons   aulas do seed (lessonVideos/mod2.js, etc.)
 * @param {Array} existingLessons registros atuais do curso (do cache de
 *   lessons da página Aulas)
 * @param {{ course: string, startOrder: number }} opts
 *   course — curso do professor autenticado (tcc etc.); startOrder —
 *   próximo número da sequência GLOBAL `order` (o desbloqueio de módulos
 *   usa contagem linear de aulas, então a ordem é global, não por módulo).
 * @returns {Array<{ seed, payload }>} na ordem do seed
 */
export function buildLessonSeedPayloads(seedLessons, existingLessons, { course, startOrder }) {
  const existing = new Set(
    (existingLessons || [])
      .filter((lesson) => String(lesson?.course || '').toLowerCase() === String(course || '').toLowerCase())
      .map(lessonIdentityKey),
  );
  const toCreate = [];
  let order = Number.isFinite(startOrder) ? Math.max(1, startOrder) : 1;
  for (const seed of seedLessons || []) {
    if (!seed?.apostila_lesson_id) continue;
    if (existing.has(lessonIdentityKey(seed))) continue; // idempotente
    toCreate.push({
      seed,
      payload: {
        course,
        title: seed.title,
        description: seed.description || '',
        lesson_type: seed.lesson_type || 'video_external',
        video_url: seed.video_url || '',
        thumbnail_url: videoThumbnail(seed.video_url),
        external_url: '',
        text_content: '',
        material_links: '',
        research_links: '',
        duration: seed.duration || '',
        module_type: 'apostila',
        module_number: seed.module_number,
        apostila_chapter_id: seed.apostila_chapter_id || '',
        apostila_lesson_id: seed.apostila_lesson_id,
        // Disponibilidade PÚBLICA: visível para os alunos logo após o
        // import (o toggle is_hidden da página Aulas continua valendo).
        is_hidden: false,
        order: order++,
      },
    });
    // Também evita duplicatas dentro da própria lista de seeds.
    existing.add(lessonIdentityKey(seed));
  }
  return toCreate;
}

/**
 * Monta os payloads de `adminApi.update('RecordedLesson', id, …)` para as
 * aulas que JÁ EXISTEM no curso mas cujo vídeo publicado DIFERE do seed
 * (troca de vídeo curado: o seed atualiza e a aula publicada precisa
 * acompanhar). Idempotente no mesmo sentido da criação: aula cujo
 * `video_url` já coincide com o seed não entra no resultado.
 *
 * O payload atualiza SOMENTE os campos de vídeo (title, description,
 * lesson_type, video_url, thumbnail_url) — `order`, `is_hidden`,
 * `module_number` e afins continuam como o professor deixou. Aulas que
 * ainda não existem não entram aqui (cabe a buildLessonSeedPayloads).
 *
 * @param {Array} seedLessons aulas do seed (lessonVideos/mod*.js)
 * @param {Array} existingLessons registros atuais do curso
 * @param {{ course: string }} opts curso do professor autenticado
 * @returns {Array<{ seed, existing, payload }>} na ordem do seed
 */
export function buildLessonSeedUpdates(seedLessons, existingLessons, { course }) {
  const byKey = new Map();
  for (const lesson of existingLessons || []) {
    if (String(lesson?.course || '').toLowerCase() !== String(course || '').toLowerCase()) continue;
    byKey.set(lessonIdentityKey(lesson), lesson);
  }
  const toUpdate = [];
  for (const seed of seedLessons || []) {
    if (!seed?.apostila_lesson_id || !seed?.video_url) continue;
    const existing = byKey.get(lessonIdentityKey(seed));
    if (!existing?.id) continue; // ainda não publicada → criação cuida
    if (String(existing.video_url || '') === String(seed.video_url)) continue; // em sincronia
    toUpdate.push({
      seed,
      existing,
      payload: {
        title: seed.title,
        description: seed.description || '',
        lesson_type: seed.lesson_type || 'video_external',
        video_url: seed.video_url,
        thumbnail_url: videoThumbnail(seed.video_url),
      },
    });
  }
  return toUpdate;
}

/**
 * Plano da importação da página Aulas. A seleção por curso acontece aqui,
 * antes de gerar qualquer payload, para não importar TC noutros cursos.
 *
 * Em TC mantemos a sincronização histórica de vídeos divergentes. Em
 * Psicanálise a importação é apenas de aulas ausentes: registros existentes
 * (inclusive vídeo, título, descrição, duração, posição e visibilidade)
 * pertencem ao professor e não são substituídos pelo seed.
 */
export function buildCuratedVideoImportPlan(course, existingLessons = []) {
  const normalizedCourse = String(course || '').trim().toLowerCase();
  const seedLessons = getCuratedVideoLessons(normalizedCourse);
  if (seedLessons.length === 0) return { toCreate: [], toUpdate: [] };

  const ownLessons = existingLessons.filter(
    (lesson) => String(lesson?.course || '').trim().toLowerCase() === normalizedCourse,
  );
  const startOrder = Math.max(0, ...ownLessons.map((lesson) => Number(lesson?.order) || 0)) + 1;
  return {
    toCreate: buildLessonSeedPayloads(seedLessons, ownLessons, { course: normalizedCourse, startOrder }),
    toUpdate: normalizedCourse === 'tcc'
      ? buildLessonSeedUpdates(seedLessons, ownLessons, { course: normalizedCourse })
      : [],
  };
}
