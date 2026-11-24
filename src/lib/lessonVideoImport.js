// Importação dos vídeos curados do Módulo 1 (src/lib/lessonVideos/mod1.js)
// para a entidade RecordedLesson do Base44.
//
// Por que uma camada pura e testável: a criação em si acontece no browser
// (adminApi exige sessão autenticada — admin/teacher), mas toda a decisão
// DE O QUE criar, NA QUE ORDEM e COM QUAIS CAMPOS vive aqui, onde a suíte
// de testes cobre: idempotência (por apostila_lesson_id + course),
// numeração `order` global e shape exato do payload (igual ao formulário
// "Nova Aula" de Lessons.jsx + course + is_hidden=false).

import { getVideoSource } from './videoEmbed.js';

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
 * @param {Array} seedLessons   aulas do seed (lessonVideos/mod1.js)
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
        duration: '',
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
  }
  return toCreate;
}
