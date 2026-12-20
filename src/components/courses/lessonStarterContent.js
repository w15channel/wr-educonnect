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
  'terapia-trg': {
    field: 'trauma, memória e reprocessamento com base na neurociência',
    context: 'a história de vida, as memórias-chave, os recursos emocionais e o contexto de segurança da pessoa',
    practice: 'acolhimento seguro, regulação emocional e reprocessamento responsável dentro dos limites da formação',
    boundary: 'os limites da formação educacional, sem substituir psicoterapia ou atendimento de saúde mental, com encaminhamentos quando necessário',
  },
  logoterapia: {
    field: 'sentido da existência, valores e responsabilidade humana',
    context: 'a história pessoal, os valores, as escolhas e o momento de vida da pessoa',
    practice: 'escuta existencial, elucidação de valores e engajamento em projetos significativos',
    boundary: 'os limites da formação educacional e o respeito à liberdade de consciência, sem impor sentido ou crenças',
  },
  'hipnoterapia-mentalista': {
    field: 'atenção, sugestão, expectativa e comunicação',
    context: 'os objetivos da pessoa, seu repertório de atenção e relaxamento e as evidências científicas disponíveis',
    practice: 'consentimento informado, transparência e práticas de sugestão responsáveis',
    boundary: 'os limites legais e éticos da hipnose, sem prática clínica não regulamentada e com encaminhamentos a profissionais habilitados',
  },
  'contacao-terapeutica': {
    field: 'narrativas, biblioterapia e prática narrativa de cuidado',
    context: 'a faixa etária, o repertório cultural, os objetivos de cuidado e o contexto de aplicação',
    practice: 'mediação de leitura, escuta e uso responsável de histórias',
    boundary: 'os limites da formação educacional, sem substituir terapia ou atendimento especializado',
  },
  'terapia-dialitica': {
    field: 'regulação emocional, tolerância ao desconforto e habilidades psicossociais',
    context: 'o modelo biossocial, a hierarquia de alvos e as habilidades de atenção plena, regulação emocional, tolerância e efetividade interpessoal',
    practice: 'ensino estruturado de habilidades, análise comportamental e avaliação continuada',
    boundary: 'os limites da formação educacional e os critérios de encaminhamento para tratamento especializado',
  },
  'terapia-aceitacao-compromisso': {
    field: 'flexibilidade psicológica, valores e ação comprometida',
    context: 'os processos de aceitação, desfusão, presença, perspectiva de si, valores e ação',
    practice: 'experiências práticas, clarificação de valores e planos de ação realistas',
    boundary: 'os limites da formação educacional e a distinção entre prática educacional e psicoterapia',
  },
  'analise-comportamento-aplicada': {
    field: 'princípios do comportamento, análise funcional e intervenções baseadas em evidências',
    context: 'as variáveis ambientais, os registros de comportamento e os alvos selecionados',
    practice: 'definição operacional, medição, intervenção e avaliação de resultados',
    boundary: 'o código de ética profissional, os direitos das pessoas e os limites da formação educacional',
  },
  'mindfulness-regulacao-emocional': {
    field: 'atenção plena, regulação emocional e redução de estresse',
    context: 'os níveis de estresse, os hábitos de atenção, as emoções cotidianas e as práticas de autocuidado',
    practice: 'práticas guiadas, consistência gradual e aplicação no dia a dia',
    boundary: 'os limites da prática educacional, com encaminhamento a profissionais de saúde mental quando necessário',
  },
  'neurociencia-comportamental': {
    field: 'cérebro, aprendizagem, emoção e tomada de decisão',
    context: 'as bases neurais dos comportamentos estudados e as evidências científicas atuais',
    practice: 'linguagem científica acessível e aplicação responsável do conhecimento',
    boundary: 'os limites entre divulgação científica e prática clínica, evitando neuro-mitos e promessas sem base',
  },
  'falar-em-publico': {
    field: 'oratória, presença e comunicação em público',
    context: 'o público, a ocasião, os objetivos da fala e o repertório pessoal de comunicação',
    practice: 'preparação, prática deliberada e feedback construtivo',
    boundary: 'o respeito ao próprio ritmo, sem comparações destrutivas, e a comunicação honesta com o público',
  },
  'financas-familia': {
    field: 'educação financeira aplicada à vida familiar',
    context: 'a renda, os gastos, as metas, as dívidas e a rotina financeira da família',
    practice: 'planejamento realista, consumo consciente e decisões construídas em conjunto',
    boundary: 'o respeito à autonomia de cada família e a distinção entre educação financeira e consultoria de investimentos',
  },
  'autoestima-autoimagem': {
    field: 'autoestima, autoimagem e autocuidado com base em psicologia científica',
    context: 'a história pessoal, as crenças sobre si, a imagem corporal e as relações cotidianas',
    practice: 'autocompaixão, hábitos saudáveis e construção gradual de autovalor',
    boundary: 'o respeito ao próprio ritmo e a busca de apoio profissional diante de sofrimento intenso',
  },
  'gestao-emocional-estresse': {
    field: 'emoções, estresse e resiliência no cotidiano',
    context: 'os gatilhos emocionais, os sinais do corpo, a rotina e os recursos de apoio disponíveis',
    practice: 'estratégias baseadas em evidências, prática gradual e autocuidado',
    boundary: 'o limite entre autocuidado e necessidade de acompanhamento profissional',
  },
  'habitos-produtividade': {
    field: 'ciência dos hábitos, rotinas e produtividade saudável',
    context: 'os padrões atuais de rotina, energia, sono e atenção',
    practice: 'mudanças pequenas e consistentes, ambiente favorável e realismo',
    boundary: 'a saúde como prioridade, evitando produtividade tóxica e comparações destrutivas',
  },
  'comunicacao-assertiva': {
    field: 'comunicação assertiva, escuta ativa e resolução de conflitos',
    context: 'o estilo comunicacional próprio e alheio, o contexto da conversa e os objetivos da relação',
    practice: 'clareza, respeito, escuta e negociação',
    boundary: 'o respeito aos limites alheios e a segurança em relações abusivas, buscando apoio quando necessário',
  },
  'tecnicas-estudo-aprendizagem': {
    field: 'técnicas de estudo, memória e aprendizagem baseadas em evidências',
    context: 'os objetivos de estudo, o tempo disponível, os materiais e os hábitos atuais',
    practice: 'prática de recuperação, repetição espaçada e planejamento',
    boundary: 'o respeito ao próprio ritmo e o cuidado com saúde e sono',
  },
  'sono-qualidade-vida': {
    field: 'ciência do sono, higiene do sono e qualidade de vida',
    context: 'a rotina, os hábitos noturnos, o ambiente de sono e os sinais do corpo',
    practice: 'hábitos consistentes, rotina regular e observação dos sinais de alerta',
    boundary: 'a distinção entre educação em sono e diagnóstico médico, encaminhando suspeitas de distúrbios a especialistas',
  },
  'lideranca-equipes': {
    field: 'liderança, comunicação e trabalho em equipe',
    context: 'o estilo de liderança, a dinâmica do time, os objetivos e os desafios organizacionais',
    practice: 'escuta, feedback, delegação e gestão saudável de conflitos',
    boundary: 'o respeito às pessoas, à diversidade e aos limites éticos da liderança',
  },
  'criatividade-solucao-problemas': {
    field: 'criatividade, pensamento crítico e solução de problemas',
    context: 'o tipo de problema, os recursos disponíveis, as restrições e os prazos',
    practice: 'métodos estruturados de ideação, teste e decisão',
    boundary: 'a abertura a diferentes perspectivas e a honestidade sobre limites e incertezas',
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