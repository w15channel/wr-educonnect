// Currículo de Aconselhamento Familiar. Os títulos e aulas são a fonte de
// verdade do curso; os textos completos vivem em src/lib/apostila/familia/
// e são preenchidos módulo a módulo. Enquanto um módulo não é publicado, o
// conteúdo provisório (lessonStarterContent) segue em uso.
import mod1 from '@/lib/apostila/familia/mod1';
import mod2 from '@/lib/apostila/familia/mod2';
import mod3 from '@/lib/apostila/familia/mod3';
import mod4 from '@/lib/apostila/familia/mod4';
import mod5 from '@/lib/apostila/familia/mod5';
import mod6 from '@/lib/apostila/familia/mod6';
import mod7 from '@/lib/apostila/familia/mod7';
import mod8 from '@/lib/apostila/familia/mod8';
import mod9 from '@/lib/apostila/familia/mod9';
import mod10 from '@/lib/apostila/familia/mod10';

export const legacyFamilyCurriculum = [
  ['Fundamentos do Aconselhamento', [
    ['Conceitos e fundamentos do aconselhamento', ''],
    ['O papel do conselheiro na sociedade', ''],
    ['Ética, responsabilidade e postura profissional', ''],
    ['Escuta ativa, acolhimento e comunicação', ''],
    ['Limites de atuação e encaminhamentos especializados', ''],
  ]],
  ['Família e Relações Humanas', [
    ['Estrutura e organização familiar', ''],
    ['Ciclos de vida e transformações da família', ''],
    ['Conflitos familiares e suas manifestações', ''],
    ['Comunicação e convivência familiar', ''],
    ['Responsabilidades e vínculos familiares', ''],
  ]],
  ['Aconselhamento Familiar', [
    ['Fundamentos da orientação familiar', ''],
    ['Acolhimento de famílias em situações de dificuldade', ''],
    ['Conflitos conjugais e relacionamentos familiares', ''],
    ['Orientação sobre responsabilidades parentais', ''],
    ['Planejamento de ações de apoio e acompanhamento', ''],
  ]],
  ['Infância, Adolescência e Desenvolvimento', [
    ['Etapas do desenvolvimento infantil', ''],
    ['Desenvolvimento físico, emocional e social na adolescência', ''],
    ['Necessidades de proteção e desenvolvimento', ''],
    ['Relações familiares e comportamento infantojuvenil', ''],
    ['Vulnerabilidade social e fatores de risco', ''],
  ]],
  ['Direitos da Criança e do Adolescente', [
    ['Fundamentos do Estatuto da Criança e do Adolescente (ECA)', ''],
    ['Direitos fundamentais de crianças e adolescentes', ''],
    ['Direito à convivência familiar e comunitária', ''],
    ['Proteção contra negligência, violência, exploração e abuso', ''],
    ['Responsabilidades da família, da sociedade e do Estado', ''],
  ]],
  ['Conselho Tutelar: Estrutura e Atribuições', [
    ['Origem, natureza e finalidade do Conselho Tutelar', ''],
    ['Composição, funcionamento e organização institucional', ''],
    ['Atribuições e competências previstas no ECA', ''],
    ['Medidas de proteção e aplicação dentro dos limites legais', ''],
    ['Diferenças entre Conselho Tutelar, assistência social, Ministério Público e Poder Judiciário', ''],
  ]],
  ['Identificação e Atendimento de Situações de Violação de Direitos', [
    ['Identificação de sinais de negligência e abandono', ''],
    ['Violência física, psicológica e sexual contra crianças e adolescentes', ''],
    ['Exploração, trabalho infantil e outras violações de direitos', ''],
    ['Atendimento de situações de risco e urgência', ''],
    ['Registros, comunicação e encaminhamento das ocorrências', ''],
  ]],
  ['Rede de Proteção e Políticas Públicas', [
    ['Sistema de Garantia dos Direitos da Criança e do Adolescente', ''],
    ['Articulação entre Conselho Tutelar e rede de atendimento', ''],
    ['Relação com escolas, unidades de saúde e assistência social', ''],
    ['Encaminhamentos ao Ministério Público e demais órgãos competentes', ''],
    ['Trabalho intersetorial e acompanhamento dos casos', ''],
  ]],
  ['Mediação, Comunicação e Acolhimento', [
    ['Técnicas de escuta e acolhimento familiar', ''],
    ['Comunicação em situações de conflito', ''],
    ['Atendimento humanizado de crianças, adolescentes e responsáveis', ''],
    ['Prevenção da revitimização e respeito à dignidade', ''],
    ['Sigilo, proteção de informações e responsabilidade nos registros', ''],
  ]],
  ['Prática Profissional e Estudos de Caso', [
    ['Organização do atendimento e acompanhamento familiar', ''],
    ['Elaboração de relatórios e registros de atendimento', ''],
    ['Análise de situações práticas de aconselhamento familiar', ''],
    ['Estudos de caso envolvendo direitos de crianças e adolescentes', ''],
    ['Ética, limites institucionais e desenvolvimento profissional', ''],
  ]],
];

const workbookContents = [mod1, mod2, mod3, mod4, mod5, mod6, mod7, mod8, mod9, mod10];

const familyCurriculum = legacyFamilyCurriculum.map(([subtitle, lessons], moduleIndex) => [
  subtitle,
  lessons.map(([title, excerpt], lessonIndex) => {
    const content = workbookContents[moduleIndex]?.[lessonIndex];
    return [title, String(content || '').trim() ? content : excerpt];
  }),
]);

export default familyCurriculum;
