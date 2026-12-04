import { getVideoSource } from './videoEmbed.js';

const normalize = (value) => String(value ?? '').trim().toLowerCase();
// Compatível com o escopo usado pela página: somente tcc ou campo ausente /
// vazio é legado de TC. Valores não reconhecidos não autorizam alteração.
const isTc = (lesson) => lesson?.course === 'tcc' || lesson?.course === ''
  || lesson?.course === null || lesson?.course === undefined;

function moduleFromLesson(lesson) {
  const numbers = [];
  const rawNumber = lesson?.module_number;
  if (rawNumber !== undefined && rawNumber !== null && String(rawNumber).trim() !== '') {
    const number = Number(rawNumber);
    if (!Number.isInteger(number) || number < 1 || number > 10) {
      return { reason: 'número de módulo inválido' };
    }
    numbers.push(number);
  }
  const chapterValue = normalize(lesson?.apostila_chapter_id);
  const lessonValue = normalize(lesson?.apostila_lesson_id);
  const chapter = /^mod(10|[1-9])$/.exec(chapterValue);
  const linkedLesson = /^mod(10|[1-9])-a[1-5]$/.exec(lessonValue);
  if (chapterValue && !chapter) return { reason: 'capítulo da apostila não reconhecido' };
  if (lessonValue && !linkedLesson) return { reason: 'aula da apostila não reconhecida' };
  if (chapter) numbers.push(Number(chapter[1]));
  if (linkedLesson) numbers.push(Number(linkedLesson[1]));
  if (new Set(numbers).size > 1) return { reason: 'vínculos de módulo divergentes' };
  if (!numbers.length) return { reason: 'módulo não identificado' };
  return { number: numbers[0] };
}

function hasExplicitModuleNumber(lesson) {
  return lesson?.module_number !== undefined && lesson?.module_number !== null
    && String(lesson.module_number).trim() !== '';
}

function looksLikeVideoLink(url) {
  const source = getVideoSource(String(url || '').trim());
  return ['youtube', 'vimeo', 'file'].includes(source.kind)
    || (source.kind === 'iframe' && ['Instagram', 'Facebook', 'TikTok', 'Google Drive'].includes(source.provider));
}

function videoLinkFields(lesson) {
  const fields = [];
  if (looksLikeVideoLink(lesson?.external_url)) fields.push('material externo');
  const materialLinks = String(lesson?.material_links || '').split(',').map((part) => part.trim());
  if (materialLinks.some(looksLikeVideoLink)) fields.push('materiais de suporte');
  const researchLinks = String(lesson?.research_links || '').split(',').map((part) => part.split('|').pop().trim());
  if (researchLinks.some(looksLikeVideoLink)) fields.push('links de pesquisa');
  return fields;
}

// Só altera a miniatura se ela for claramente a miniatura automática do
// vídeo removido ou substituído. Capas personalizadas permanecem no registro.
export function isThumbnailOfVideo(thumbnail, videoUrl) {
  const source = getVideoSource(videoUrl);
  if (source.kind !== 'youtube' || !source.videoId || !thumbnail) return false;
  try {
    const url = new URL(thumbnail);
    const segments = url.pathname.split('/').filter(Boolean);
    return ['i.ytimg.com', 'img.youtube.com'].includes(url.hostname.toLowerCase())
      && ['vi', 'vi_webp'].includes(segments[0]) && segments[1] === source.videoId;
  } catch {
    return false;
  }
}

/**
 * Planeja a retirada dos links de vídeo das aulas de TC dos módulos 2–10.
 * Não modifica as entradas nem executa chamadas de rede. Não exclui aulas,
 * apostila, progresso, resumos, ordem ou outros cursos. Metadados ambíguos
 * e vídeos armazenados como material externo exigem revisão manual.
 */
export function buildTcVideoRemovalPlan(records = []) {
  const rows = Array.isArray(records) ? records : [];
  const idCounts = new Map();
  for (const record of rows) {
    if (record?.id) idCounts.set(String(record.id), (idCounts.get(String(record.id)) || 0) + 1);
  }
  const toClear = [];
  const needsReview = [];
  const duplicateReports = new Set();

  for (const lesson of rows) {
    if (!isTc(lesson)) continue;
    const hasVideo = Boolean(String(lesson?.video_url || '').trim());
    const externalVideoFields = videoLinkFields(lesson);
    if (!hasVideo && !externalVideoFields.length) continue;

    const module = moduleFromLesson(lesson);
    const moduleType = normalize(lesson?.module_type) || 'apostila';
    if (moduleType !== 'apostila') {
      // Tutoriais e materiais avulsos não fazem parte da seleção da apostila.
      // Se estiverem numerados nos módulos-alvo, assinale para revisão.
      if ((module.number >= 2 && module.number <= 10) || (module.reason && module.reason !== 'módulo não identificado')) {
        needsReview.push({ existing: lesson, reason: module.reason || 'módulo não é da apostila' });
      }
      continue;
    }
    if (module.reason) {
      needsReview.push({ existing: lesson, reason: module.reason });
      continue;
    }
    // A página agrupa aulas sem module_number pela ordem global. Um vínculo
    // da apostila, isoladamente, não prova em qual módulo o aluno a vê.
    if (!hasExplicitModuleNumber(lesson)) {
      needsReview.push({ existing: lesson, reason: 'módulo de apresentação não definido' });
      continue;
    }
    if (module.number === 1) continue;
    if (!lesson?.id) {
      needsReview.push({ existing: lesson, reason: 'registro sem identificador' });
      continue;
    }
    if (idCounts.get(String(lesson.id)) > 1) {
      if (!duplicateReports.has(String(lesson.id))) {
        duplicateReports.add(String(lesson.id));
        needsReview.push({ existing: lesson, reason: 'registro duplicado na consulta' });
      }
      continue;
    }
    if (externalVideoFields.length) {
      needsReview.push({ existing: lesson, reason: `possível vídeo em ${externalVideoFields.join(', ')}` });
    }
    if (!hasVideo) continue;

    const payload = { video_url: '' };
    if (isThumbnailOfVideo(lesson.thumbnail_url, lesson.video_url)) payload.thumbnail_url = '';
    toClear.push({ existing: lesson, moduleNumber: module.number, payload });
  }
  return { toClear, needsReview };
}

// Usada para detectar alterações entre a prévia e a confirmação. Não é uma
// transação: alterações concorrentes ainda podem ocorrer durante os updates.
export function tcVideoRemovalPlanFingerprint(plan) {
  const entry = ({ existing, moduleNumber, payload, reason }) => JSON.stringify({
    id: existing?.id ?? null,
    course: existing?.course ?? null,
    title: existing?.title ?? null,
    module_type: existing?.module_type ?? null,
    module_number: existing?.module_number ?? null,
    apostila_chapter_id: existing?.apostila_chapter_id ?? null,
    apostila_lesson_id: existing?.apostila_lesson_id ?? null,
    lesson_type: existing?.lesson_type ?? null,
    video_url: existing?.video_url ?? null,
    thumbnail_url: existing?.thumbnail_url ?? null,
    external_url: existing?.external_url ?? null,
    material_links: existing?.material_links ?? null,
    research_links: existing?.research_links ?? null,
    is_hidden: existing?.is_hidden ?? null,
    updated_date: existing?.updated_date ?? null,
    moduleNumber: moduleNumber ?? null,
    payload: payload ?? null,
    reason: reason ?? null,
  });
  return JSON.stringify({
    toClear: (plan?.toClear || []).map(entry).sort(),
    needsReview: (plan?.needsReview || []).map(entry).sort(),
  });
}
