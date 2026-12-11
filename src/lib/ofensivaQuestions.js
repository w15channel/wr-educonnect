const QUESTION_FORMS = [
  (topic, moduleTitle) => `Explique os conceitos centrais de “${topic}” e sua relação com “${moduleTitle}”.`,
  (topic) => `Quais fatores e contextos influenciam “${topic}”? Diferencie duas situações que podem parecer semelhantes.`,
  (topic) => `Imagine uma situação cotidiana ligada a “${topic}”. O que você observaria antes de propor uma resposta?`,
  (topic) => `Que cuidado ético, limite ou direito deve ser considerado ao abordar “${topic}”?`,
  (topic) => `Como aplicar o aprendizado sobre “${topic}” de modo respeitoso e responsável?`,
];

const QUESTION_HINTS = [
  'Explique com suas palavras e conecte a ideia ao módulo.',
  'Considere diferenças de contexto e evite generalizações.',
  'Descreva a situação, os fatores envolvidos e uma possibilidade de resposta.',
  'Considere autonomia, segurança e os limites da atuação.',
  'Este baú reúne a síntese do tema e sua aplicação prática.',
];

export function buildOffensiveQuestions(moduleTitle, rawTopics) {
  const topics = (Array.isArray(rawTopics) ? rawTopics : [])
    .slice(0, 5)
    .map((topic) => String(topic || '').replace(/^Aula\s+\d+\s*[—-]\s*/i, '').trim())
    .filter(Boolean);
  if (topics.length !== 5) return [];

  return topics.flatMap((topic, topicIndex) => QUESTION_FORMS.map((makeQuestion, questionIndex) => {
    const number = topicIndex * QUESTION_FORMS.length + questionIndex + 1;
    return {
      id: `q${number}`,
      text: makeQuestion(topic, moduleTitle),
      hint: QUESTION_HINTS[questionIndex],
    };
  }));
}