// Importação dos vídeos curados por curso (src/lib/lessonVideos/)
// para a entidade RecordedLesson do Base44.
//
// Por que uma camada pura e testável: a criação/atualização em si acontece
// no browser (o backend adminSave exige administrador nativo do Base44).
// O planejamento é puro e não escreve nem confirma o estado remoto.
// Em TC, a restauração limita-se a vídeos existentes do módulo 1 e não cria
// aulas nem substitui título, descrição, tipo, posição ou visibilidade.

import { getVideoSource } from './videoEmbed.js';
import { getCuratedVideoLessons } from './lessonVideos/index.js';
import { isThumbnailOfVideo } from './tcVideoRemoval.js';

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

// Registros legados sem curso pertencem a TC, como nas demais consultas da
// aplicação. Nunca tratá-los como pertencentes a outro curso.
function belongsToSeedCourse(lesson, course) {
  const ownCourse = lesson?.course;
  const expected = String(course || '').trim().toLowerCase();
  if (ownCourse === undefined || ownCourse === null || ownCourse === '') return expected === 'tcc';
  return ownCourse === expected;
}

function sameVideo(a, b) {
  if (String(a || '') === String(b || '')) return true;
  const first = getVideoSource(a);
  const second = getVideoSource(b);
  return ['youtube', 'vimeo'].includes(first.kind)
    && first.kind === second.kind && Boolean(first.videoId) && first.videoId === second.videoId;
}

/** Identidades duplicadas ou sem ID devem ser revistas antes de sincronizar. */
export function findCuratedLessonConflicts(course, existingLessons = []) {
  const allowed = new Set(getCuratedVideoLessons(course).map(lessonIdentityKey));
  const groups = new Map();
  for (const lesson of existingLessons || []) {
    if (!belongsToSeedCourse(lesson, course)) continue;
    const key = lessonIdentityKey(lesson);
    if (!allowed.has(key)) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(lesson);
  }
  return [...groups.entries()]
    .filter(([, lessons]) => lessons.length > 1 || !lessons[0]?.id)
    .map(([identity, lessons]) => ({ identity, lessons }));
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
      .filter((lesson) => belongsToSeedCourse(lesson, course))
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

function videoUpdatePayload(existing, seed) {
  const payload = { video_url: seed.video_url };
  if (isThumbnailOfVideo(existing.thumbnail_url, existing.video_url)) {
    payload.thumbnail_url = videoThumbnail(seed.video_url);
  }
  return payload;
}

/**
 * Monta os payloads de `adminApi.update('RecordedLesson', id, …)` para as
 * aulas que JÁ EXISTEM no curso mas cujo vídeo publicado DIFERE do seed
 * (troca de vídeo curado: o seed atualiza e a aula publicada precisa
 * acompanhar). Aulas com o mesmo vídeo não entram no resultado, inclusive
 * quando YouTube/Vimeo usam endereços diferentes para o mesmo ID.
 *
 * O payload só altera video_url e, quando a capa for a miniatura automática
 * do vídeo anterior, thumbnail_url. Título, descrição, tipo, posição,
 * visibilidade e capas personalizadas permanecem como estão. Identidades
 * duplicadas ou ainda não existentes não geram atualizações.
 *
 * @param {Array} seedLessons aulas do seed (lessonVideos/mod*.js)
 * @param {Array} existingLessons registros atuais do curso
 * @param {{ course: string }} opts curso do professor autenticado
 * @returns {Array<{ seed, existing, payload }>} na ordem do seed
 */
export function buildLessonSeedUpdates(seedLessons, existingLessons, { course }) {
  const byKey = new Map();
  for (const lesson of existingLessons || []) {
    if (!belongsToSeedCourse(lesson, course)) continue;
    const key = lessonIdentityKey(lesson);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(lesson);
  }
  const toUpdate = [];
  for (const seed of seedLessons || []) {
    if (!seed?.apostila_lesson_id || !seed?.video_url) continue;
    const matches = byKey.get(lessonIdentityKey(seed)) || [];
    const existing = matches.length === 1 ? matches[0] : null;
    if (!existing?.id || sameVideo(existing.video_url, seed.video_url)) continue;
    toUpdate.push({ seed, existing, payload: videoUpdatePayload(existing, seed) });
  }
  return toUpdate;
}

/**
 * Restauração conservadora do módulo 1 de TC: somente registros existentes,
 * com identidade, módulo de apresentação e tipo de vídeo inequívocos.
 * Ausências, duplicatas e aulas ocultas são informadas para revisão manual.
 * Não cria aulas, não altera outros cursos nem executa chamadas de rede.
 */
export function buildTcVideoRestorePlan(records = []) {
  const rows = Array.isArray(records) ? records : [];
  const normalized = (value) => String(value ?? '').trim().toLowerCase();
  const tc = rows.filter((lesson) => belongsToSeedCourse(lesson, 'tcc'));
  const idCounts = new Map();
  for (const row of rows) {
    if (row?.id) idCounts.set(String(row.id), (idCounts.get(String(row.id)) || 0) + 1);
  }
  const toUpdate = [];
  const alreadyCorrect = [];
  const needsReview = [];
  for (const seed of getCuratedVideoLessons('tcc')) {
    const candidates = tc.filter((lesson) => normalized(lesson?.apostila_lesson_id) === normalized(seed.apostila_lesson_id));
    const review = (reason) => needsReview.push({ seed, candidates, reason });
    if (!candidates.length) {
      review('aula não localizada entre os registros retornados');
      continue;
    }
    if (candidates.length !== 1) {
      review('vínculo de aula duplicado ou ambíguo');
      continue;
    }
    const existing = candidates[0];
    if (!existing?.id || idCounts.get(String(existing.id)) > 1) {
      review('identificador ausente ou duplicado');
      continue;
    }
    if (normalized(existing.apostila_chapter_id) !== normalized(seed.apostila_chapter_id)) {
      review('capítulo da apostila ausente ou divergente');
      continue;
    }
    if ((normalized(existing.module_type) || 'apostila') !== 'apostila') {
      review('aula não está vinculada a um módulo da apostila');
      continue;
    }
    const rawNumber = existing.module_number;
    if (rawNumber === null || rawNumber === undefined || String(rawNumber).trim() === '' || Number(rawNumber) !== 1) {
      review('módulo de apresentação ausente ou divergente');
      continue;
    }
    if ((normalized(existing.lesson_type) || 'video_external') !== 'video_external') {
      review('tipo de aula não é vídeo externo');
      continue;
    }
    if (existing.is_hidden) review('aula oculta para alunos; visibilidade preservada');
    if (sameVideo(existing.video_url, seed.video_url)) {
      alreadyCorrect.push({ seed, existing });
    } else {
      toUpdate.push({ seed, existing, payload: videoUpdatePayload(existing, seed) });
    }
  }
  return { toUpdate, alreadyCorrect, needsReview };
}

// Detecta alterações entre prévia e confirmação. Não há garantia de
// atomicidade nem proteção contra gravações concorrentes após a releitura.
export function tcVideoRestorePlanFingerprint(plan) {
  const record = (row) => ({
    id: row?.id ?? null, course: row?.course ?? null, title: row?.title ?? null,
    module_type: row?.module_type ?? null, module_number: row?.module_number ?? null,
    apostila_chapter_id: row?.apostila_chapter_id ?? null,
    apostila_lesson_id: row?.apostila_lesson_id ?? null, lesson_type: row?.lesson_type ?? null,
    video_url: row?.video_url ?? null, thumbnail_url: row?.thumbnail_url ?? null,
    is_hidden: row?.is_hidden ?? null, updated_date: row?.updated_date ?? null,
  });
  const entry = ({ seed, existing, candidates, payload, reason }) => JSON.stringify({
    seed: seed?.apostila_lesson_id ?? null, target: seed?.video_url ?? null,
    existing: existing ? record(existing) : null,
    candidates: candidates ? candidates.map((row) => JSON.stringify(record(row))).sort() : null,
    payload: payload ?? null, reason: reason ?? null,
  });
  return JSON.stringify({
    toUpdate: (plan?.toUpdate || []).map(entry).sort(),
    alreadyCorrect: (plan?.alreadyCorrect || []).map(entry).sort(),
    needsReview: (plan?.needsReview || []).map(entry).sort(),
  });
}

/**
 * Plano da importação da página Aulas. A seleção por curso acontece aqui,
 * antes de gerar qualquer payload, para não importar TC noutros cursos.
 *
 * Em TC não cria aulas e inclui pendências para revisão manual. Em Psicanálise
 * a importação continua sendo apenas de aulas ausentes: registros existentes
 * pertencem ao professor e não são substituídos pelo seed.
 */
export function buildCuratedVideoImportPlan(course, existingLessons = []) {
  const normalizedCourse = String(course || '').trim().toLowerCase();
  const seedLessons = getCuratedVideoLessons(normalizedCourse);
  if (seedLessons.length === 0) return { toCreate: [], toUpdate: [] };
  if (normalizedCourse === 'tcc') {
    return { toCreate: [], ...buildTcVideoRestorePlan(existingLessons) };
  }

  const ownLessons = existingLessons.filter((lesson) => belongsToSeedCourse(lesson, normalizedCourse));
  const startOrder = Math.max(0, ...ownLessons.map((lesson) => Number(lesson?.order) || 0)) + 1;
  return {
    toCreate: buildLessonSeedPayloads(seedLessons, ownLessons, { course: normalizedCourse, startOrder }),
    toUpdate: [],
  };
}
