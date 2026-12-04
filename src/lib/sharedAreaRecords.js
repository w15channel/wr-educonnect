import { courseFilter } from '@/lib/courseScope';

// Uma área administrativa comum reúne registros antigos de todas as turmas;
// alunos mantêm seu escopo e também recebem novos registros marcados como gerais.
export async function loadSharedAreaRecords(entity, { course = 'tcc', isAdmin = false, filter = {}, sort = '-created_date', limit = 100 } = {}) {
  if (isAdmin) return entity.list(sort, limit);
  const [courseItems, generalItems] = await Promise.all([
    entity.filter({ ...filter, course: courseFilter(course) }, sort, limit),
    entity.filter({ ...filter, is_general: true }, sort, limit),
  ]);
  const unique = new Map();
  for (const item of [...courseItems, ...generalItems]) {
    if (item && (item.is_general === true || (item.course || 'tcc') === course)) unique.set(item.id, item);
  }
  const descending = sort.startsWith('-');
  const field = descending ? sort.slice(1) : sort;
  return [...unique.values()].sort((a, b) => {
    const compare = String(a[field] || '').localeCompare(String(b[field] || ''));
    return descending ? -compare : compare;
  }).slice(0, limit);
}
