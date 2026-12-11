const QUESTION_FORMS = [
  [
    (topic, moduleTitle) => `Explique os conceitos centrais de “${topic}” e sua relação com “${moduleTitle}”.`,
    (topic, moduleTitle) => `Que ideia principal de “${topic}” ajuda a compreender o módulo “${moduleTitle}”?`,
    (topic) => `Em suas palavras, o que abrange “${topic}” e por que esse tema merece atenção?`,
  ],
  [
    (topic) => `Quais fatores e contextos influenciam “${topic}”? Diferencie duas situações que podem parecer semelhantes.`,
    (topic) => `Como distinguir “${topic}” de uma situação próxima sem tirar conclusões precipitadas?`,
    (topic) => `Que sinais ajudam a reconhecer “${topic}” e quais informações ainda precisariam ser consideradas?`,
  ],
  [
    (topic) => `Imagine uma situação cotidiana ligada a “${topic}”. O que você observaria antes de propor uma resposta?`,
    (topic) => `Apresente um exemplo fictício de “${topic}” e explique quais elementos do contexto são relevantes.`,
    (topic) => `Em um caso hipotético sobre “${topic}”, que pergunta ajudaria a compreender melhor a situação?`,
  ],
  [
    (topic) => `Que cuidado ético, limite ou direito deve ser considerado ao abordar “${topic}”?`,
    (topic) => `Como respeitar autonomia e segurança ao tratar de “${topic}”?`,
    (topic) => `Que limite de atuação ou encaminhamento profissional pode ser importante em “${topic}”?`,
  ],
  [
    (topic) => `Como aplicar o aprendizado sobre “${topic}” de modo respeitoso e responsável?`,
    (topic) => `Qual pequeno passo prático pode ampliar a compreensão de “${topic}” sem ultrapassar limites?`,
    (topic) => `Resuma um aprendizado sobre “${topic}” e indique como ele orienta uma atitude consciente.`,
  ],
];

const QUESTION_HINTS = [
  'Explique com suas palavras e conecte a ideia ao módulo.',
  'Considere diferenças de contexto e evite generalizações.',
  'Descreva a situação, os fatores envolvidos e uma possibilidade de resposta.',
  'Considere autonomia, segurança e os limites da atuação.',
  'Este baú reúne a síntese do tema e sua aplicação prática.',
];

export function buildOffensiveQuestions(moduleTitle, rawTopics, variation = Math.random()) {
  const topics = (Array.isArray(rawTopics) ? rawTopics : [])
    .slice(0, 5)
    .map((topic) => String(topic || '').replace(/^Aula\s+\d+\s*[—-]\s*/i, '').trim())
    .filter(Boolean);
  if (topics.length !== 5) return [];

  return topics.flatMap((topic, topicIndex) => QUESTION_FORMS.map((variants, questionIndex) => {
    const number = topicIndex * QUESTION_FORMS.length + questionIndex + 1;
    const variantIndex = (Math.floor(Number(variation) * variants.length) + topicIndex) % variants.length;
    return {
      id: `q${number}`,
      text: variants[variantIndex](topic, moduleTitle),
      hint: QUESTION_HINTS[questionIndex],
    };
  }));
}