// Os registros anteriores à separação de cursos sem `course` pertencem a TC.
// As consultas continuam restritas no servidor; a validação em memória impede
// que resultados inesperados sejam exibidos em outro curso.
export function courseFilter(course) {
  return course === 'tcc' ? { $in: ['tcc', null, ''] } : course;
}

export function belongsToCourse(record, course) {
  return (record?.course || 'tcc') === course;
}

export async function filterCourseRecords(entity, course, filter = {}, sort = '-created_date', limit = 300) {
  const records = await entity.filter({ ...filter, course: courseFilter(course) }, sort, limit);
  return (records || []).filter((record) => belongsToCourse(record, course));
}

// Entregas/respostas antigas nem sempre trazem course. O ID da atividade
// filtrada é a referência de origem para impedir associação entre cursos.
export async function filterByParentIds(entity, parentField, ids, filter = {}, sort = '-created_date', limit = 300) {
  const parentIds = [...new Set((ids || []).filter(Boolean))];
  if (!parentIds.length) return [];
  const records = await entity.filter({ ...filter, [parentField]: { $in: parentIds } }, sort, limit);
  const allowed = new Set(parentIds);
  return (records || []).filter((record) => allowed.has(record?.[parentField]));
}

export function studentIdentifiers(session) {
  return [...new Set([session?.email, session?.code].filter(Boolean).flatMap((value) => {
    const original = String(value).trim();
    return [original, original.toLowerCase(), ...(original.includes('@') ? [] : [original.toUpperCase()])];
  }))].filter(Boolean).sort();
}
