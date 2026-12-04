// Identificadores antigos sem curso pertencem à trilha de TC. Novas trilhas
// usam o slug no identificador, sem alterar ou apagar registros existentes.
export function workbookModulePrefix(course, moduleNumber) {
  const coursePrefix = course && course !== 'tcc' ? `${course}-` : '';
  return `apostila:${coursePrefix}mod${moduleNumber}:`;
}

export function checklistProgressKey(course, moduleNumber, itemKey) {
  const coursePrefix = course && course !== 'tcc' ? `${course}:` : '';
  return `checklist:${coursePrefix}mod${moduleNumber}:${itemKey}`;
}

// Um curso gravado em uma resposta pode estar errado. Sem o desafio pai não
// há prova suficiente para atribuir a resposta a uma matrícula específica.
export function challengeResponseCourse(response, challengeById) {
  const parent = challengeById.get(response?.challenge_id);
  return parent ? (parent.course || 'tcc') : null;
}
