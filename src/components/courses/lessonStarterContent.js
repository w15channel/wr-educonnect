const lessonGuides = {
  'aconselhamento-familiar': {
    field: 'relações familiares, direitos e rede de proteção',
    context: 'a etapa de desenvolvimento, os direitos envolvidos, a dinâmica familiar e a rede de apoio',
    practice: 'escuta cuidadosa, fatos observáveis e encaminhamentos adequados',
    boundary: 'a privacidade, os limites legais da formação e as atribuições dos serviços especializados',
  },
  'cuidados-idosos': {
    field: 'envelhecimento, cuidado humanizado e autonomia da pessoa idosa',
    context: 'a história, as preferências, as capacidades funcionais e o ambiente da pessoa idosa',
    practice: 'autonomia, segurança e cuidados cotidianos dentro das atribuições do cuidador',
    boundary: 'a dignidade, o consentimento e os limites do cuidado, encaminhando questões clínicas a profissionais habilitados',
  },
  'consultoria-teologica': {
    field: 'tradições teológicas, leitura crítica e orientação consultiva',
    context: 'o contexto histórico, a tradição interpretativa e a diversidade de crenças',
    practice: 'diálogo respeitoso, liberdade de consciência e distinção entre orientação religiosa e cuidado clínico',
    boundary: 'a pluralidade religiosa e os limites da consultoria, que não substitui acompanhamento psicológico ou médico',
  },
  'preparatorio-noivos-namorados': {
    field: 'parceria afetiva, diálogo e preparação para a vida compartilhada',
    context: 'valores, expectativas, consentimento, saúde, responsabilidades e planos compartilhados',
    practice: 'conversas transparentes e decisões livres, mútuas e informadas',
    boundary: 'a autonomia, o consentimento e as diferenças individuais, sem impor um modelo único de casamento',
  },
  'criacao-educacao-filhos': {
    field: 'desenvolvimento infantil, vínculos e educação familiar',
    context: 'a idade, o desenvolvimento, os vínculos e as necessidades particulares da criança',
    practice: 'educação não violenta, limites coerentes e proteção do desenvolvimento',
    boundary: 'os direitos da criança e os limites da atuação, buscando apoio especializado quando necessário',
  },
  'relacionamento-casais': {
    field: 'convivência, comunicação e construção de relações recíprocas',
    context: 'as necessidades, os padrões de comunicação, os limites e a segurança de cada pessoa',
    practice: 'reciprocidade, diálogo e decisões compartilhadas sem coerção',
    boundary: 'consentimento, segurança e respeito, sem normalizar violência ou controle',
  },
  'sexualidade-conjugal': {
    field: 'sexualidade conjugal, saúde e intimidade responsável',
    context: 'consentimento, comunicação, saúde, diversidade e contexto de vida do casal',
    practice: 'informação confiável, privacidade e respeito aos limites individuais',
    boundary: 'consentimento, dignidade e limites profissionais, encaminhando questões de saúde a especialistas',
  },
  'novos-relacionamentos': {
    field: 'recomeços afetivos, autoestima e construção de vínculos seguros',
    context: 'histórias anteriores, momento emocional, valores e sinais de segurança ou risco',
    practice: 'autonomia, comunicação autêntica, consentimento e construção gradual da confiança',
    boundary: 'limites pessoais, prevenção de manipulação e busca de apoio diante de ameaças ou violência',
  },
};

export default function createLessonStarterContent(course, moduleTitle, lessonTitle) {
  const guide = lessonGuides[course];
  if (!guide) return '';
  const topic = String(lessonTitle || '').trim();
  const module = String(moduleTitle || '').trim();
  return [
    `O tema “${topic}” integra o módulo “${module}” e o campo de ${guide.field}.`,
    `O estudo começa por definir “${topic}” e distinguir conceitos ou situações próximos.`,
    `Para compreendê-lo, considere ${guide.context}.`,
    `Observe como “${topic}” aparece no cotidiano, sem generalizações apressadas.`,
    `Uma aplicação responsável prioriza ${guide.practice}.`,
    `Na análise, preserve ${guide.boundary}.`,
    'Esta base introdutória pode receber exemplos, referências, estudos de caso e atividades.',
  ].join('\n');
}