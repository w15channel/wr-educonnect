// Cada curso mantém seu último lote; o ADM reúne esses lotes sem mudar nem
// apagar registros ou certificados antigos. Dados legados não tinham batch_id.
function latestBatch(records) {
  const latestDate = records.reduce((latest, item) => item.period_start && (!latest || item.period_start > latest) ? item.period_start : latest, null);
  if (!latestDate) return [];
  const sameDate = records.filter((item) => item.period_start === latestDate);
  const newestBatch = sameDate.filter((item) => item.batch_id).sort((a, b) =>
    String(b.batch_created_at || b.created_date || b.batch_id).localeCompare(String(a.batch_created_at || a.created_date || a.batch_id))
  )[0];
  return newestBatch ? sameDate.filter((item) => item.batch_id === newestBatch.batch_id) : sameDate;
}

export function currentMonitorBatch(history, course = null) {
  const groups = new Map();
  for (const item of history || []) {
    const itemCourse = item.course || 'tcc';
    if (course && itemCourse !== course) continue;
    if (!groups.has(itemCourse)) groups.set(itemCourse, []);
    groups.get(itemCourse).push(item);
  }
  return [...groups.values()].flatMap(latestBatch);
}

export function groupMonitorHistory(history) {
  const groups = new Map();
  for (const item of history || []) {
    if (!item?.period_start) continue;
    const course = item.course || 'tcc';
    const key = `${course}|${item.period_start}|${item.batch_id || 'legado'}`;
    if (!groups.has(key)) groups.set(key, { key, course, date: item.period_start, createdAt: item.batch_created_at || '', records: [] });
    groups.get(key).records.push(item);
  }
  return [...groups.values()].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || a.course.localeCompare(b.course));
}

// O ranking geral contém uma pessoa por e-mail. Registra a seleção em cada
// matrícula ativa dessa pessoa para que nenhuma turma seja escolhida ao acaso.
export function monitorEnrollments(ranking = [], codes = []) {
  const norm = (value) => String(value || '').trim().toLowerCase();
  return ranking.slice(0, 3).flatMap((entry, index) => {
    const seen = new Set();
    return codes.filter((code) => {
      const course = code.course || 'tcc';
      if (!entry.email || norm(code.student_email) !== norm(entry.email) || code.is_active === false
        || ['admin', 'management', 'support', 'teacher'].includes(code.profile_category) || seen.has(course)) return false;
      seen.add(course);
      return true;
    }).map((code) => ({ entry, code, course: code.course || 'tcc', rankPosition: index + 1 }));
  });
}

export function newMonitorBatch() {
  const now = new Date().toISOString();
  const random = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
  return { batch_id: `${now}:${random}`, batch_created_at: now };
}
