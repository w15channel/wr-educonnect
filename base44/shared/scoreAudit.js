import { academicScoreKey } from './academicScoreScope.js';

const norm = (value) => String(value || '').trim().toLowerCase();
const keyFor = (email, ref) => `${norm(email)}|${String(ref || '')}`;

/** Auditoria somente de leitura: registros parecidos podem ter observações
 * diferentes e nunca devem ser apagados automaticamente. */
export function inspectScoreRecords(items = [], { taskSubmissions = null, examSubmissions = null } = {}) {
  const issues = [];
  const groups = new Map();
  const canonicalPairings = new Map();
  for (const item of items) {
    if (!item?.student_email || !item?.category || !item?.ref_id) {
      issues.push({ type: 'invalid', id: item?.id, student: item?.student_email, ref_id: item?.ref_id });
      continue;
    }
    const key = `${norm(item.student_email)}|${academicScoreKey(item)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
    const match = String(item.ref_id).match(/^therapist_pairing:([^:]+):/);
    if (match) {
      const pairKey = keyFor(item.student_email, match[1]);
      if (!canonicalPairings.has(pairKey)) canonicalPairings.set(pairKey, []);
      canonicalPairings.get(pairKey).push(item.id);
    }
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    issues.push({ type: 'duplicate', student: group[0].student_email, category: group[0].category,
      ref_id: group[0].ref_id, ids: group.map((item) => item.id), count: group.length });
  }
  const taskKeys = taskSubmissions && new Set(taskSubmissions.map((item) => keyFor(item.student_email, item.task_id)));
  const examKeys = examSubmissions && new Set(examSubmissions.map((item) => keyFor(item.student_email, item.exam_id)));
  for (const item of items) {
    const ref = String(item?.ref_id || '');
    if (item?.category === 'therapist' && !ref.startsWith('therapist_pairing:')) {
      const related = canonicalPairings.get(keyFor(item.student_email, ref));
      if (related?.length) issues.push({ type: 'possible_legacy_therapist_duplicate', student: item.student_email, ref_id: ref, ids: [item.id, ...related] });
    }
    if (taskKeys && ['task', 'quiz'].includes(item?.category) && !ref.startsWith('therapist_pairing:')
      && !taskKeys.has(keyFor(item.student_email, ref))) {
      issues.push({ type: 'unconfirmed_task', id: item.id, student: item.student_email, ref_id: ref });
    }
    if (examKeys && item?.category === 'exam' && !examKeys.has(keyFor(item.student_email, ref.replace(/^exam:/, '')))) {
      issues.push({ type: 'unconfirmed_exam', id: item.id, student: item.student_email, ref_id: ref });
    }
    if (item?.category === 'live_attendance' && Number(item.score || 0) !== 0) {
      issues.push({ type: 'live_with_score', id: item.id, student: item.student_email, ref_id: ref });
    }
  }
  return issues;
}
