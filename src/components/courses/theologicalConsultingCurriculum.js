import TEOL_MOD1_LESSONS from '@/lib/apostila/teologia/mod1';
import TEOL_MOD2_LESSONS from '@/lib/apostila/teologia/mod2';
import TEOL_MOD3_LESSONS from '@/lib/apostila/teologia/mod3';
import TEOL_MOD4_LESSONS from '@/lib/apostila/teologia/mod4';
import TEOL_MOD5_LESSONS from '@/lib/apostila/teologia/mod5';
import TEOL_MOD6_LESSONS from '@/lib/apostila/teologia/mod6';
import TEOL_MOD7_LESSONS from '@/lib/apostila/teologia/mod7';
import TEOL_MOD8_LESSONS from '@/lib/apostila/teologia/mod8';
import TEOL_MOD9_LESSONS from '@/lib/apostila/teologia/mod9';
import TEOL_MOD10_LESSONS from '@/lib/apostila/teologia/mod10';

const theologicalConsultingCurriculum = [
  ['Fundamentos da Teologia', [
    ['Conceito, origem e desenvolvimento da Teologia', TEOL_MOD1_LESSONS[0]],
    ['História do pensamento teológico', TEOL_MOD1_LESSONS[1]],
    ['Principais áreas e disciplinas teológicas', TEOL_MOD1_LESSONS[2]],
    ['Teologia sistemática e suas aplicações', TEOL_MOD1_LESSONS[3]],
    ['O papel do consultor teológico na sociedade', TEOL_MOD1_LESSONS[4]],
  ]],
  ['Bíblia e Interpretação Bíblica', [
    ['Formação histórica e organização da Bíblia', TEOL_MOD2_LESSONS[0]],
    ['Antigo Testamento: estrutura e contexto histórico', TEOL_MOD2_LESSONS[1]],
    ['Novo Testamento: estrutura e contexto histórico', TEOL_MOD2_LESSONS[2]],
    ['Hermenêutica: princípios de interpretação bíblica', TEOL_MOD2_LESSONS[3]],
    ['Exegese: análise e interpretação de textos religiosos', TEOL_MOD2_LESSONS[4]],
  ]],
  ['História das Tradições Cristãs', [
    ['Origem e expansão do cristianismo', TEOL_MOD3_LESSONS[0]],
    ['Igreja primitiva e primeiros movimentos cristãos', TEOL_MOD3_LESSONS[1]],
    ['Reforma Protestante e suas consequências', TEOL_MOD3_LESSONS[2]],
    ['Desenvolvimento das principais tradições cristãs', TEOL_MOD3_LESSONS[3]],
    ['Denominações, movimentos e diversidade religiosa contemporânea', TEOL_MOD3_LESSONS[4]],
  ]],
  ['Doutrinas e Pensamento Teológico', [
    ['Doutrina de Deus e atributos divinos', TEOL_MOD4_LESSONS[0]],
    ['Cristologia: identidade e ensinamentos de Jesus', TEOL_MOD4_LESSONS[1]],
    ['Pneumatologia: estudo da doutrina do Espírito Santo', TEOL_MOD4_LESSONS[2]],
    ['Antropologia teológica e compreensão do ser humano', TEOL_MOD4_LESSONS[3]],
    ['Escatologia: doutrinas sobre os acontecimentos finais', TEOL_MOD4_LESSONS[4]],
  ]],
  ['Ética e Filosofia da Religião', [
    ['Fundamentos da ética religiosa', TEOL_MOD5_LESSONS[0]],
    ['Moralidade e responsabilidade individual', TEOL_MOD5_LESSONS[1]],
    ['Filosofia da religião e suas principais questões', TEOL_MOD5_LESSONS[2]],
    ['Fé, razão e conhecimento', TEOL_MOD5_LESSONS[3]],
    ['Ética profissional na atividade de consultoria teológica', TEOL_MOD5_LESSONS[4]],
  ]],
  ['Religião e Sociedade', [
    ['Sociologia da religião', TEOL_MOD6_LESSONS[0]],
    ['Psicologia da religião', TEOL_MOD6_LESSONS[1]],
    ['Religião, cultura e comportamento social', TEOL_MOD6_LESSONS[2]],
    ['Pluralismo religioso e diálogo inter-religioso', TEOL_MOD6_LESSONS[3]],
    ['Religião, família e transformações sociais', TEOL_MOD6_LESSONS[4]],
  ]],
  ['Aconselhamento e Orientação Teológica', [
    ['Fundamentos do aconselhamento pastoral', TEOL_MOD7_LESSONS[0]],
    ['Escuta, acolhimento e orientação religiosa', TEOL_MOD7_LESSONS[1]],
    ['Aconselhamento em situações de conflito familiar', TEOL_MOD7_LESSONS[2]],
    ['Orientação espiritual em situações de sofrimento', TEOL_MOD7_LESSONS[3]],
    ['Limites da atuação teológica diante de demandas clínicas e psicológicas', TEOL_MOD7_LESSONS[4]],
  ]],
  ['Comunicação e Ensino Teológico', [
    ['Fundamentos da comunicação religiosa', TEOL_MOD8_LESSONS[0]],
    ['Técnicas de exposição e apresentação de conteúdos teológicos', TEOL_MOD8_LESSONS[1]],
    ['Preparação de estudos e aulas bíblicas', TEOL_MOD8_LESSONS[2]],
    ['Desenvolvimento de palestras e encontros educativos', TEOL_MOD8_LESSONS[3]],
    ['Comunicação institucional e orientação de grupos religiosos', TEOL_MOD8_LESSONS[4]],
  ]],
  ['Consultoria Teológica na Prática', [
    ['Identificação das necessidades do público atendido', TEOL_MOD9_LESSONS[0]],
    ['Planejamento de processos de consultoria', TEOL_MOD9_LESSONS[1]],
    ['Elaboração de pareceres e orientações teológicas', TEOL_MOD9_LESSONS[2]],
    ['Análise de situações e conflitos de natureza religiosa', TEOL_MOD9_LESSONS[3]],
    ['Estudos de caso e desenvolvimento de propostas de orientação', TEOL_MOD9_LESSONS[4]],
  ]],
  ['Exercício Profissional e Desenvolvimento da Consultoria', [
    ['Organização dos serviços de consultoria teológica', TEOL_MOD10_LESSONS[0]],
    ['Atendimento individual e orientação institucional', TEOL_MOD10_LESSONS[1]],
    ['Ética, confidencialidade e responsabilidade profissional', TEOL_MOD10_LESSONS[2]],
    ['Elaboração de projetos e materiais de orientação', TEOL_MOD10_LESSONS[3]],
    ['Avaliação de casos e planejamento de atuação profissional', TEOL_MOD10_LESSONS[4]],
  ]],
];

const workbookContents = {
  0: TEOL_MOD1_LESSONS, 1: TEOL_MOD2_LESSONS, 2: TEOL_MOD3_LESSONS, 3: TEOL_MOD4_LESSONS,
  4: TEOL_MOD5_LESSONS, 5: TEOL_MOD6_LESSONS, 6: TEOL_MOD7_LESSONS, 7: TEOL_MOD8_LESSONS,
  8: TEOL_MOD9_LESSONS, 9: TEOL_MOD10_LESSONS,
};

export { workbookContents };
export default theologicalConsultingCurriculum;