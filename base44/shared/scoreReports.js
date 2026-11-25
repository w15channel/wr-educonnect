import { fetchAllEntityRecords } from './scoreCache.js';
import { inspectScoreRecords } from './scoreAudit.js';

const norm = (value) => String(value || '').trim().toLowerCase();

/** As auditorias identificam ocorrências sem apagar notas ou alterar caches. */
export async function buildAllScoreAuditReport(entities) {
  const scoreItems = await fetchAllEntityRecords(entities.ScoreItem);
  return {
    success: true, dryRun: true, totalScoreItemsScanned: scoreItems.length,
    deletedLegacyTherapist: 0, deletedExactDuplicates: 0, totalDeleted: 0,
    issues: inspectScoreRecords(scoreItems), ranAt: new Date().toISOString(),
    note: 'Auditoria somente de leitura. Nenhum registro foi apagado; revise as ocorrências antes de qualquer ação.',
  };
}

export async function buildBatchScoreAuditReport(entities, payload = {}) {
  const offset = Math.max(0, Math.floor(Number(payload.offset) || 0));
  const [accessCodes, items, taskSubmissions, examSubmissions] = await Promise.all([
    fetchAllEntityRecords(entities.AccessCode), fetchAllEntityRecords(entities.ScoreItem),
    fetchAllEntityRecords(entities.TaskSubmission), fetchAllEntityRecords(entities.ExamSubmission),
  ]);
  const emails = [...new Set(accessCodes.map((code) => norm(code.student_email)).filter(Boolean))].sort();
  const batch = new Set(emails.slice(offset, offset + 40));
  const selected = (rows) => rows.filter((row) => batch.has(norm(row.student_email)));
  const issues = inspectScoreRecords(selected(items), {
    taskSubmissions: selected(taskSubmissions), examSubmissions: selected(examSubmissions),
  });
  const count = (type) => issues.filter((issue) => issue.type === type).length;
  const hasMore = offset + batch.size < emails.length;
  return {
    success: true, dryRun: true, totalStudents: emails.length,
    processedRange: [offset, offset + batch.size], studentsInBatch: batch.size,
    hasMore, nextOffset: hasMore ? offset + batch.size : null,
    deleted: 0, failed: 0, studentsRecalculated: 0, issues,
    breakdown: { duplicates: count('duplicate'), orphanTask: count('unconfirmed_task'),
      orphanExam: count('unconfirmed_exam'), liveWithScore: count('live_with_score'), invalid: count('invalid') },
    note: 'Somente relatório; nenhuma nota ou perfil foi alterado. Consulte o próximo lote pelo nextOffset.',
  };
}

/** O nome antigo é mantido por compatibilidade, mas nem dry_run=false apaga
 * registros. Cópias podem conter avaliações ou observações diferentes. */
export async function buildDuplicateScoreReport(entities, payload = {}) {
  const all = await fetchAllEntityRecords(entities.ScoreItem);
  const email = norm(payload.student_email);
  const items = email ? all.filter((item) => norm(item.student_email) === email) : all;
  const issues = inspectScoreRecords(items).filter((issue) =>
    issue.type === 'duplicate' || issue.type === 'possible_legacy_therapist_duplicate');
  return {
    success: true, dryRun: true, student_email: email || null,
    totalItems: items.length, duplicateGroups: issues.length, candidates: issues,
    deletedThisRun: 0, failedThisRun: 0,
    note: 'Relatório somente de leitura. Nenhuma pontuação foi apagada; possíveis duplicatas exigem revisão.',
  };
}

/** A rotina legada creditava o fórum e copiava o total de um e-mail para todas
 * as matrículas. Agora apenas identifica atividades sem ScoreItem para revisão. */
export async function buildRetroForumReport(entities) {
  const [posts, replies, items] = await Promise.all([
    fetchAllEntityRecords(entities.ForumPost), fetchAllEntityRecords(entities.ForumReply),
    fetchAllEntityRecords(entities.ScoreItem),
  ]);
  const postById = new Map(posts.filter((post) => post.id).map((post) => [String(post.id), post]));
  const existing = new Set(items.filter((item) => item.category === 'forum' && item.ref_id && norm(item.student_email))
    .map((item) => JSON.stringify([norm(item.student_email), String(item.ref_id)])));
  const candidates = [];
  const unresolved = [];
  const add = (record, course, type) => {
    const email = norm(record.author_email);
    if (!record.id || !email) {
      unresolved.push({ type, id: record.id || null, reason: 'identidade_ou_id_ausente' });
      return;
    }
    if (!existing.has(JSON.stringify([email, String(record.id)]))) {
      candidates.push({ id: record.id, student_email: email, course, type });
    }
  };
  for (const post of posts) add(post, post.course || 'tcc', 'post');
  for (const reply of replies) {
    const parent = postById.get(String(reply.post_id || ''));
    if (!parent) {
      unresolved.push({ type: 'reply', id: reply.id || null, reason: 'publicacao_pai_ausente' });
    } else if (!norm(parent.author_email)) {
      unresolved.push({ type: 'reply', id: reply.id || null, reason: 'autor_do_pai_ausente' });
    } else if (norm(parent.author_email) !== norm(reply.author_email)) {
      add(reply, parent.course || 'tcc', 'reply');
    }
  }
  return {
    success: true, dryRun: true, created: 0, posts: posts.length, replies: replies.length,
    candidates, unresolved,
    note: 'Somente relatório: nenhuma pontuação ou cache foi alterado. Revise as atividades e as regras de pontuação antes de um recálculo.',
  };
}
