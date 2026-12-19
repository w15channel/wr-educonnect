import mod1 from '@/lib/apostila/idosos/mod1';
import mod2 from '@/lib/apostila/idosos/mod2';
import mod3 from '@/lib/apostila/idosos/mod3';
import mod4 from '@/lib/apostila/idosos/mod4';
import mod5 from '@/lib/apostila/idosos/mod5';
import mod6 from '@/lib/apostila/idosos/mod6';
import mod7 from '@/lib/apostila/idosos/mod7';
import mod8 from '@/lib/apostila/idosos/mod8';
import mod9 from '@/lib/apostila/idosos/mod9';
import mod10 from '@/lib/apostila/idosos/mod10';

// Grade legada (títulos) — o conteúdo completo das aulas vem da apostila.
const legacyElderlyCareCurriculum = [
  ['Fundamentos do Envelhecimento Humano', [
    ['Conceitos e características do envelhecimento', ''],
    ['Alterações físicas e fisiológicas na terceira idade', ''],
    ['Alterações cognitivas e emocionais relacionadas à idade', ''],
    ['Aspectos sociais e familiares do envelhecimento', ''],
    ['Direitos, dignidade e valorização da pessoa idosa', ''],
  ]],
  ['A Profissão de Cuidador de Idosos', [
    ['Atribuições e responsabilidades do cuidador', ''],
    ['Perfil profissional e competências necessárias', ''],
    ['Ética e postura profissional', ''],
    ['Comunicação e relacionamento com a pessoa idosa', ''],
    ['Limites de atuação e responsabilidades legais', ''],
  ]],
  ['Cuidados Básicos de Higiene e Conforto', [
    ['Higiene pessoal e cuidados corporais', ''],
    ['Banho assistido e cuidados com a pele', ''],
    ['Higiene bucal e cuidados com próteses dentárias', ''],
    ['Cuidados com vestuário e conforto pessoal', ''],
    ['Prevenção de lesões por pressão e cuidados preventivos', ''],
  ]],
  ['Alimentação e Nutrição da Pessoa Idosa', [
    ['Necessidades nutricionais durante o envelhecimento', ''],
    ['Planejamento e organização da alimentação', ''],
    ['Hidratação e sua importância para a saúde', ''],
    ['Mastigação, deglutição e dificuldades alimentares', ''],
    ['Cuidados durante a alimentação e prevenção de engasgos', ''],
  ]],
  ['Mobilidade e Cuidados Físicos', [
    ['Mobilidade e limitações físicas na terceira idade', ''],
    ['Técnicas de transferência e posicionamento seguro', ''],
    ['Prevenção de quedas e acidentes', ''],
    ['Auxílio à locomoção e utilização de dispositivos de apoio', ''],
    ['Exercícios e atividades físicas orientadas', ''],
  ]],
  ['Saúde e Acompanhamento do Idoso', [
    ['Principais alterações de saúde na terceira idade', ''],
    ['Doenças crônicas mais comuns no envelhecimento', ''],
    ['Medicamentos: cuidados e acompanhamento conforme prescrição', ''],
    ['Identificação de sinais e sintomas que exigem atenção', ''],
    ['Situações de urgência e encaminhamento adequado', ''],
  ]],
  ['Saúde Mental e Cognição', [
    ['Saúde emocional e qualidade de vida na terceira idade', ''],
    ['Memória e alterações cognitivas relacionadas ao envelhecimento', ''],
    ['Demências e doença de Alzheimer', ''],
    ['Depressão, solidão e isolamento social', ''],
    ['Atividades de estimulação cognitiva e interação social', ''],
  ]],
  ['Cuidados Especiais e Dependência', [
    ['Cuidados com idosos com limitações funcionais', ''],
    ['Comunicação e convivência com pessoas dependentes', ''],
    ['Cuidados no acompanhamento de idosos com demência', ''],
    ['Assistência cotidiana à pessoa idosa acamada', ''],
    ['Humanização e princípios dos cuidados paliativos', ''],
  ]],
  ['Família, Ambiente e Proteção', [
    ['Relação entre cuidador, pessoa idosa e família', ''],
    ['Organização e adaptação do ambiente doméstico', ''],
    ['Identificação de negligência, violência e abuso contra idosos', ''],
    ['Estatuto da Pessoa Idosa e direitos fundamentais', ''],
    ['Rede de apoio familiar, social e comunitária', ''],
  ]],
  ['Prática Profissional do Cuidador', [
    ['Organização da rotina de cuidados', ''],
    ['Registros, anotações e relatórios de acompanhamento', ''],
    ['Planejamento de cuidados individualizados', ''],
    ['Simulações de situações cotidianas da atividade profissional', ''],
    ['Mercado de trabalho e desenvolvimento da carreira', ''],
  ]],
];

const workbookContents = [mod1, mod2, mod3, mod4, mod5, mod6, mod7, mod8, mod9, mod10];

const elderlyCareCurriculum = legacyElderlyCareCurriculum.map(([subtitle, lessons], moduleIndex) => [
  subtitle,
  lessons.map(([title], lessonIndex) => [title, workbookContents[moduleIndex]?.[lessonIndex] || '']),
]);

export default elderlyCareCurriculum;