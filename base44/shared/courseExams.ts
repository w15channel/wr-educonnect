// Cadastro-base das provas (avaliações por módulo) de todos os cursos.
// Cada módulo recebe uma prova no formato definido pelo AnnualExamGenerator:
// 10 questões — 5 de múltipla escolha (correção automática) e 5 discursivas —
// vinculadas ao módulo pelo module_ref ('mod1'...'mod10').
// A função `syncCourseExams` cria apenas as provas que faltarem: módulos que já
// possuem prova (mesmo curso + módulo) nunca são duplicados.

import { courseModuleMeta } from './courseTasks.ts';
import { NEW_COURSES } from './newCourses/index.ts';

export interface ExamQuestionBlueprint {
  question: string;
  answer_type: 'choice' | 'text';
  options?: string[];
  correct_index?: number | null;
}

export interface CourseExamBlueprint {
  course: string;
  courseLabel: string;
  module_number: number;
  module_ref: string;
  title: string;
  description: string;
  max_grade: number;
  quiz_questions: ExamQuestionBlueprint[];
}

export const EXAM_MAX_GRADE = 40;
export const EXAM_CHOICE_COUNT = 5;
export const EXAM_TEXT_COUNT = 5;

export interface ChoiceQ { q: string; o: [string, string, string, string]; c: number }
export interface TextQ { q: string }
export interface ModuleExamBank { choice: ChoiceQ[]; text: TextQ[] }

const EXAM_BANK: Record<string, ModuleExamBank[]> = {
  tcc: [
    { choice: [
      { q: 'Qual é o foco central da Terapia Comportamental?', o: ['A investigação dos conflitos inconscientes desde a infância', 'A identificação e a modificação de comportamentos a partir das relações com o ambiente', 'A administração de medicamentos psiquiátricos', 'A interpretação de sonhos e símbolos'], c: 1 },
      { q: 'Na abordagem comportamental, o comportamento humano é compreendido principalmente como:', o: ['Manifestação exclusiva de traços de personalidade fixos', 'Resultado apenas de fatores genéticos', 'Resposta influenciada por fatores ambientais e históricos de aprendizagem', 'Expressão obrigatória de conflitos edipianos'], c: 2 },
      { q: 'A extinção de um comportamento operante ocorre quando:', o: ['O comportamento é seguido de um estímulo aversivo', 'A consequência reforçadora deixa de ser apresentada após a resposta', 'O indivíduo recebe reforço positivo intermitente', 'A resposta é punida com retirada de privilégios'], c: 1 },
      { q: 'A análise funcional do comportamento busca identificar:', o: ['O diagnóstico psiquiátrico compatível com a conduta', 'A moralidade por trás das escolhas do indivíduo', 'Antecedentes, consequências e a função provável do comportamento', 'A estrutura de personalidade por meio de testes projetivos'], c: 2 },
      { q: 'Em relação à ética profissional, o terapeuta comportamental deve:', o: ['Estender o atendimento a qualquer demanda apresentada pelo paciente', 'Evitar qualquer registro para preservar absolutamente o sigilo', 'Reconhecer os limites da própria atuação e encaminhar quando necessário', 'Supervisionar colegas mesmo sem formação para isso'], c: 2 },
    ], text: [
      { q: 'Explique, com suas palavras, o que caracteriza a Terapia Comportamental e diferencie-a de pelo menos outra abordagem psicológica.' },
      { q: 'Descreva como o ambiente influencia o comportamento humano, com um exemplo cotidiano de aprendizagem.' },
      { q: 'Diferencie reforço positivo, reforço negativo, punição e extinção, com um exemplo de cada.' },
      { q: 'Apresente os elementos de uma análise funcional de um comportamento repetido fictício.' },
      { q: 'Discuta a importância da ética e da postura profissional na prática do terapeuta comportamental.' },
    ] },
    { choice: [
      { q: 'A escuta ativa na sessão comportamental caracteriza-se por:', o: ['Interromper o paciente para direcionar rapidamente a conversa', 'Ouvir com atenção plena, refletir o conteúdo e validar sem julgar', 'Manter silêncio absoluto do início ao fim do atendimento', 'Responder apenas com interpretações do inconsciente'], c: 1 },
      { q: 'O silêncio terapêutico bem conduzido tem a função de:', o: ['Preencher o tempo para evitar ansiedade do terapeuta', 'Punir o paciente quando ele foge do tema', 'Oferecer espaço para elaboração e reflexão do paciente', 'Demonstrar desinteresse profissional'], c: 2 },
      { q: 'Sobre a ansiedade do terapeuta durante a sessão, é correto afirmar:', o: ['Ela deve ser ignorada completamente', 'A autorregulação do terapeuta interfere na qualidade do campo terapêutico', 'Ela deve sempre ser verbalizada ao paciente', 'Ela impede qualquer atendimento ético'], c: 1 },
      { q: 'Uma ruptura na aliança terapêutica é melhor enfrentada quando o terapeuta:', o: ['Nega a existência do problema para não fragilizar o vínculo', 'Encerra imediatamente o processo', 'Reconhece o rompimento, conversa sobre ele e repara o vínculo', 'Culpa o paciente pela resistência'], c: 2 },
      { q: 'O encerramento adequado de um processo terapêutico deve:', o: ['Acontecer de forma abrupta quando o terapeuta decide', 'Ser planejado, revisando conquistas e combinando os próximos passos', 'Ser evitado para não gerar sofrimento', 'Ocorrer sem qualquer comunicação prévia'], c: 1 },
    ], text: [
      { q: 'Descreva uma situação clínica fictícia na qual você utilizaria a escuta ativa e o silêncio terapêutico, explicando seus efeitos.' },
      { q: 'Explique como a autorregulação emocional do terapeuta influencia o manejo clínico durante a sessão.' },
      { q: 'Apresente estratégias para criar sensação de segurança no paciente desde a primeira sessão.' },
      { q: 'Descreva como você conduziria o manejo de uma ruptura na aliança terapêutica.' },
      { q: 'Discuta a importância do encerramento de sessão e de processo, e os riscos de um encerramento mal conduzido.' },
    ] },
    { choice: [
      { q: 'A confrontação na clínica comportamental deve ser aplicada de modo:', o: ['Direto e duro, para produzir impacto imediato', 'Gradual e respeitoso, preservando o vínculo terapêutico', 'Somente após o término do contrato', 'Apenas na presença de familiares'], c: 1 },
      { q: 'A modulação emocional em sessão refere-se a:', o: ['Suprimir totalmente as emoções do paciente', 'Ensinar o paciente a identificar, tolerar e regular emoções intensas', 'Evitar qualquer discussão emocional', 'Transferir a responsabilidade emocional para a família'], c: 1 },
      { q: 'Mobilizar repertórios no paciente significa:', o: ['Substituir a personalidade dele por novos hábitos', 'Ativar habilidades e recursos já existentes, ampliando suas possibilidades de resposta', 'Aplicar o mesmo protocolo a todos os pacientes', 'Reduzir as demandas do atendimento'], c: 1 },
      { q: 'A exposição gradual tem maior chance de sucesso quando:', o: ['O paciente é exposto abruptamente ao estímulo temido', 'A hierarquia de estímulos é construída junto com o paciente e avança com consentimento', 'O terapeuta decide sozinho a ordem dos estímulos', 'A evitação é reforçada após cada tentativa'], c: 1 },
      { q: 'O planejamento de intervenções graduais deve considerar:', o: ['Apenas o tempo disponível do terapeuta', 'Ritmo do paciente, riscos de cada etapa e sinais de que ele precisa de mais tempo', 'Somente as preferências do paciente', 'Exclusivamente o protocolo teórico'], c: 1 },
    ], text: [
      { q: 'Elabore um plano de intervenção graduado para um caso fictício, justificando a ordem das técnicas escolhidas.' },
      { q: 'Explique como a modulação emocional pode ser trabalhada em sessão, com exemplos de intervenções.' },
      { q: 'Descreva como mobilizar repertórios de um paciente diante de um desafio específico.' },
      { q: 'Apresente uma hierarquia de exposição gradual para um caso fictício de ansiedade, com três níveis.' },
      { q: 'Discuta os sinais de que o paciente precisa de mais tempo antes de avançar no plano de intervenção.' },
    ] },
    { choice: [
      { q: 'A mediação de conflitos relacionais na clínica tem como objetivo:', o: ['Definir quem tem razão no conflito', 'Facilitar a comunicação e a construção de acordos entre as partes', 'Substituir as decisões dos pacientes', 'Evitar qualquer discussão sobre o conflito'], c: 1 },
      { q: 'O contrato terapêutico deve prever principalmente:', o: ['Apenas o valor das sessões', 'Objetivos, frequência, sigilo, limites de atuação e condições de encerramento', 'Somente a data de início do tratamento', 'As preferências pessoais do terapeuta'], c: 1 },
      { q: 'Sobre os limites terapêuticos, é correto afirmar que eles:', o: ['Devem ser flexíveis conforme a vontade do paciente', 'Protegem o paciente, o terapeuta e a qualidade do processo', 'São dispensáveis em casos leves', 'Impedem qualquer aproximação humana'], c: 1 },
      { q: 'O manejo da dependência e da idealização do paciente exige do terapeuta:', o: ['Reforçar a idealização para fortalecer o vínculo', 'Manter a postura profissional, trabalhando os sentimentos no campo relacional', 'Encerrar o tratamento imediatamente', 'Ignorar os sinais e seguir o protocolo'], c: 1 },
      { q: 'A supervisão clínica é importante porque:', o: ['Substitui a formação teórica', 'Sustenta o processo, amplia a leitura do caso e cuida do terapeuta', 'É exigida apenas para iniciantes', 'Serve apenas para resolver problemas éticos'], c: 1 },
    ], text: [
      { q: 'Aplique os conceitos de mediação a um caso fictício envolvendo conflito relacional, propondo a condução das sessões.' },
      { q: 'Elabore um contrato terapêutico fictício contemplando objetivos, limites e condições de encerramento.' },
      { q: 'Analise como o campo relacional se manifesta na clínica e como ele pode ser trabalhado em sessão.' },
      { q: 'Descreva o manejo de uma situação de idealização do paciente pelo terapeuta.' },
      { q: 'Discuta o papel da supervisão na sustentação de processos clínicos complexos.' },
    ] },
    { choice: [
      { q: 'O luto é um processo que:', o: ['Segue estágios fixos e iguais para todas as pessoas', 'Varia conforme a pessoa, a cultura e as circunstâncias da perda', 'Deve ser resolvido em poucas semanas', 'Indica sempre transtorno psicológico'], c: 1 },
      { q: 'Sinais de alerta para um luto complicado incluem:', o: ['Sentir saudade nos primeiros meses', 'Manter rituais de despedida', 'Intensa incapacidade funcional e sofrimento persistente por tempo prolongado', 'Falar sobre a pessoa falecida com amigos'], c: 2 },
      { q: 'Acompanhar alguém em luto exige do profissional principalmente:', o: ['Pressa em resolver a dor', 'Respeito ao tempo da pessoa e acolhimento sem pressa', 'Evitar qualquer menção ao falecido', 'Sugestões constantes de recomeço'], c: 1 },
      { q: 'O luto antecipado refere-se a:', o: ['Uma perda que ainda não ocorreu, mas já é vivida emocionalmente', 'Um luto que dura menos de um mês', 'A recusa em aceitar qualquer perda', 'Um transtorno de ansiedade'], c: 0 },
      { q: 'O cuidado com o terapeuta que acompanha lutos é necessário porque:', o: ['O trabalho com perdas pode gerar desgaste emocional e exige apoio e supervisão', 'Terapeutas não são afetados pelo conteúdo das sessões', 'A legislação exige férias trimestrais', 'O sofrimento do terapeuta deve ser sempre exposto ao paciente'], c: 0 },
    ], text: [
      { q: 'Explique por que o luto não deve ser compreendido como um processo com fases rígidas, dando exemplos.' },
      { q: 'Diferencie luto esperado de sinais de complicação, e descreva condutas diante de cada situação.' },
      { q: 'Descreva técnicas de acolhimento para acompanhar uma pessoa enlutada, respeitando seu tempo.' },
      { q: 'Comente o conceito de perdas não reconhecidas e de luto antecipado, com exemplos.' },
      { q: 'Discuta estratégias de autocuidado para o profissional que acompanha casos de luto.' },
    ] },
    { choice: [
      { q: 'Na análise funcional de uma compulsão, o primeiro passo é:', o: ['Condenar o comportamento', 'Identificar gatilhos, consequências e a função que o comportamento cumpre', 'Suspender imediatamente qualquer atividade do paciente', 'Indicar medicação'], c: 1 },
      { q: 'O ciclo de evitação mantém compulsões principalmente porque:', o: ['O alívio imediato reforça negativamente a conduta repetida', 'A compulsão sempre produz prazer intenso', 'A evitação enfraquece o comportamento', 'O paciente esquece o gatilho rapidamente'], c: 0 },
      { q: 'Contratos e contingências no manejo de compulsões têm a função de:', o: ['Punir o paciente a cada recaída', 'Organizar combinados claros que reforçam comportamentos alternativos', 'Substituir completamente a terapia', 'Transferir a responsabilidade para a família'], c: 1 },
      { q: 'A prevenção de recaída é mais eficaz quando:', o: ['O paciente acredita que nunca mais recairá', 'Gatilhos são mapeados e estratégias de enfrentamento são ensaiadas', 'O tratamento é encerrado na primeira melhora', 'A evitação total de situações é incentivada'], c: 1 },
      { q: 'A rede de apoio no tratamento de compulsões:', o: ['É dispensável quando o paciente é autônomo', 'Contribui para sustentar mudanças e deve ser articulada com cuidado', 'Deve substituir o papel do terapeuta', 'Só é útil em casos graves'], c: 1 },
    ], text: [
      { q: 'Faça a análise funcional de um caso fictício de compulsão, mapeando gatilhos, reforços e evitações.' },
      { q: 'Explique como o reforço negativo mantém o ciclo de evitação, com um exemplo aplicado.' },
      { q: 'Elabore um contrato terapêutico fictício para o manejo de um comportamento compulsivo.' },
      { q: 'Proponha um plano de prevenção de recaída com pelo menos três estratégias concretas.' },
      { q: 'Descreva como articular a rede de apoio e os encaminhamentos necessários em casos de vícios e compulsões.' },
    ] },
    { choice: [
      { q: 'A perspectiva comportamental sobre a depressão destaca principalmente:', o: ['A ausência de reforço positivo e a redução de repertórios comportamentais', 'Um déficit moral de vontade', 'Exclusivamente desequilíbrios químicos', 'Conflitos inconscientes não resolvidos'], c: 0 },
      { q: 'A ativação comportamental consiste em:', o: ['Aumentar gradualmente atividades prazerosas e significativas, reestruturando a rotina', 'Isolar o paciente até a melhora espontânea', 'Exigir grandes conquistas imediatas', 'Substituir o acompanhamento médico'], c: 0 },
      { q: 'Diante de ideação suicida, a conduta correta do profissional é:', o: ['Ignorar, desde que o paciente peça sigilo', 'Avaliar o risco, proteger a vida e acionar imediatamente a rede especializada', 'Agendar conversa para a semana seguinte', 'Resolver tudo apenas com técnicas comportamentais'], c: 1 },
      { q: 'Pequenos repertórios e rotinas no acompanhamento da depressão:', o: ['São insignificantes demais', 'São passos concretos que reativam o ciclo de reforço e devem ser celebrados', 'Devem ser evitados', 'Só funcionam em crianças'], c: 1 },
      { q: 'O acompanhamento de longo prazo da depressão exige do terapeuta:', o: ['Promessas de cura rápida', 'Paciência, monitoramento de risco e clareza sobre os limites da atuação', 'Contato constante fora do horário', 'Abandono do caso após a primeira melhora'], c: 1 },
    ], text: [
      { q: 'Explique a compreensão comportamental da depressão e como ela orienta a intervenção.' },
      { q: 'Construa um plano de ativação comportamental para um caso fictício de depressão leve a moderada.' },
      { q: 'Descreva os critérios de risco que exigem encaminhamento imediato à rede especializada diante de ideação suicida.' },
      { q: 'Discuta o papel da vínculo, da rotina e dos pequenos repertórios na recuperação depressiva.' },
      { q: 'Reflexione sobre os limites do acompanhamento de longo prazo e a importância do encaminhamento interdisciplinar.' },
    ] },
    { choice: [
      { q: 'A postura profissional diante de queixas sexuais deve ser:', o: ['Moralizante e avaliativa', 'Técnica, acolhedora e sem julgamentos morais', 'Distante e evasiva', 'Baseada nas crenças pessoais do terapeuta'], c: 1 },
      { q: 'Na abordagem inicial de queixas sexuais, é recomendável:', o: ['Usar linguagem clara, normalizar a conversa e coletar histórico com sensibilidade', 'Evitar qualquer pergunta direta sobre sexualidade', 'Diagnosticar rapidamente', 'Indicar tratamento sem escuta'], c: 0 },
      { q: 'Desejo, intimidade e comunicação do casal relacionam-se de modo:', o: ['Fixo e imutável', 'Dinâmico, influenciados por fatores emocionais, relacionais e contextuais', 'Exclusivamente biológico', 'Independente da qualidade da comunicação'], c: 1 },
      { q: 'Dificuldades sexuais que indicam encaminhamento médico incluem:', o: ['Qualquer variação de desejo', 'Queixas com componente físico ou dor que exigem avaliação de saúde', 'Divergências de preferência do casal', 'Falta de interesse por uma semana'], c: 1 },
      { q: 'O sigilo em sessões sobre sexualidade:', o: ['Pode ser rompido livremente', 'É um dever ético, com as exceções previstas em lei para risco e violação de direitos', 'Não se aplica a esse tema', 'Vale apenas para casais'], c: 1 },
    ], text: [
      { q: 'Redija a condução de uma sessão fictícia sobre queixa sexual, demonstrando linguagem técnica sem moralização.' },
      { q: 'Descreva a abordagem inicial de uma queixa sexual comum, do acolhimento à coleta de histórico.' },
      { q: 'Analise como desejo, intimidade e comunicação se relacionam na vida sexual do casal.' },
      { q: 'Apresente os critérios para encaminhamento médico diante de dificuldades sexuais.' },
      { q: 'Discuta ética, sigilo e limites de atuação do terapeuta comportamental em casos de sexualidade.' },
    ] },
    { choice: [
      { q: 'A anamnese comportamental completa deve contemplar:', o: ['Apenas a queixa principal', 'História de vida, repertórios, contexto, consequências e recursos do paciente', 'Somente testes psicológicos', 'Exclusivamente o histórico familiar'], c: 1 },
      { q: 'Perguntas que "abrem campo" são aquelas que:', o: ['Sugestão a resposta esperada', 'Convidam o paciente a narrar experiências com liberdade e detalhamento', 'Fecham rapidamente o assunto', 'São respondidas pelo próprio terapeuta'], c: 1 },
      { q: 'O perfil comportamental e de repertórios serve para:', o: ['Rotular o paciente', 'Mapear habilidades, dificuldades e padrões que orientam a intervenção', 'Substituir a relação terapêutica', 'Definir o diagnóstico psiquiátrico'], c: 1 },
      { q: 'O registro e a documentação clínica são importantes porque:', o: ['São burocracia dispensável', 'Preservam a continuidade do cuidado, a ética e a responsabilidade profissional', 'Podem ser compartilhados publicamente', 'São exigidos apenas em hospitais'], c: 1 },
      { q: 'Uma hipótese funcional é:', o: ['Uma certeza diagnóstica', 'Uma explicação provável sobre a função do comportamento, sujeita a revisão', 'Um julgamento sobre a personalidade do paciente', 'Um protocolo fixo de tratamento'], c: 1 },
    ], text: [
      { q: 'Produza uma anamnese fictícia completa, organizando os dados coletados.' },
      { q: 'Dê exemplos de perguntas que abrem campo e explique como elas ampliam a compreensão do caso.' },
      { q: 'Descreva a construção de um perfil comportamental e de repertórios para um caso fictício.' },
      { q: 'Explique as boas práticas de registro e documentação clínica, com atenção à ética e ao sigilo.' },
      { q: 'Formule duas hipóteses funcionais para um caso fictício e explique como testá-las na prática.' },
    ] },
    { choice: [
      { q: 'O manejo clínico de casais exige do terapeuta principalmente:', o: ['Tomar partido de uma das partes', 'Contrato claro, imparcialidade e foco na comunicação do casal', 'Sessões apenas individuais', 'Evitar qualquer discussão sobre conflitos'], c: 1 },
      { q: 'No atendimento a idosos, a adaptação técnica inclui:', o: ['Acelerar o ritmo das sessões', 'Respeitar limitações, ritmo de processamento e histórias de vida', 'Ignorar questões de saúde', 'Evitar temas emocionais'], c: 1 },
      { q: 'Na clínica com adolescentes, é fundamental:', o: ['Construir vínculo, articular com a família e respeitar a autonomia em construção', 'Exigir obediência absoluta', 'Manter os pais informados de tudo, sem acordo', 'Aplicar técnicas de adultos sem adaptação'], c: 0 },
      { q: 'Casos complexos com múltiplas demandas são melhor conduzidos quando:', o: ['Tudo é tratado ao mesmo tempo', 'As demandas são hierarquizadas e o plano é construído em etapas', 'O terapeuta decide sozinho os prioridades', 'A família assume o tratamento'], c: 1 },
      { q: 'A prática responsável do terapeuta comportamental pressupõe:', o: ['Formação continuada, supervisão e clareza sobre limites de atuação', 'Trabalhar sempre sozinho', 'Atender qualquer público sem preparo', 'Abandono da teoria após a graduação'], c: 0 },
    ], text: [
      { q: 'Elabore um estudo comparativo de como os fundamentos da TC se adaptam ao atendimento de casais, idosos e adolescentes.' },
      { q: 'Descreva ajustes técnicos necessários no atendimento clínico a idosos.' },
      { q: 'Analise os cuidados éticos e técnicos do atendimento a adolescentes e suas famílias.' },
      { q: 'Proponha uma condução para um caso complexo com múltiplas demandas, hierarquizando as prioridades.' },
      { q: 'Reflicta sobre a importância da formação continuada e da supervisão para uma prática responsável.' },
    ] },
  ],
  psicanalise: [
    { choice: [
      { q: 'A psicanálise surgiu principalmente como:', o: ['Um método de investigação e tratamento de sofrimentos psíquicos iniciado por Freud', 'Uma especialidade da neurologia do século XIX', 'Uma corrente da filosofia grega', 'Um ramo da psicologia experimental'], c: 0 },
      { q: 'O contexto histórico de Freud inclui:', o: ['A Europa pós-Segunda Guerra apenas', 'A Viena do fim do século XIX, com debates sobre histeria, sugestão e sexualidade', 'O movimento behaviorista americano', 'A psiquiatria medieval'], c: 1 },
      { q: 'O inconsciente, na psicanálise, é tratado como:', o: ['Um fato anatômico comprovado', 'Um sinônimo de esquecimento', 'Uma hipótese clínica que explica parte da vida psíquica', 'Um conceito abandonado hoje'], c: 2 },
      { q: 'Para a psicanálise, o sintoma é compreendido como:', o: ['Um erro sem sentido', 'Um sinal exclusivamente orgânico', 'Uma escolha consciente', 'Uma formação com sentido, que expressa conflitos e soluções do sujeito'], c: 3 },
      { q: 'A ética na prática psicanalítica exige principalmente:', o: ['Sigilo, respeito à singularidade e clareza sobre os limites da atuação', 'Divulgação de casos para estudo', 'Relações de amizade com pacientes', 'Promessas de cura'], c: 0 },
    ], text: [
      { q: 'Explique como a psicanálise surgiu e qual é o papel da hipótese do inconsciente em sua prática.' },
      { q: 'Contextualize a figura de Freud em sua época e como o ambiente histórico influenciou a psicanálise.' },
      { q: 'Diferencie investigação de sentido e afirmação de causa na leitura psicanalítica do sintoma.' },
      { q: 'Discuta o conceito de sintoma em psicanálise com um exemplo fictício.' },
      { q: 'Aponte limites éticos da prática psicanalítica, especialmente diante de demandas que exigem outros recursos.' },
    ] },
    { choice: [
      { q: 'A primeira tópica freudiana divide o aparelho psíquico em:', o: ['Id, ego e superego', 'Consciente, pré-consciente e inconsciente', 'Corpo, mente e espírito', 'Aprendizagem, cognição e comportamento'], c: 1 },
      { q: 'Na segunda tópica, o superego corresponde a:', o: ['A instância dos impulsos', 'A percepção da realidade', 'A instância das exigências morais e dos ideais', 'A memória consciente'], c: 2 },
      { q: 'Para Freud, a pulsão é:', o: ['Um instinto fixo e herdados', 'Um sinônimo de desejo consciente', 'Um conceito fisiológico apenas', 'Uma força constante que emana do corpo e demanda satisfação, mediada pela psique'], c: 3 },
      { q: 'O recalque refere-se a:', o: ['Um mecanismo que mantém fora da consciência representações intoleráveis', 'Uma lembrança voluntariamente esquecida', 'Uma forma de amadurecimento', 'Um processo de perda'], c: 0 },
      { q: 'As defesas psíquicas:', o: ['São sempre patológicas', 'São operações que protegem o eu do sofrimento, com graus de flexibilidade', 'Podem ser eliminadas completamente', 'Existem apenas em adultos'], c: 1 },
    ], text: [
      { q: 'Explique as duas tópicas freudianas e suas relações.' },
      { q: 'Discorra sobre pulsão, recalque e defesa, ilustrando com um exemplo fictício como orientam a escuta clínica.' },
      { q: 'Compare a primeira e a segunda tópica, destacando o que cada uma ilumina sobre o conflito psíquico.' },
      { q: 'Descreva dois mecanismos de defesa e seu papel na economia psíquica.' },
      { q: 'Reflicta sobre os limites do uso clássico desses conceitos na clínica contemporânea.' },
    ] },
    { choice: [
      { q: 'A constituição subjetiva na infância é compreendida pela psicanálise como:', o: ['A maturação biológica pura', 'A cópia do comportamento dos pais', 'Um processo relacional, mediado pelos vínculos primários', 'Um fenômeno escolar'], c: 2 },
      { q: 'O desenvolvimento psicossexual em Freud descreve:', o: ['Etapas cognitivas apenas', 'Um roteiro idêntico para todas as culturas', 'Um modelo médico de crescimento', 'Etapas organizadas em torno de zonas erógenas e modos de satisfação'], c: 3 },
      { q: 'O complexo de Édipo é lido hoje como:', o: ['Uma formulação histórica com leituras críticas e contemporâneas diversas', 'Uma teoria inquestionável', 'Um fato biológico', 'Um conceito sem utilidade clínica'], c: 0 },
      { q: 'Narcisismo, em psicanálise, refere-se a:', o: ['Vaidade cotidiana apenas', 'Relações do eu com o próprio investimento libidinal, em formas primárias e secundárias', 'Um diagnóstico psiquiátrico exclusivo', 'Falta total de empatia'], c: 1 },
      { q: 'A elaboração do trauma envolve:', o: ['Esquecer rapidamente o ocorrido', 'Repetir o trauma sem elaboração', 'Poder narrar, sentir e dar sentido à experiência, com apoio e tempo', 'Negar qualquer efeito psíquico'], c: 2 },
    ], text: [
      { q: 'Discuta a constituição subjetiva na infância e as leituras contemporâneas do desenvolvimento.' },
      { q: 'Explique o desenvolvimento psicossexual freudiano e suas ressonâncias na clínica.' },
      { q: 'Apresente o complexo de Édipo e pelo menos uma leitura crítica contemporânea.' },
      { q: 'Analise os conceitos de narcisismo e identificação na formação do sujeito.' },
      { q: 'Reflicta sobre trauma e elaboração, com atenção ao cuidado clínico necessário.' },
    ] },
    { choice: [
      { q: 'A associação livre consiste em:', o: ['Responder perguntas do analista', 'Narrar apenas sonhos', 'Relatar acontecimentos do dia de forma cronológica', 'Falar tudo o que vier à mente, sem censura, permitindo o acesso ao inconsciente'], c: 3 },
      { q: 'A atenção flutuante é a postura do analista que:', o: ['Escuta com atenção aberta e igualmente distribuída, sem fixar-se em um ponto', 'Julga cada fala do paciente', 'Conduz ativamente a sessão', 'Anota tudo mecanicamente'], c: 0 },
      { q: 'O "trabalho do sonho" refere-se a:', o: ['A decifração literal de símbolos', 'Os processos que transformam pensamentos oníricos em conteúdo manifesto', 'Um exercício de meditação', 'A interpretação fixa de imagens'], c: 1 },
      { q: 'Atos falhos são:', o: ['Erros sem qualquer significado', 'Sinais de desatenção apenas', 'Formações do inconsciente que revelam, em lapsos, desejos e conflitos', 'Exclusivamente gagueiras'], c: 2 },
      { q: 'O enquadre analítico define:', o: ['A decoração do consultório', 'Um contrato comercial de serviços', 'A teoria escolhida pelo analista', 'As regras de tempo, frequência, honorários e postura que sustentam o processo'], c: 3 },
    ], text: [
      { q: 'Descreva o método psicanalítico clássico e o enquadre de trabalho, aplicando os conceitos a um caso fictício curto.' },
      { q: 'Explique os conceitos de associação livre e atenção flutuante e como se complementam.' },
      { q: 'Discorra sobre o trabalho do sonho, sem transformar interpretações em certezas.' },
      { q: 'Analise um atos falho fictício e o que ele poderia sugerir em análise.' },
      { q: 'Discuta a importância do contrato e do enquadre para a segurança do processo analítico.' },
    ] },
    { choice: [
      { q: 'Transferência é o fenômeno pelo qual o paciente:', o: ['Projeta no analista sentimentos e expectativas ligados a vínculos anteriores', 'Copia a personalidade do analista', 'Desenvolve apenas amizade', 'Resolve todos os conflitos'], c: 0 },
      { q: 'Contratransferência refere-se a:', o: ['Um erro imperdoável', 'Reações emocionais do analista frente ao paciente, que devem ser monitoradas', 'A transferência do paciente para a família', 'Um método de interpretação'], c: 1 },
      { q: 'A resistência, em análise, é:', o: ['Um obstáculo a ser vencido pela força', 'Má vontade do paciente', 'Uma manifestação do conflito que merece escuta e investigação', 'Um motivo para encerrar o processo'], c: 2 },
      { q: 'A interpretação analítica deve ser:', o: ['Pronunciada a qualquer momento, com certeza', 'A única técnica possível', 'Evitada completamente', 'Oferecida com prudência, quando o paciente pode utilizá-la'], c: 3 },
      { q: 'A supervisão e o cuidado profissional do analista:', o: ['São permanentes e protegem o paciente, o analista e o processo', 'São dispensáveis após a formação', 'Sinalizam fraqueza', 'São exigidos apenas por regulamentação'], c: 0 },
    ], text: [
      { q: 'Analise uma situação fictícia de transferência e contratransferência, discutindo o manejo possível.' },
      { q: 'Explique o conceito de resistência e como ela pode ser trabalhada no processo.' },
      { q: 'Descreva critérios para uma intervenção interpretativa cuidadosa.' },
      { q: 'Discuta o papel da supervisão na formação e na prática do psicanalista.' },
      { q: 'Reflicta sobre como o vínculo analítico sustenta a elaboração de conflitos.' },
    ] },
    { choice: [
      { q: 'Melanie Klein contribuiu principalmente com o conceito de:', o: ['Etapas cognitivas', 'Relações de objeto e posições esquizo-paranoide e depressiva', 'Reforçamento operante', 'Mentalização'], c: 1 },
      { q: 'Anna Freud é reconhecida pelo estudo sistemático de:', o: ['O inconsciente coletivo', 'A terapia familiar sistêmica', 'As defesas do eu e a psicanálise de crianças', 'A psicofarmacologia'], c: 2 },
      { q: 'Winnicott destacou a importância de:', o: ['Os arquétipos universais', 'Do condicionamento clássico', 'Da linguagem como estrutura única', 'O ambiente e do cuidado materno ("mãe suficientemente boa") para o desenvolvimento'], c: 3 },
      { q: 'Bion desenvolveu conceitos sobre:', o: ['O pensamento, a função alfa e a capacidade de reverie', 'As pulsões de morte apenas', 'Os estágios psicossociais', 'A análise funcional'], c: 0 },
      { q: 'Em Lacan, o sujeito e o desejo são pensados em forte articulação com:', o: ['A fisiologia cerebral', 'A linguagem, a lei e o campo do Outro', 'O comportamento observável', 'A nutrição infantil'], c: 1 },
    ], text: [
      { q: 'Compare as contribuições de Klein, Anna Freud, Winnicott, Bion e Lacan, destacando convergências e diferenças.' },
      { q: 'Explique as posições esquizo-paranoide e depressiva de Klein e sua relevância clínica.' },
      { q: 'Discorra sobre o conceito winnicottiano de ambiente suficientemente bom.' },
      { q: 'Apresente os conceitos de Bion sobre pensamento e sua aplicação na escuta clínica.' },
      { q: 'Analise a centralidade da linguagem em Lacan, sem reduzir a escola a uma única leitura.' },
    ] },
    { choice: [
      { q: 'A psicanálise relacional contemporânea destaca:', o: ['A neutralidade absoluta do analista', 'A exclusividade da interpretação', 'A intersubjetividade e a mutualidade do vínculo analítico', 'O abandono da transferência'], c: 2 },
      { q: 'A teoria do apego, em diálogo com a psicanálise, estuda:', o: ['A neurociência apenas', 'Os tipos de personalidade', 'A psicopatologia institucional', 'Os padrões de vínculo e segurança formados na infância e seus efeitos adultos'], c: 3 },
      { q: 'Mentalização refere-se à capacidade de:', o: ['Compreender comportamentos próprios e alheios em termos de estados mentais', 'Resolver problemas lógicos', 'Controlar impulsos pela força', 'Memorizar informações'], c: 0 },
      { q: 'Os estudos do trauma em psicanálise contemporânea:', o: ['Negam a existência de trauma', 'Investigam como experiências traumáticas se inscrevem e são elaboradas', 'Reduzem tudo a fantasias', 'São apenas históricos'], c: 1 },
      { q: 'A avaliação crítica em psicanálise implica:', o: ['Aceitar qualquer afirmação da tradição', 'Abandonar a teoria', 'Dialogar com pesquisa e evidências, reconhecendo limites e debates', 'Eliminar a clínica de caso'], c: 2 },
    ], text: [
      { q: 'Apresente as abordagens contemporâneas da psicanálise e sua relação com pesquisa e evidências.' },
      { q: 'Discuta o diálogo entre teoria do apego e psicanálise, com convergências e tensões.' },
      { q: 'Explique o conceito de mentalização e sua aplicação clínica.' },
      { q: 'Analise como o trauma é pensado pelas abordagens contemporâneas.' },
      { q: 'Reflicta sobre os limites e os debates entre tradições teóricas na psicanálise atual.' },
    ] },
    { choice: [
      { q: 'A família e os laços afetivos são pensados em psicanálise como:', o: ['Fatores irrelevantes após a infância', 'Estruturas fixas e universais', 'Exclusivamente objetos de estudo da sociologia', 'Contextos que atravessam a constituição subjetiva'], c: 3 },
      { q: 'A cultura e a sociedade, na subjetividade, atuam como:', o: ['Marcos que normatizam desejos e identidades', 'Fundo neutro sem efeitos', 'Fatores apenas econômicos', 'Barreiras à análise'], c: 0 },
      { q: 'A discussão psicanalítica sobre gênero e diversidade deve:', o: ['Patologizar diferenças', 'Respeitar singularidades e atualizar-se criticamente, sem generalizações', 'Ignorar o tema', 'Impor modelos únicos'], c: 1 },
      { q: 'O luto, em psicanálise, é compreendido como:', o: ['Um prazo fixo de tristeza', 'Um transtorno sempre patológico', 'Um processo de desprendimento libidinal, com formas singulares de elaboração', 'Uma reação puramente cognitiva'], c: 2 },
      { q: 'Infância e adolescência, em perspectiva analítica, são:', o: ['Apenas preparação para a vida adulta', 'Fases sem valor clínico', 'Idênticas em todas as culturas', 'Fases com configurações subjetivas próprias, que merecem escuta específica'], c: 3 },
    ], text: [
      { q: 'Reflicta sobre como família, cultura, diversidade e luto atravessam a experiência subjetiva.' },
      { q: 'Analise a influência dos laços afetivos na constituição do sujeito.' },
      { q: 'Discuta a relação entre cultura e subjetividade, com um exemplo.' },
      { q: 'Aborde o tema de gênero e diversidade com respeito às singularidades, evitando generalizações.' },
      { q: 'Descreva a leitura psicanalítica do luto e das perdas em diferentes idades.' },
    ] },
    { choice: [
      { q: 'As primeiras entrevistas em psicanálise visam a:', o: ['Conhecer a demanda, avaliar a disposição do paciente e construir o enquadre', 'Diagnosticar rapidamente e iniciar o tratamento', 'Aplicar testes padronizados', 'Resolver a queixa imediatamente'], c: 0 },
      { q: 'O sofrimento psíquico merece, na escuta analítica:', o: ['Diagnóstico apressado', 'Acolhimento e investigação do sentido, sem reducionismos', 'Silêncio absoluto', 'Conselhos diretos'], c: 1 },
      { q: 'Sinais de risco (como ideação suicida) exigem do analista:', o: ['Apenas mais sessões', 'Sigilo absoluto sem exceções', 'Avaliação, proteção da vida e encaminhamento à rede competente', 'Encerramento silencioso do caso'], c: 2 },
      { q: 'O sigilo profissional em psicanálise:', o: ['Não se aplica', 'Depende do humor do analista', 'Pode ser rompido por curiosidade clínica', 'É dever ético, ressalvadas as hipóteses legais de risco e violação de direitos'], c: 3 },
      { q: 'O diálogo interdisciplinar é importante porque:', o: ['Casos complexos se beneficiam de articulação com saúde, educação e assistência', 'O psicanalista não sabe nada', 'A lei exige sempre', 'Substitui a análise'], c: 0 },
    ], text: [
      { q: 'Elabore um roteiro de primeiras entrevistas para um caso fictício, contemplando demanda e enquadre.' },
      { q: 'Descreva a escuta do sofrimento psíquico em uma primeira entrevista fictícia.' },
      { q: 'Explique como manejar situações de risco e quando encaminhar à rede competente.' },
      { q: 'Discuta sigilo e documentação na prática psicanalítica, com as exceções legais.' },
      { q: 'Analise a importância do diálogo interdisciplinar em um caso complexo.' },
    ] },
    { choice: [
      { q: 'Comparar escolas psicanalíticas é útil quando:', o: ['Quer-se definir qual é a única correta', 'Busca-se ampliar a compreensão, sem reduzir uma à outra', 'Deseja-se abandonar a teoria', 'O objetivo é polêmica'], c: 1 },
      { q: 'A leitura crítica de casos implica:', o: ['Confirmar sempre a teoria', 'Publicar todos os casos', 'Questionar hipóteses, considerar alternativas e reconhecer limites da leitura', 'Evitar discussão'], c: 2 },
      { q: 'A análise pessoal do psicanalista serve para:', o: ['Substituir a supervisão', 'Conquistar prestígio', 'Aprender técnicas apenas', 'Conhecer seus próprios conflitos, prevenindo efeitos indevidos no atendimento'], c: 3 },
      { q: 'A prática ética e seus limites devem ser:', o: ['Revisados continuamente ao longo da carreira', 'Definidos uma única vez', 'Ignorados na prática', 'Deixados para o jurídico'], c: 0 },
      { q: 'A formação continuada do analista inclui:', o: ['Apenas leitura de livros antigos', 'Estudo, supervisão, análise pessoal e atualização permanente', 'Somente prática clínica', 'Nada após a graduação'], c: 1 },
    ], text: [
      { q: 'Apresente um plano pessoal de formação em psicanálise, integrando estudo, análise pessoal e supervisão.' },
      { q: 'Descreva como você conduziria uma leitura crítica de um caso clínico fictício.' },
      { q: 'Discuta a importância da análise pessoal para o trabalho do psicanalista.' },
      { q: 'Analise os limites éticos da prática psicanalítica em situações complexas.' },
      { q: 'Reflicta sobre a formação continuada e sua importância para uma prática responsável.' },
    ] },
  ],
  sexologia: [
    { choice: [
      { q: 'A abordagem integrativa da sexualidade humana considera:', o: ['Apenas a dimensão biológica', 'Somente o comportamento sexual', 'Dimensões biológicas, psicológicas, afetivas, culturais e de direitos', 'Exclusivamente a reprodução'], c: 2 },
      { q: 'Saúde sexual, segundo a perspectiva dos direitos, inclui:', o: ['Ausência de doença apenas', 'Abstinência obrigatória', 'Controle estatal da vida privada', 'Bem-estar físico, emocional e social, com direito a informação e consentimento'], c: 3 },
      { q: 'A distinção entre sexo, gênero e expressão de gênero refere-se a:', o: ['Dimensões distintas: características biológicas, identidade vivida e forma de expressão', 'Conceitos idênticos', 'Apenas categorias jurídicas', 'Preferências sexuais'], c: 0 },
      { q: 'Afetividade e intimidade, na sexualidade integrativa, são:', o: ['Secundárias', 'Dimensões centrais da experiência sexual', 'Exclusivas de casais', 'Conceitos sem valor clínico'], c: 1 },
      { q: 'A ética profissional em sexologia exige:', o: ['Imposição de valores pessoais', 'Atendimento de qualquer demanda', 'Respeito aos limites de atuação, consentimento e encaminhamento quando necessário', 'Sigilo absoluto sem exceções'], c: 2 },
    ], text: [
      { q: 'Explique a abordagem integrativa da sexualidade, distinguindo sexo, gênero e expressão.' },
      { q: 'Relacione saúde sexual, direitos e consentimento na prática profissional.' },
      { q: 'Discuta a importância da afetividade e da intimidade para a sexualidade plena.' },
      { q: 'Descreva os limites profissionais da atuação em sexologia.' },
      { q: 'Analise como os diferentes fatores (biológicos, psicológicos e culturais) interagem na experiência sexual.' },
    ] },
    { choice: [
      { q: 'A sexualidade em perspectiva histórica mostra que:', o: ['Os costumes são imutáveis', 'A medicina sempre guiou as normas', 'A sexualidade foi sempre livre', 'As normas sobre sexualidade variam conforme época e cultura'], c: 3 },
      { q: 'Os costumes e normas sociais atuam sobre a sexualidade:', o: ['Regulando comportamentos e definindo o que é considerado normal', 'Sem qualquer efeito', 'Apenas no âmbito religioso', 'Somente na legislação'], c: 0 },
      { q: 'O papel histórico da medicina na sexualidade inclui:', o: ['Apenas benefícios', 'A produção de conhecimento e também patologizações que foram contestadas', 'Nenhuma influência', 'O fim dos tabus'], c: 1 },
      { q: 'As transformações sociais dos direitos sexuais incluem:', o: ['O retorno a normas rígidas', 'A redução de direitos', 'A luta por igualdade, autonomia e reconhecimento de diversidades', 'Nenhuma mudança relevante'], c: 2 },
      { q: 'A mídia e as representações sociais sobre sexualidade:', o: ['São neutras', 'Devem ser ignoradas', 'Refletem apenas fatos', 'Influenciam padrões e expectativas, merecendo leitura crítica'], c: 3 },
    ], text: [
      { q: 'Analise criticamente como normas sociais moldaram as compreensões sobre sexualidade em diferentes épocas.' },
      { q: 'Discorra sobre o papel da medicina na construção do conhecimento sexual, com leitura crítica.' },
      { q: 'Explique as principais transformações sociais e jurídicas dos direitos sexuais.' },
      { q: 'Analise como a mídia representa a sexualidade e seus efeitos nas expectativas das pessoas.' },
      { q: 'Reflicta sobre a importância de conhecer a história da sexualidade para a prática profissional.' },
    ] },
    { choice: [
      { q: 'As tradições religiosas clássicas em relação à sexualidade:', o: ['Apresentam visões diversas, com prescrições, valores e modos de regulação próprios', 'São todas idênticas', 'Não tratam do tema', 'São apenas culturais'], c: 0 },
      { q: 'O casamento e os vínculos nas tradições religiosas:', o: ['Têm uma única definição universal', 'São compreendidos de formas variadas conforme cada tradição', 'São proibidos', 'Não têm valor simbólico'], c: 1 },
      { q: 'A relação entre valores religiosos e autonomia individual exige:', o: ['Imposição doutrinária', 'Negação dos valores religiosos', 'Respeito à liberdade de consciência e ao consentimento', 'Indiferença ética'], c: 2 },
      { q: 'O diálogo inter-religioso sobre sexualidade deve pautar-se por:', o: ['Debate para vencer', 'Silêncio sobre diferenças', 'Unificação forçada', 'Respeito mútuo, sem discriminação em qualquer direção'], c: 3 },
      { q: 'O acolhimento sem discriminação significa:', o: ['Tratar todas as pessoas com dignidade, independentemente de crença ou prática', 'Concordar com todas as posições', 'Evitar temas religiosos', 'Seguir a religião do profissional'], c: 0 },
    ], text: [
      { q: 'Produza uma análise respeitosa sobre religião e sexualidade, preservando a liberdade de consciência.' },
      { q: 'Compare como diferentes tradições religiosas compreendem o casamento e os vínculos.' },
      { q: 'Discuta a relação entre valores religiosos, consciência e autonomia individual.' },
      { q: 'Proponha diretrizes para o diálogo inter-religioso em temas de sexualidade.' },
      { q: 'Descreva posturas de acolhimento sem discriminação diante de demandas envolvendo religião e sexualidade.' },
    ] },
    { choice: [
      { q: 'A anatomia reprodutiva feminina inclui estruturas como:', o: ['Próstata e epidídimo apenas', 'Ovários, tubas uterinas, útero e vagina', 'Apenas o útero', 'Testículos e pênis'], c: 1 },
      { q: 'A anatomia reprodutiva masculina inclui:', o: ['Ovários e útero', 'Apenas a próstata', 'Testículos, epidídimo, próstata e pênis', 'Mamas e tubas'], c: 2 },
      { q: 'A resposta sexual humana é descrita em fases como:', o: ['Apenas excitação e orgasmo', 'Infância e adultez', 'Fase única', 'Desejo, excitação, platô, orgasmo e resolução'], c: 3 },
      { q: 'Os hormônios sexuais atuam:', o: ['No desenvolvimento, no desejo e na saúde geral, com variações individuais', 'Apenas na reprodução', 'Somente na puberdade', 'Sem efeitos no bem-estar'], c: 0 },
      { q: 'A prevenção e o cuidado em saúde sexual incluem:', o: ['Apenas abstinência', 'Informação, exames periódicos, uso de preservativos e acompanhamento médico', 'Evitar completamente o tema', 'Automedicação'], c: 1 },
    ], text: [
      { q: 'Descreva os fundamentos anatômicos e fisiológicos da resposta sexual humana.' },
      { q: 'Explique o papel dos hormônios na saúde sexual, com atenção às variações individuais.' },
      { q: 'Apresente diretrizes de prevenção e cuidado em saúde sexual.' },
      { q: 'Discuta a importância do conhecimento anatômico para a educação em sexualidade.' },
      { q: 'Analise como variações corporais devem ser respeitadas na abordagem profissional.' },
    ] },
    { choice: [
      { q: 'Orientação sexual, na ciência contemporânea, refere-se a:', o: ['Uma escolha ideológica', 'Um transtorno', 'Padrão de atração afetivo-sexual por pessoas de determinado sexo ou gênero', 'A identidade de gênero'], c: 2 },
      { q: 'Identidade de gênero, atração e comportamento sexual são:', o: ['Sinônimos', 'Definidas biologicamente apenas', 'Conceitos ultrapassados', 'Dimensões distintas que podem ou não se combinar'], c: 3 },
      { q: 'A respeito da diversidade sexual, é correto afirmar:', o: ['A diversidade faz parte da experiência humana e merece respeito', 'Ela é uma doença', 'Deve ser corrigida', 'Não existe na natureza'], c: 0 },
      { q: 'Mitos estigmatizantes sobre orientação sexual:', o: ['Devem ser preservados', 'Devem ser desconstruídos com base em evidências científicas', 'São úteis clinicamente', 'São neutros'], c: 1 },
      { q: 'O acolhimento profissional diante de demandas sobre orientação sexual exige:', o: ['Concordância com o paciente em tudo', 'Evitar completamente o tema', 'Postura sem preconceito, linguagem respeitosa e encaminhamento adequado quando necessário', 'Conversão da orientação'], c: 2 },
    ], text: [
      { q: 'Diferencie orientação sexual, identidade e comportamento à luz de evidências científicas.' },
      { q: 'Desconstrua dois mitos estigmatizantes sobre orientação sexual, com base científica.' },
      { q: 'Discuta a importância do respeito à diversidade sexual na prática profissional.' },
      { q: 'Descreva uma postura de acolhimento e os critérios de encaminhamento em demandas sobre orientação sexual.' },
      { q: 'Analise os efeitos do estigma sobre a saúde das pessoas LGBTQIA+ e como combatê-los.' },
    ] },
    { choice: [
      { q: 'O desenvolvimento da sexualidade na infância:', o: ['Não existe antes da puberdade', 'É sempre patológico', 'Depende apenas da escola', 'Inicia-se desde cedo, com curiosidades e exploração adequadas à idade'], c: 3 },
      { q: 'A proteção da criança e do adolescente em sexualidade envolve:', o: ['Privacidade, consentimento, educação adequada e rede de proteção', 'Silêncio absoluto sobre o tema', 'Punição de curiosidades', 'Apenas punições legais'], c: 0 },
      { q: 'A puberdade caracteriza-se por:', o: ['Um evento único e igual para todos', 'Transformações físicas, hormonais e emocionais que exigem acolhimento e informação', 'Apenas mudanças corporais', 'Uma fase sem importância afetiva'], c: 1 },
      { q: 'A adolescência, em relação às relações e à prevenção, exige:', o: ['Proibição total de relações', 'Omissão dos adultos', 'Informação clara, escuta e prevenção de riscos com respeito à autonomia em construção', 'Apenas punição'], c: 2 },
      { q: 'A rede de proteção (família, escola e saúde) tem papel de:', o: ['Vigiar punindo', 'Substituir a família', 'Ignorar violações', 'Articular-se para educar, proteger e encaminhar situações de risco'], c: 3 },
    ], text: [
      { q: 'Apresente diretrizes para educação em sexualidade na infância, alinhadas à legislação de proteção.' },
      { q: 'Discuta os conceitos de privacidade, proteção e consentimento no cuidado com crianças e adolescentes.' },
      { q: 'Descreva como acolher as transformações da puberdade com informação e sensibilidade.' },
      { q: 'Analise o papel da família, da escola e da rede de proteção na prevenção de violências.' },
      { q: 'Explique como identificar sinais de violação de direitos e quais encaminhamentos realizar.' },
    ] },
    { choice: [
      { q: 'A construção de vínculos na juventude é marcada por:', o: ['Experimentações, aprendizagens afetivas e desenvolvimento da intimidade', 'Estabilidade imediata', 'Ausência de conflitos', 'Regras fixas e universais'], c: 0 },
      { q: 'A intimidade na vida adulta envolve principalmente:', o: ['Apenas atividade sexual', 'Comunicação, confiança, cuidado mútuo e satisfação compartilhada', 'Rotina sem conversa', 'Distanciamento'], c: 1 },
      { q: 'O consentimento nas relações sexuais deve ser:', o: ['Pressuposto após o primeiro sim', 'Exigido apenas formalmente', 'Livre, informado, entusiástico e revogável a qualquer momento', 'Ignorado entre parceiros'], c: 2 },
      { q: 'Na maturidade e no envelhecimento, a sexualidade:', o: ['Deixa de existir', 'Deve ser evitada', 'Permanece idêntica à juventude', 'Continua presente, com adaptações e possibilidades próprias'], c: 3 },
      { q: 'As mudanças de saúde ao longo da vida afetam a sexualidade:', o: ['De formas diversas, exigindo informação e cuidado individualizado', 'Sem qualquer efeito', 'Apenas negativamente', 'Somente após os 60 anos'], c: 0 },
    ], text: [
      { q: 'Discuta como sexualidade e intimidade se transformam ao longo da vida.' },
      { q: 'Analise a importância da comunicação e do consentimento nas relações adultas.' },
      { q: 'Descreva as particularidades da sexualidade na maturidade e no envelhecimento.' },
      { q: 'Explique como mudanças de saúde podem afetar a vida sexual e quais cuidados adotar.' },
      { q: 'Proponha orientações para jovens sobre construção de vínculos saudáveis.' },
    ] },
    { choice: [
      { q: 'Parafilias, na classificação atual, referem-se a:', o: ['Qualquer interesse sexual incomum', 'Interesses sexuais atípicos que só configuram transtorno quando causam sofrimento ou prejuízo, ou envolvem falta de consentimento', 'Crime automático', 'Doença contagiosa'], c: 1 },
      { q: 'A avaliação clínica de interesses sexuais atípicos deve considerar:', o: ['Apenas a opinião do profissional', 'Somente a lei', 'Sofrimento, prejuízo funcional, consentimento e riscos a terceiros', 'Preferências do avaliador'], c: 2 },
      { q: 'A proteção de terceiros em casos de práticas sexuais é:', o: ['Secundária', 'Dispensável', 'Apenas teórica', 'Um princípio ético inegociável, especialmente quando envolve risco ou ausência de consentimento'], c: 3 },
      { q: 'O estigma em sexualidade:', o: ['Atrapalha o cuidado e deve ser combatido com ética e linguagem respeitosa', 'Ajuda na prevenção', 'É inevitável', 'Deve ser incentivado'], c: 0 },
      { q: 'O encaminhamento especializado é indicado quando:', o: ['Sempre', 'A demanda exige atuação além dos limites do profissional', 'Nunca', 'O paciente insiste'], c: 1 },
    ], text: [
      { q: 'Diferencie interesses sexuais atípicos de transtornos, aplicando critérios clínicos e éticos.' },
      { q: 'Descreva os elementos de uma avaliação clínica responsável nesse campo.' },
      { q: 'Discuta os princípios de consentimento e proteção de terceiros em práticas sexuais atípicas.' },
      { q: 'Analise os efeitos do estigma e proponha uma abordagem ética e respeitosa.' },
      { q: 'Explique quando e como encaminhar a profissionais e serviços competentes.' },
    ] },
    { choice: [
      { q: 'O assoalho pélvico é um conjunto muscular que:', o: ['Atua apenas na locomoção', 'Não tem relação com a sexualidade', 'Sustenta órgãos pélvicos e participa do controle urinário, fecal e da resposta sexual', 'É exclusivo de mulheres'], c: 2 },
      { q: 'A fisioterapia pélvica está indicada em:', o: ['Apenas em casos estéticos', 'Somente em atletas', 'Nunca em homens', 'Dor, disfunções sexuais, incontinência e questões de pós-parto e envelhecimento'], c: 3 },
      { q: 'A dor sexual (dispareunia) exige:', o: ['Avaliação interdisciplinar, com abordagem física e emocional', 'Ignorar e aguentar', 'Apenas lubrificantes', 'Abstinência definitiva'], c: 0 },
      { q: 'O comportamento sexual compulsivo é caracterizado por:', o: ['Alto desejo sexual apenas', 'Perda de controle com prejuízo funcional, exigindo avaliação e cuidado', 'Uma escolha livre', 'Um traço de personalidade'], c: 1 },
      { q: 'O cuidado interdisciplinar em saúde sexual envolve:', o: ['Um único profissional para tudo', 'Apenas o ginecologista', 'Articulação entre medicina, psicologia, fisioterapia e outros profissionais', 'Somente o psicólogo'], c: 2 },
    ], text: [
      { q: 'Explique a participação do assoalho pélvico na sexualidade e na saúde.' },
      { q: 'Descreva as indicações da fisioterapia pélvica em dificuldades sexuais.' },
      { q: 'Analise a abordagem da dor sexual sob uma perspectiva interdisciplinar.' },
      { q: 'Discuta o comportamento sexual compulsivo: sinais, avaliação e cuidado.' },
      { q: 'Proponha como articular o cuidado interdisciplinar em um caso fictício.' },
    ] },
    { choice: [
      { q: 'O planejamento de uma aula em sexualidade deve incluir:', o: ['Improviso total', 'Apenas conteúdos técnicos', 'Somente dinâmicas', 'Objetivos claros, linguagem adequada ao público, proteção e avaliação'], c: 3 },
      { q: 'A comunicação inclusiva e acessível em educação sexual exige:', o: ['Linguagem clara, respeito à diversidade e adaptação ao público', 'Jargões técnicos', 'Evitar temas sensíveis', 'Padrão único'], c: 0 },
      { q: 'As metodologias educativas em sexualidade podem incluir:', o: ['Apenas aulas expositivas', 'Dinâmicas, estudos de caso, rodas de conversa e materiais diversos', 'Somente leitura', 'Provas apenas'], c: 1 },
      { q: 'A proteção dos participantes em atividades educativas sobre sexualidade envolve:', o: ['Exposição de casos pessoais', 'Cobrança de depoimentos', 'Respeito aos limites, sigilo das participações e prevenção à revitimização', 'Nenhuma medida'], c: 2 },
      { q: 'A avaliação e a atualização profissional são importantes porque:', o: ['São burocracias', 'Apenas para iniciantes', 'São opcionais', 'O campo do conhecimento evolui e exige formação continuada'], c: 3 },
    ], text: [
      { q: 'Elabore o planejamento de uma aula de educação em sexualidade para público definido por você.' },
      { q: 'Descreva estratégias de comunicação inclusiva e acessível em educação sexual.' },
      { q: 'Apresente metodologias educativas adequadas a temas sensíveis de sexualidade.' },
      { q: 'Discuta os cuidados de proteção dos participantes e os limites do educador.' },
      { q: 'Reflicta sobre a importância da avaliação e da atualização profissional continuada.' },
    ] },
  ],
  'aconselhamento-familiar': [
    { choice: [
      { q: 'O aconselhamento, em sentido profissional, caracteriza-se por:', o: ['Um processo de escuta, orientação e apoio que ajuda pessoas e famílias a tomarem decisões', 'A imposição de soluções pelo conselheiro', 'Um atendimento médico', 'Uma terapia psicanalítica'], c: 0 },
      { q: 'O papel do conselheiro na sociedade inclui:', o: ['Substituir as decisões das famílias', 'Acolher demandas humanas, orientar e encaminhar dentro de limites claros', 'Atuar como juiz de conflitos', 'Apenas ações religiosas'], c: 1 },
      { q: 'A postura ética do conselheiro exige:', o: ['Divulgação de casos', 'Amizade com os atendidos', 'Sigilo, respeito, imparcialidade e clareza sobre limites de atuação', 'Julgamento moral'], c: 2 },
      { q: 'A escuta ativa no aconselhamento consiste em:', o: ['Interromper para dar conselhos rápidos', 'Falar mais do que o atendido', 'Responder apenas com silêncio', 'Ouvir com atenção, refletir o conteúdo e validar sentimentos'], c: 3 },
      { q: 'Os limites de atuação do conselheiro incluem:', o: ['Encaminhar a profissionais especializados demandas clínicas, jurídicas ou de saúde', 'Resolver tudo sozinho', 'Evitar encaminhamentos', 'Atender qualquer caso'], c: 0 },
    ], text: [
      { q: 'Defina aconselhamento e o papel do conselheiro na sociedade.' },
      { q: 'Descreva a postura ética e as responsabilidades profissionais no aconselhamento.' },
      { q: 'Explique a escuta ativa e o acolhimento como instrumentos de trabalho.' },
      { q: 'Analise os limites de atuação do conselheiro e quando encaminhar a serviços especializados.' },
      { q: 'Discuta a importância da comunicação no processo de aconselhamento.' },
    ] },
    { choice: [
      { q: 'A família, como organização, é compreendida hoje como:', o: ['Apenas o modelo nuclear', 'Estruturas diversas, com arranjos e formas múltiplas de cuidado e vínculo', 'Uma instituição imutável', 'Exclusivamente laços biológicos'], c: 1 },
      { q: 'Os ciclos de vida da família envolvem:', o: ['Apenas o casamento', 'Somente a infância', 'Transições como união, chegada de filhos, saída de casa e envelhecimento', 'Um percurso idêntico para todos'], c: 2 },
      { q: 'Os conflitos familiares:', o: ['Devem ser evitados a qualquer custo', 'Sempre indicam patologia', 'São irresolvíveis', 'Fazem parte da convivência e podem ser trabalhados de forma construtiva'], c: 3 },
      { q: 'A comunicação e a convivência familiar saudáveis incluem:', o: ['Escuta, diálogo, respeito às diferenças e negociação', 'Silêncio e obediência', 'Autoritarismo', 'Indiferença'], c: 0 },
      { q: 'As responsabilidades e os vínculos familiares são:', o: ['Fixos e imutáveis', 'Compartilhados e construídos ao longo do tempo', 'Apenas legais', 'Dispensáveis'], c: 1 },
    ], text: [
      { q: 'Analise uma dinâmica familiar fictícia sob a ótica dos ciclos de vida.' },
      { q: 'Descreva as transformações contemporâneas da família e seus efeitos na convivência.' },
      { q: 'Identifique padrões de comunicação e conflito em uma família fictícia e proponha melhorias.' },
      { q: 'Discuta a distribuição de responsabilidades e a construção de vínculos na família.' },
      { q: 'Explique como os ciclos de vida influenciam os conflitos e as formas de cuidado familiar.' },
    ] },
    { choice: [
      { q: 'A orientação familiar fundamenta-se em:', o: ['Receituários prontos', 'Apenas regras religiosas', 'Escuta, informação, apoio e construção de soluções junto com a família', 'Decisões do profissional'], c: 2 },
      { q: 'O acolhimento de famílias em dificuldade exige:', o: ['Culpabilização dos pais', 'Distanciamento', 'Pré-julgamentos', 'Sem julgamentos, com empatia e foco nos recursos existentes'], c: 3 },
      { q: 'Nos conflitos conjugais, o conselheiro deve:', o: ['Mediar a comunicação, sem tomar partido', 'Defender uma das partes', 'Ignorar o conflito', 'Decidir pelo casal'], c: 0 },
      { q: 'A orientação sobre responsabilidades parentais envolve:', o: ['Substituir os pais', 'Refletir sobre cuidados, limites e presença afetiva com os filhos', 'Imprimir modelos únicos', 'Evitar o tema de disciplina'], c: 1 },
      { q: 'O planejamento de ações de apoio deve ser:', o: ['Imposto pelo profissional', 'Genérico e padrão', 'Construído com a família, com metas realistas e acompanhamento', 'Abandonado após a primeira conversa'], c: 2 },
    ], text: [
      { q: 'Construa um plano de orientação para uma família fictícia em dificuldade.' },
      { q: 'Descreva o acolhimento de famílias em situação de vulnerabilidade, sem julgamentos.' },
      { q: 'Analise a condução de um conflito conjugal sob a perspectiva da mediação familiar.' },
      { q: 'Proponha orientações sobre responsabilidades parentais para uma família fictícia.' },
      { q: 'Elabore um plano de ações de apoio com metas e formas de acompanhamento.' },
    ] },
    { choice: [
      { q: 'O desenvolvimento infantil ocorre em etapas que:', o: ['São idênticas para todas as crianças', 'Dependem apenas da genética', 'São definidas pela escola', 'Se sucedem com ritmos individuais, exigindo cuidados adequados a cada fase'], c: 3 },
      { q: 'A adolescência é um período marcado por:', o: ['Transformações físicas, emocionais e sociais, com busca de autonomia', 'Estabilidade total', 'Ausência de conflitos', 'Dependência absoluta'], c: 0 },
      { q: 'As necessidades de proteção de crianças e adolescentes incluem:', o: ['Apenas alimentação', 'Cuidado, educação, saúde, convivência familiar e proteção contra violências', 'Somente escolaridade', 'Nenhuma medida específica'], c: 1 },
      { q: 'O comportamento infantojuvenil é influenciado por:', o: ['Apenas pela genética', 'Somente pelos amigos', 'Fatores familiares, sociais, emocionais e de desenvolvimento', 'Exclusivamente pela escola'], c: 2 },
      { q: 'A vulnerabilidade social e os fatores de risco:', o: ['Podem ser ignorados', 'São responsabilidade exclusiva da família', 'Não afetam o desenvolvimento', 'Exigem atenção especial e articulação da rede de proteção'], c: 3 },
    ], text: [
      { q: 'Relacione as etapas do desenvolvimento infantil às necessidades de proteção e cuidado.' },
      { q: 'Analise um caso fictício de comportamento infantojuvenil considerando fatores de vulnerabilidade.' },
      { q: 'Descreva as necessidades de desenvolvimento e proteção na adolescência.' },
      { q: 'Discuta o papel das relações familiares no comportamento de crianças e adolescentes.' },
      { q: 'Explique como a vulnerabilidade social influencia o desenvolvimento e quais ações de apoio são indicadas.' },
    ] },
    { choice: [
      { q: 'O ECA (Lei 8.069/1990) fundamenta-se no princípio de:', o: ['Proteção integral à criança e ao adolescente, priorizando seus direitos', 'Punição de famílias', 'Controle estatal', 'Indiferença social'], c: 0 },
      { q: 'Os direitos fundamentais previstos no ECA incluem:', o: ['Apenas educação', 'Vida, saúde, educação, convivência familiar, dignidade e respeito', 'Somente alimentação', 'Direitos apenas dos pais'], c: 1 },
      { q: 'O direito à convivência familiar e comunitária significa que:', o: ['Toda família deve ser separada', 'Instituições são sempre preferíveis', 'A criança deve crescer em ambiente familiar seguro, com apoio comunitário quando necessário', 'A família não importa'], c: 2 },
      { q: 'A proteção contra negligência, violência, exploração e abuso é:', o: ['Apenas da polícia', 'Exclusivamente da escola', 'Opcional', 'Dever da família, da sociedade e do Estado, de forma articulada'], c: 3 },
      { q: 'As responsabilidades da família, da sociedade e do Estado são:', o: ['Compartilhadas e complementares na garantia de direitos', 'Apenas da família', 'Somente do Estado', 'Dispensáveis'], c: 0 },
    ], text: [
      { q: 'Aplique os fundamentos do ECA a uma situação fictícia de violação de direitos.' },
      { q: 'Descreva os direitos fundamentais de crianças e adolescentes previstos no ECA.' },
      { q: 'Analise o direito à convivência familiar e comunitária em um caso fictício.' },
      { q: 'Explique como a família, a sociedade e o Estado se articulam na proteção contra violências.' },
      { q: 'Discuta os encaminhamentos cabíveis diante de violações de direitos de crianças e adolescentes.' },
    ] },
    { choice: [
      { q: 'O Conselho Tutelar é um órgão:', o: ['Judiciário', 'Permanente e autônomo, com atribuições de zelar pelos direitos da criança e do adolescente', 'Policial', 'Opcional do município'], c: 1 },
      { q: 'A composição do Conselho Tutelar é formada por:', o: ['Juízes de direito', 'Professores indicados pela escola', 'Conselheiros eleitos ou escolhidos pela comunidade, com mandato definido', 'Agentes de saúde'], c: 2 },
      { q: 'As atribuições do Conselho Tutelar previstas no ECA incluem:', o: ['Julgar crimes', 'Substituir a família', 'Legislar', 'Aplicar medidas de proteção e atender crianças e adolescentes em situação de risco'], c: 3 },
      { q: 'As medidas de proteção aplicáveis pelo Conselho incluem:', o: ['Orientação, apoio, encaminhamento a serviços e requisição de providências', 'Penas privativas de liberdade', 'Multa aos pais', 'Nada além de conselhos verbais'], c: 0 },
      { q: 'A diferença central entre o Conselho Tutelar e o Ministério Público é que:', o: ['São o mesmo órgão', 'O Conselho aplica medidas de proteção; o MP atua judicialmente e fiscaliza', 'O MP substitui o Conselho em tudo', 'O Conselho julga processos'], c: 1 },
    ], text: [
      { q: 'Descreva a estrutura e as atribuições do Conselho Tutelar.' },
      { q: 'Diferencie o Conselho Tutelar da assistência social, do Ministério Público e do Judiciário.' },
      { q: 'Explique o funcionamento do Conselho Tutelar e o processo de aplicação de medidas de proteção.' },
      { q: 'Analise os limites legais de atuação do Conselho Tutelar.' },
      { q: 'Discuta a importância do Conselho Tutelar na garantia de direitos da criança e do adolescente.' },
    ] },
    { choice: [
      { q: 'Sinais de negligência em crianças incluem:', o: ['Timidez ocasional', 'Preferência por brincar sozinha', 'Falta constante de higiene, alimentação, cuidados médicos e supervisão adequada', 'Notas escolares baixas isoladas'], c: 2 },
      { q: 'A violência psicológica contra crianças e adolescentes pode se manifestar por:', o: ['Castigos educativos adequados', 'Diálogo firme', 'Estabelecimento de limites', 'Humilhações, ameaças, rejeição e isolamento sistemático'], c: 3 },
      { q: 'A exploração do trabalho infantil é:', o: ['Uma violação de direitos, vedada pela legislação e combatida pela rede de proteção', 'Uma forma de aprendizagem sempre aceitável', 'Permitida em qualquer idade', 'Questão apenas cultural'], c: 0 },
      { q: 'Diante de uma situação de risco iminente, a prioridade é:', o: ['Aguardar confirmações', 'A proteção imediata da criança ou adolescente, com acionamento da rede', 'Resolver apenas com conversa', 'Notificar apenas a escola'], c: 1 },
      { q: 'Os registros e a comunicação de situações de violação de direitos devem ser:', o: ['Opcionais', 'Divulgados publicamente', 'Claros, objetivos, sigilosos e encaminhados aos órgãos competentes', 'Apenas verbais'], c: 2 },
    ], text: [
      { q: 'Elabore um protocolo de atendimento a uma situação fictícia de violação de direitos.' },
      { q: 'Descreva sinais de negligência, violência física, psicológica e sexual em crianças e adolescentes.' },
      { q: 'Analise a questão do trabalho infantil e os encaminhamentos cabíveis.' },
      { q: 'Explique o manejo de situações de risco e urgência, com priorização da proteção.' },
      { q: 'Discuta a importância dos registros e da comunicação formal nos casos de violação.' },
    ] },
    { choice: [
      { q: 'O Sistema de Garantia de Direitos da Criança e do Adolescente é formado por:', o: ['Apenas escolas', 'Somente a polícia', 'O governo estadual apenas', 'Conselhos de direitos, conselhos tutelares, Ministério Público, Judiciário e execução de políticas'], c: 3 },
      { q: 'A articulação entre o Conselho Tutelar e a rede de proteção é:', o: ['Essencial para o acompanhamento eficaz dos casos', 'Dispensável', 'Apenas formal', 'Obrigatória apenas em crimes'], c: 0 },
      { q: 'A relação entre escolas, saúde e assistência social na proteção infantil exige:', o: ['Sigilo absoluto entre setores', 'Comunicação, compartilhamento responsável de informações e trabalho conjunto', 'Atuação isolada', 'Apenas notificações anuais'], c: 1 },
      { q: 'Os encaminhamentos ao Ministério Público são cabíveis quando:', o: ['Sempre em qualquer caso', 'Apenas quando há crime', 'A situação exige providências judiciais ou de fiscalização de direitos', 'Nunca'], c: 2 },
      { q: 'O trabalho intersetorial no acompanhamento de casos:', o: ['Complica a rotina', 'É opcional', 'Substitui a família', 'Reduz lacunas de cuidado e aumenta a efetividade das medidas'], c: 3 },
    ], text: [
      { q: 'Mapeie a rede de proteção de uma região fictícia e suas atribuições.' },
      { q: 'Descreva como articular escolas, saúde, assistência social e Conselho Tutelar em um caso de acompanhamento.' },
      { q: 'Analise os papéis do Ministério Público e do Judiciário na garantia de direitos.' },
      { q: 'Explique a importância do trabalho intersetorial na proteção de crianças e adolescentes.' },
      { q: 'Proponha um plano de acompanhamento intersetorial para uma família fictícia em situação de risco.' },
    ] },
    { choice: [
      { q: 'As técnicas de escuta e acolhimento familiar incluem:', o: ['Empatia, perguntas abertas, validação e comunicação não violenta', 'Interpretações rápidas', 'Julgamentos', 'Silêncio total'], c: 0 },
      { q: 'A comunicação em situações de conflito deve pautar-se por:', o: ['Acusações', 'Escuta, respeito, foco no problema e busca de acordos', 'Autoritarismo', 'Evitação permanente'], c: 1 },
      { q: 'O atendimento humanizado de crianças e responsáveis significa:', o: ['Atendimento rápido e impessoal', 'Culpabilização dos pais', 'Respeito à dignidade, linguagem adequada e cuidado com o sofrimento', 'Distanciamento afetivo'], c: 2 },
      { q: 'A prevenção da revitimização exige:', o: ['Repetir perguntas para confirmar', 'Expor a criança a audiências', 'Ignorar seu sofrimento', 'Evitar repetição desnecessária de depoimentos e proteger a criança durante o atendimento'], c: 3 },
      { q: 'O sigilo e a proteção de informações no atendimento:', o: ['São deveres profissionais, com as exceções legais de risco e violação de direitos', 'São absolutos e sem exceções', 'São opcionais', 'Não se aplicam'], c: 0 },
    ], text: [
      { q: 'Redija a condução de uma entrevista fictícia de acolhimento familiar em conflito.' },
      { q: 'Descreva técnicas de comunicação não violenta aplicadas a situações de conflito familiar.' },
      { q: 'Analise o atendimento humanizado de crianças e responsáveis em situações de sofrimento.' },
      { q: 'Explique como prevenir a revitimização no atendimento a crianças e adolescentes.' },
      { q: 'Discuta os limites do sigilo e a proteção de informações nos atendimentos.' },
    ] },
    { choice: [
      { q: 'A organização do atendimento e do acompanhamento profissional exige:', o: ['Improviso', 'Planejamento, registros, definição de objetivos e revisão periódica', 'Atendimento sem registros', 'Apenas boa vontade'], c: 1 },
      { q: 'Os relatórios e registros profissionais devem ser:', o: ['Subjetivos e opinativos', 'Divulgados livremente', 'Objetivos, baseados em fatos, sigilosos e úteis ao acompanhamento', 'Opcionais'], c: 2 },
      { q: 'A análise de situações práticas de aconselhamento é útil para:', o: ['Culpar atendidos', 'Fixar rotinas rígidas', 'Evitar mudanças', 'Aprender com a prática, identificar padrões e aprimorar condutas'], c: 3 },
      { q: 'Os estudos de caso envolvendo direitos de crianças e adolescentes ajudam a:', o: ['Aplicar a legislação e a articular a rede em situações concretas', 'Substituir a lei', 'Apenas a teoria', 'Evitar encaminhamentos'], c: 0 },
      { q: 'O desenvolvimento profissional do conselheiro envolve:', o: ['Estagnar após o curso', 'Formação continuada, supervisão e revisão ética da prática', 'Atuar sem limites', 'Ignorar a legislação'], c: 1 },
    ], text: [
      { q: 'Produza um relatório profissional de acompanhamento familiar fictício.' },
      { q: 'Descreva as boas práticas de organização do atendimento e dos registros.' },
      { q: 'Analise uma situação prática de aconselhamento, propondo condutas e encaminhamentos.' },
      { q: 'Elabore um estudo de caso envolvendo direitos de crianças e adolescentes e a atuação da rede.' },
      { q: 'Reflicta sobre a ética, os limites institucionais e o desenvolvimento profissional continuado.' },
    ] },
  ],
  'cuidados-idosos': [
    { choice: [
      { q: 'O envelhecimento é um processo:', o: ['Patológico sempre', 'Idêntico para todos', 'Natural, heterogêneo e multidimensional, que varia entre as pessoas', 'Apenas biológico'], c: 2 },
      { q: 'As alterações físicas e fisiológicas do envelhecimento incluem:', o: ['Ausência de mudanças', 'Apenas perda de memória', 'Somente quedas', 'Redução de massa muscular, alterações sensoriais e menor elasticidade'], c: 3 },
      { q: 'As alterações cognitivas e emocionais esperadas no envelhecimento:', o: ['Incluem mudanças leves de memória, preservando inteligência e sabedoria', 'Significam demência sempre', 'Não existem', 'São irreversíveis em todos os casos'], c: 0 },
      { q: 'Os aspectos sociais e familiares no envelhecimento envolvem:', o: ['Isolamento obrigatório', 'Mudanças de papéis, redes de apoio e necessidade de participação e vínculos', 'Apenas aposentadoria', 'Nenhuma mudança'], c: 1 },
      { q: 'Os direitos da pessoa idosa prevêem:', o: ['Apenas assistência médica', 'Dependência total da família', 'Dignidade, respeito, autonomia, proteção contra violências e valorização', 'Segregação social'], c: 2 },
    ], text: [
      { q: 'Explique o envelhecimento em suas dimensões física, cognitiva, emocional e social.' },
      { q: 'Descreva as alterações esperadas do envelhecimento e seus impactos nos cuidados cotidianos.' },
      { q: 'Analise o papel da família e da sociedade na valorização da pessoa idosa.' },
      { q: 'Discuta os direitos e a dignidade da pessoa idosa na prática do cuidado.' },
      { q: 'Explique como diferenciar mudanças esperadas de sinais que exigem avaliação especializada.' },
    ] },
    { choice: [
      { q: 'As atribuições do cuidador de idosos incluem:', o: ['Diagnosticar doenças', 'Prescrever medicamentos', 'Substituir a família', 'Auxiliar nas atividades diárias, observar sinais de alerta e promover bem-estar'], c: 3 },
      { q: 'O perfil profissional do cuidador exige:', o: ['Empatia, paciência, conhecimento técnico, responsabilidade e boa comunicação', 'Apenas força física', 'Somente experiência informal', 'Distanciamento afetivo total'], c: 0 },
      { q: 'A ética e a postura profissional do cuidador envolvem:', o: ['Divulgação da rotina do idoso', 'Respeito à privacidade, à dignidade e aos limites da atuação', 'Descuido com o sigilo', 'Decisões clínicas próprias'], c: 1 },
      { q: 'A comunicação com a pessoa idosa deve considerar:', o: ['Fala rápida e baixa', 'Gritos', 'Possíveis alterações de audição, visão e processamento, com clareza e paciência', 'Evitar contato visual'], c: 2 },
      { q: 'Os limites de atuação do cuidador incluem:', o: ['Atuar como enfermeiro', 'Medicar por conta própria', 'Decidir sobre tratamentos', 'Não realizar procedimentos clínicos sem treino e encaminhar necessidades de saúde'], c: 3 },
    ], text: [
      { q: 'Descreva o perfil profissional do cuidador, suas atribuições e responsabilidades.' },
      { q: 'Analise os limites legais e éticos da atuação do cuidador de idosos.' },
      { q: 'Explique estratégias de comunicação adequadas a pessoas idosas com diferentes condições.' },
      { q: 'Discuta a importância da ética e da postura profissional no cuidado cotidiano.' },
      { q: 'Descreva como o cuidador deve agir diante de uma necessidade de saúde que excede seus limites.' },
    ] },
    { choice: [
      { q: 'Os cuidados de higiene pessoal da pessoa idosa devem:', o: ['Preservar a dignidade, a privacidade e a segurança durante todo o processo', 'Ser realizados às pressas', 'Ignorar o conforto', 'Depender apenas do idoso'], c: 0 },
      { q: 'No banho assistido, é importante:', o: ['Usar água quente em excesso', 'Verificar a temperatura da água, prevenir quedas e cuidar da pele', 'Deixar o idoso sozinho', 'Pressa'], c: 1 },
      { q: 'A higiene bucal e o cuidado com próteses dentárias são importantes porque:', o: ['São apenas estéticos', 'Podem ser ignorados', 'Previnem infecções, melhoram a alimentação e a qualidade de vida', 'São opcionais'], c: 2 },
      { q: 'O vestuário e o conforto pessoal do idoso devem considerar:', o: ['Apenas a moda', 'Roupas apertadas', 'Somente o custo', 'Facilidade de uso, tecidos confortáveis e segurança'], c: 3 },
      { q: 'A prevenção de lesões por pressão (escaras) inclui:', o: ['Mudanças de posição, cuidados com a pele, hidratação e avaliação constante', 'Manter o idoso sempre na mesma posição', 'Apenas pomadas', 'Nenhuma medida'], c: 0 },
    ], text: [
      { q: 'Apresente um roteiro de cuidados de higiene e conforto para uma pessoa idosa dependente.' },
      { q: 'Descreva os cuidados durante o banho assistido, com atenção à segurança e à dignidade.' },
      { q: 'Explique a importância da higiene bucal e do cuidado com próteses.' },
      { q: 'Analise as medidas de prevenção de lesões por pressão em pessoas acamadas.' },
      { q: 'Discuta como os cuidados de higiene promovem conforto e bem-estar.' },
    ] },
    { choice: [
      { q: 'As necessidades nutricionais da pessoa idosa incluem:', o: ['Restrições extremas', 'Dietas equilibradas, ricas em nutrientes, com atenção a condições de saúde específicas', 'Apenas suplementos', 'Comida sem variedade'], c: 1 },
      { q: 'A hidratação do idoso é fundamental porque:', o: ['Idosos não precisam de água', 'Substitui a alimentação', 'A sede pode diminuir com a idade, aumentando o risco de desidratação', 'É irrelevante'], c: 2 },
      { q: 'Dificuldades de mastigação e deglutição exigem:', o: ['Forçar a alimentação', 'Suspender a comida', 'Apenas líquidos', 'Adaptação dos alimentos e avaliação profissional quando necessário'], c: 3 },
      { q: 'A prevenção de engasgos durante a alimentação inclui:', o: ['Posicionamento adequado, alimentos adaptados e supervisão', 'Alimentação rápida', 'Conversas animadas durante a refeição', 'Deitar o idoso após comer'], c: 0 },
      { q: 'O planejamento da alimentação do idoso deve considerar:', o: ['Apenas o custo', 'Preferências, condições de saúde, rotina e aspectos culturais', 'Somente dietas padrão', 'Nada além da quantidade'], c: 1 },
    ], text: [
      { q: 'Planeje as rotinas alimentares e de hidratação de uma pessoa idosa fictícia com dificuldades de mastigação.' },
      { q: 'Explique as necessidades nutricionais no envelhecimento e os cuidados de planejamento.' },
      { q: 'Descreva os cuidados de segurança durante a alimentação e a prevenção de engasgos.' },
      { q: 'Analise sinais de alerta que exigem encaminhamento nutricional ou médico.' },
      { q: 'Discuta a importância do respeito às preferências e à cultura alimentar do idoso.' },
    ] },
    { choice: [
      { q: 'As limitações de mobilidade no envelhecimento podem causar:', o: ['Apenas desconforto estético', 'Nenhum efeito', 'Perda de autonomia, quedas e isolamento se não forem cuidadas', 'Melhora física'], c: 2 },
      { q: 'As técnicas de transferência e posicionamento devem:', o: ['Ser improvisadas', 'Usar força bruta', 'Ser evitadas sempre', 'Preservar a segurança do idoso e do cuidador, com posturas corretas'], c: 3 },
      { q: 'A prevenção de quedas no domicílio inclui:', o: ['Adaptação do ambiente, iluminação, antiderrapantes e apoios', 'Apenas medicação', 'Restrição total de movimentos', 'Nenhuma medida'], c: 0 },
      { q: 'Os dispositivos de apoio à locomoção (bengalas, andadores) devem ser:', o: ['Escolhidos ao acaso', 'Orientados por profissionais e ajustados ao idoso', 'Evitados sempre', 'Usados sem treinamento'], c: 1 },
      { q: 'Os exercícios e atividades físicas orientadas para idosos:', o: ['São arriscados sempre', 'Devem ser evitados', 'Promovem autonomia, equilíbrio e bem-estar, com segurança', 'Substituem o acompanhamento médico'], c: 2 },
    ], text: [
      { q: 'Descreva técnicas seguras de transferência e posicionamento de pessoas idosas.' },
      { q: 'Elabore um plano de prevenção de quedas no ambiente domiciliar.' },
      { q: 'Explique o uso adequado de dispositivos de apoio à locomoção.' },
      { q: 'Analise a importância da atividade física orientada no envelhecimento.' },
      { q: 'Discuta como promover a mobilidade preservando a segurança do idoso e do cuidador.' },
    ] },
    { choice: [
      { q: 'As doenças crônicas mais comuns na terceira idade incluem:', o: ['Apenas gripe', 'Somente alergias', 'Nenhuma em especial', 'Hipertensão, diabetes, artrose e doenças respiratórias'], c: 3 },
      { q: 'O cuidado com medicamentos do idoso exige:', o: ['Administração conforme prescrição, organização e observação de efeitos', 'Ajuste livre de doses', 'Suspensão por conta própria', 'Uma receita para todos'], c: 0 },
      { q: 'Sinais e sintomas que exigem atenção imediata incluem:', o: ['Apenas fadiga leve', 'Confusão súbita, dor no peito, falta de ar e quedas', 'Sonolência ocasional', 'Apetite reduzido isolado'], c: 1 },
      { q: 'Em situações de urgência com a pessoa idosa, o cuidador deve:', o: ['Aguardar melhora', 'Medicar por conta própria', 'Acionar o SAMU (192) ou serviços de emergência e seguir orientações', 'Resolver sozinho'], c: 2 },
      { q: 'O acompanhamento regular de saúde do idoso é importante porque:', o: ['É burocracia', 'Substitui o cuidado diário', 'É opcional', 'Previne complicações, controla doenças e detecta alterações precocemente'], c: 3 },
    ], text: [
      { q: 'Elabore um plano de acompanhamento de saúde para uma pessoa idosa com doenças crônicas.' },
      { q: 'Descreva os cuidados com medicamentos conforme prescrição e os riscos da automedicação.' },
      { q: 'Apresente os principais sinais de alerta que exigem atenção médica imediata.' },
      { q: 'Explique as condutas de urgência e os encaminhamentos adequados.' },
      { q: 'Analise a importância do acompanhamento preventivo na saúde do idoso.' },
    ] },
    { choice: [
      { q: 'A saúde emocional da pessoa idosa é influenciada por:', o: ['Vínculos, autonomia, propósito de vida e cuidados de qualidade', 'Apenas a idade', 'Somente a saúde física', 'Nada que possa ser cuidado'], c: 0 },
      { q: 'Alterações leves de memória no envelhecimento:', o: ['Sempre indicam demência', 'Podem ser esperadas, mas devem ser acompanhadas quando mudam o cotidiano', 'Não existem', 'São irreversíveis sempre'], c: 1 },
      { q: 'A doença de Alzheimer é:', o: ['Um envelhecimento normal', 'Uma doença contagiosa', 'Uma demência neurodegenerativa que afeta memória, linguagem e funcionalidade', 'Curável com vitaminas'], c: 2 },
      { q: 'A depressão e o isolamento social na velhice:', o: ['São normais e dispensam cuidado', 'Inexistentes', 'Apenas tristeza passageira', 'São comuns, tratáveis e exigem atenção e acolhimento'], c: 3 },
      { q: 'A estimulação cognitiva e a interação social:', o: ['Preservam funções cognitivas e promovem qualidade de vida', 'São inúteis', 'Substituem o tratamento médico', 'Devem ser evitadas'], c: 0 },
    ], text: [
      { q: 'Proponha atividades de estimulação cognitiva e interação social para uma pessoa idosa fictícia.' },
      { q: 'Diferencie mudanças cognitivas esperadas de sinais que exigem avaliação especializada.' },
      { q: 'Analise os sinais de depressão e isolamento social na velhice e as condutas de acolhimento.' },
      { q: 'Discuta o cuidado com pessoas idosas com demência e a importância da rotina.' },
      { q: 'Explique como a saúde emocional influencia a qualidade de vida no envelhecimento.' },
    ] },
    { choice: [
      { q: 'O cuidado a idosos com limitações funcionais exige:', o: ['Substituição total de suas escolhas', 'Adaptação das atividades, preservação da autonomia possível e apoio constante', 'Isolamento', 'Nenhuma adaptação'], c: 1 },
      { q: 'A comunicação com pessoas dependentes deve:', o: ['Ser rápida', 'Evitar o contato', 'Ser clara, paciente, com contato visual e respeito ao tempo de resposta', 'Usar tom infantilizado'], c: 2 },
      { q: 'O acompanhamento de idosos com demência envolve:', o: ['Restrições absolutas', 'Confrontos', 'Abandono de atividades', 'Rotina estável, segurança, estimulação e manejo compassivo de comportamentos'], c: 3 },
      { q: 'A assistência à pessoa idosa acamada deve prevenir:', o: ['Lesões por pressão, infecções, contraturas e desconfortos', 'Apenas o tédio', 'Somente quedas', 'Nada em especial'], c: 0 },
      { q: 'Os cuidados paliativos têm como princípios:', o: ['Aceleração do fim', 'Alívio do sofrimento, dignidade, conforto e apoio à família', 'Abandono do cuidado', 'Apenas procedimentos médicos'], c: 1 },
    ], text: [
      { q: 'Descreva um plano de cuidados para pessoa idosa acamada ou com demência.' },
      { q: 'Explique estratégias de comunicação com pessoas idosas dependentes.' },
      { q: 'Analise o manejo de comportamentos desafiadores na demência, com postura compassiva.' },
      { q: 'Discuta os princípios dos cuidados paliativos e a humanização do cuidado.' },
      { q: 'Proponha medidas de prevenção de complicações em idosos acamados.' },
    ] },
    { choice: [
      { q: 'A relação entre cuidador, pessoa idosa e família deve ser pautada por:', o: ['Segredos', 'Conflitos', 'Comunicação, confiança, divisão de responsabilidades e respeito', 'Distanciamento'], c: 2 },
      { q: 'A adaptação do ambiente para o idoso inclui:', o: ['Apenas decoração', 'Mobiliário baixo e difícil', 'Nenhuma mudança', 'Barras de apoio, iluminação, pisos seguros e organização dos espaços'], c: 3 },
      { q: 'A negligência, a violência e o abuso contra idosos são:', o: ['Violações de direitos, que devem ser identificadas e comunicadas aos órgãos competentes', 'Questões privadas', 'Raros demais para preocupar', 'Responsabilidade apenas da família'], c: 0 },
      { q: 'O Estatuto da Pessoa Idosa (Lei 10.741/2003) garante:', o: ['Apenas aposentadoria', 'Direitos de cidadania, saúde, convivência familiar e proteção contra violências', 'Somente atendimento hospitalar', 'Direitos apenas econômicos'], c: 1 },
      { q: 'A rede de apoio familiar, social e comunitária:', o: ['É dispensável', 'Substitui o cuidador', 'Fortalece o cuidado e deve ser articulada de forma ativa', 'Existe apenas em emergências'], c: 2 },
    ], text: [
      { q: 'Analise um caso fictício de risco de violência contra pessoa idosa, aplicando o Estatuto.' },
      { q: 'Descreva adaptações de ambiente que promovam segurança e autonomia do idoso.' },
      { q: 'Explique como identificar e comunicar casos de negligência ou abuso contra idosos.' },
      { q: 'Discuta a importância da articulação da rede de apoio no cuidado cotidiano.' },
      { q: 'Analise os direitos da pessoa idosa e sua aplicação na prática do cuidado.' },
    ] },
    { choice: [
      { q: 'A organização da rotina de cuidados é importante porque:', o: ['É apenas burocracia', 'Deve ser evitada', 'Substitui o planejamento', 'Proporciona segurança, previsibilidade e qualidade no cuidado'], c: 3 },
      { q: 'Os registros, anotações e relatórios do cuidador servem para:', o: ['Documentar o cuidado, observar mudanhas e comunicar a equipe e a família', 'Apenas controle de horas', 'Nada prático', 'Divulgação externa'], c: 0 },
      { q: 'O planejamento de cuidados individualizados deve considerar:', o: ['Um modelo único', 'Necessidades, preferências, condições de saúde e objetivos de cada idoso', 'Apenas a rotina do cuidador', 'Somente o custo'], c: 1 },
      { q: 'As simulações de situações cotidianas são úteis para:', o: ['Avaliar apenas erros', 'Substituir a prática', 'Treinar habilidades e preparar o cuidador para desafios reais', 'Evitar imprevistos'], c: 2 },
      { q: 'O desenvolvimento da carreira do cuidador envolve:', o: ['Estagnar', 'Atuar sem treinamento', 'Nada além da prática', 'Formação continuada, especialização e valorização profissional'], c: 3 },
    ], text: [
      { q: 'Elabore um plano de cuidados individualizado com rotina, registros e relatórios.' },
      { q: 'Descreva a importância dos registros na continuidade e na qualidade do cuidado.' },
      { q: 'Analise como o planejamento individualizado atende às necessidades específicas de cada idoso.' },
      { q: 'Discuta o mercado de trabalho e as possibilidades de desenvolvimento profissional do cuidador.' },
      { q: 'Reflicta sobre o cuidado como profissão e sua importância social.' },
    ] },
  ],
  'consultoria-teologica': [
    { choice: [
      { q: 'A Teologia, como campo de estudo, caracteriza-se por:', o: ['A reflexão sistemática sobre a fé, a religião e suas tradições', 'Uma ciência natural', 'Um ramo da filosofia apenas', 'Um conjunto de ritos'], c: 0 },
      { q: 'A história do pensamento teológico inclui:', o: ['Apenas o período bíblico', 'Períodos patrístico, medieval, moderno e contemporâneo, com debates próprios', 'Somente a era moderna', 'Nenhuma periodização'], c: 1 },
      { q: 'As principais áreas da teologia incluem:', o: ['Apenas a dogmática', 'Somente a exegese', 'Bíblica, sistemática, histórica, prática e moral', 'Exclusivamente a ética'], c: 2 },
      { q: 'A teologia sistemática ocupa-se de:', o: ['Apenas datas históricas', 'Somente rituais', 'Crítica textual apenas', 'Organizar e articular os conceitos e doutrinas de uma tradição'], c: 3 },
      { q: 'O papel social do consultor teológico inclui:', o: ['Orientar, escutar e oferecer reflexão fundamentada em sua tradição, com respeito', 'Impor crenças', 'Substituir terapeutas', 'Legislar'], c: 0 },
    ], text: [
      { q: 'Apresente os fundamentos da Teologia como campo de estudo e suas principais áreas.' },
      { q: 'Descreva a evolução histórica do pensamento teológico.' },
      { q: 'Explique a teologia sistemática e suas aplicações na consultoria.' },
      { q: 'Analise o papel social do consultor teológico na sociedade contemporânea.' },
      { q: 'Discuta as diferenças entre estudo teológico e aplicação consultiva.' },
    ] },
    { choice: [
      { q: 'A formação histórica e a organização da Bíblia envolvem:', o: ['Uma autoria única e imediata', 'Um processo de composição, transmissão e canonização ao longo de séculos', 'Tradução direta e única', 'Um livro apenas'], c: 1 },
      { q: 'O Antigo Testamento é composto por:', o: ['Apenas leis', 'Somente profecias', 'Textos de diferentes gêneros, épocas e tradições de Israel', 'Textos exclusivamente gregos'], c: 2 },
      { q: 'O Novo Testamento inclui:', o: ['Apenas os Evangelhos', 'Somente cartas de Paulo', 'Textos hebraicos apenas', 'Evangelhos, Atos, Epístolas e Apocalipse, com diversidade de autores'], c: 3 },
      { q: 'A hermenêutica refere-se a:', o: ['Princípios e métodos de interpretação de textos', 'Tradução literal apenas', 'Estudo de manuscritos', 'Pregação'], c: 0 },
      { q: 'A exegese é:', o: ['Uma interpretação livre', 'A análise cuidadosa do texto em seu contexto, buscando seu sentido original', 'Uma tradução', 'Um tipo de oração'], c: 1 },
    ], text: [
      { q: 'Aplique princípios de hermenêutica e exegese a um texto bíblico à sua escolha.' },
      { q: 'Descreva a formação histórica e a organização da Bíblia.' },
      { q: 'Explique as diferenças de contexto entre Antigo e Novo Testamento.' },
      { q: 'Discuta a importância do contexto histórico na interpretação bíblica.' },
      { q: 'Analise os riscos de leituras anacrônicas ou impositivas dos textos religiosos.' },
    ] },
    { choice: [
      { q: 'A origem e a expansão do cristianismo estão ligadas a:', o: ['Apenas concílios', 'Somente imperadores', 'A mensagem de Jesus e a difusão por missionários no mundo romano', 'Uma revolução militar'], c: 2 },
      { q: 'A Igreja primitiva caracterizava-se por:', o: ['Grandes catedrais', 'Instituição estatal', 'Estrutura hierárquica centralizada', 'Comunidades pequenas, perseguidas, com forte vínculo e partilha'], c: 3 },
      { q: 'A Reforma Protestante (século XVI) resultou em:', o: ['Novas tradições cristãs, com ênfases diversas em fé, escritura e salvação', 'O fim do cristianismo', 'A unificação de todas as igrejas', 'A separação entre fé e prática'], c: 0 },
      { q: 'As principais tradições cristãs incluem:', o: ['Apenas duas', 'Ortodoxa, Católica Romana e diversas tradições protestantes', 'Somente a protestante', 'Exclusivamente a oriental'], c: 1 },
      { q: 'A diversidade denominacional contemporânea deve ser compreendida com:', o: ['Condenação', 'Indiferença', 'Respeito histórico e diálogo, sem reduzir uma tradição à outra', 'Uniformização forçada'], c: 2 },
    ], text: [
      { q: 'Elabore uma linha do tempo das tradições cristãs, destacando movimentos e reformas.' },
      { q: 'Analise as causas e consequências da Reforma Protestante.' },
      { q: 'Descreva a organização da Igreja primitiva e suas práticas.' },
      { q: 'Compare duas tradições cristãs, com respeito às diferenças confessionais.' },
      { q: 'Discuta a diversidade contemporânea do cristianismo e a importância do diálogo.' },
    ] },
    { choice: [
      { q: 'A doutrina de Deus trata de:', o: ['Apenas rituais', 'Somente moralidade', 'História das igrejas', 'A natureza, atributos e ações divinas conforme as tradições teológicas'], c: 3 },
      { q: 'A Cristologia ocupa-se de:', o: ['A pessoa e os ensinamentos de Jesus Cristo', 'A história da Igreja', 'Os anjos', 'A moral cristã apenas'], c: 0 },
      { q: 'A Pneumatologia estuda:', o: ['Os profetas', 'O Espírito Santo e sua atuação', 'Os sacramentos', 'A escatologia'], c: 1 },
      { q: 'A antropologia teológica refere-se a:', o: ['O estudo dos anjos', 'A cosmologia', 'A compreensão do ser humano à luz da fé', 'A política religiosa'], c: 2 },
      { q: 'A escatologia trata de:', o: ['Apenas o Apocalipse literalmente', 'Somente ritos fúnebres', 'A história antiga', 'As questões sobre o destino final, a morte, a ressurreição e as esperanças últimas'], c: 3 },
    ], text: [
      { q: 'Explique as principais doutrinas teológicas e suas implicações para a compreensão do ser humano.' },
      { q: 'Discorra sobre a Cristologia e as diferentes leituras sobre a pessoa de Jesus.' },
      { q: 'Apresente a doutrina do Espírito Santo e suas expressões nas tradições cristãs.' },
      { q: 'Analise a antropologia teológica e sua influência na ética e no cuidado pastoral.' },
      { q: 'Discuta a escatologia como fonte de esperança e responsabilidade, sem imposição de leituras únicas.' },
    ] },
    { choice: [
      { q: 'A ética religiosa fundamenta-se em:', o: ['Princípios morais derivados das tradições de fé e da reflexão comunitária', 'Apenas na lei civil', 'Somente na tradição', 'Na opinião individual apenas'], c: 0 },
      { q: 'A moralidade e a responsabilidade individual são pensadas em conjunto com:', o: ['Apenas regras externas', 'A consciência, a comunidade e o bem comum', 'Somente punições', 'O interesse próprio'], c: 1 },
      { q: 'A filosofia da religião investiga questões como:', o: ['Apenas datas religiosas', 'Somente rituais', 'A existência de Deus, o problema do mal, a fé e a razão', 'A administração de igrejas'], c: 2 },
      { q: 'A relação entre fé e razão é pensada historicamente como:', o: ['Uma oposição absoluta', 'Uma identidade total', 'Um tema sem importância', 'Um diálogo com tensões e complementaridades'], c: 3 },
      { q: 'A ética profissional na consultoria teológica exige:', o: ['Sigilo, respeito às consciências e limites claros de atuação', 'Imposição de crenças', 'Atuação sem limites', 'Divulgação de casos'], c: 0 },
    ], text: [
      { q: 'Discuta a relação entre fé, razão e moralidade na tradição teológica.' },
      { q: 'Apresente fundamentos de ética religiosa e sua aplicação na consultoria.' },
      { q: 'Analise uma questão da filosofia da religião e suas ressonâncias na prática pastoral.' },
      { q: 'Explique a importância da ética profissional e do respeito às consciências.' },
      { q: 'Reflicta sobre a responsabilidade moral individual e comunitária nas escolhas religiosas.' },
    ] },
    { choice: [
      { q: 'A sociologia da religião estuda:', o: ['Apenas rituais', 'A relação entre religião, instituições, grupos e sociedade', 'Somente textos sagrados', 'A fé individual apenas'], c: 1 },
      { q: 'A psicologia da religião investiga:', o: ['Apenas patologias', 'Somente a neurociência', 'Processos psicológicos ligados à fé, à experiência religiosa e ao comportamento', 'A história das igrejas'], c: 2 },
      { q: 'A relação entre religião, cultura e comportamento social é:', o: ['Nula', 'Fixa e imutável', 'Apenas negativa', 'Dinâmica, com influências recíprocas e diversas expressões'], c: 3 },
      { q: 'O pluralismo religioso e o diálogo inter-religioso exigem:', o: ['Respeito mútuo, escuta e convivência pacífica entre diferentes tradições', 'Uniformização', 'Competição', 'Isolamento'], c: 0 },
      { q: 'A religião e a família relacionam-se de modo:', o: ['Nulo', 'Profundo, influenciando valores, rituais e formas de cuidado', 'Apenas conflituoso', 'Exclusivamente político'], c: 1 },
    ], text: [
      { q: 'Analise o papel da religião na sociedade contemporânea a partir de perspectivas sociológica e psicológica.' },
      { q: 'Discuta como a religião influencia a cultura e o comportamento social.' },
      { q: 'Explique a importância do diálogo inter-religioso em sociedades pluralistas.' },
      { q: 'Analise a relação entre religião, família e transformações sociais.' },
      { q: 'Reflicta sobre os desafios do pluralismo religioso para o consultor teológico.' },
    ] },
    { choice: [
      { q: 'O aconselhamento pastoral caracteriza-se por:', o: ['Terapia clínica completa', 'Imposição de condutas', 'Escuta, acolhimento e orientação fundamentada na fé, com limites claros', 'Julgamento moral'], c: 2 },
      { q: 'A escuta e o acolhimento no aconselhamento pastoral devem ser:', o: ['Diretivos e rápidos', 'Distantes', 'Baseados em condenações', 'Empáticos, respeitosos e sem julgamentos'], c: 3 },
      { q: 'O aconselhamento em conflitos familiares, na perspectiva pastoral, deve:', o: ['Mediar com imparcialidade, promovendo diálogo e reconciliação possível', 'Tomar partido', 'Ignorar o conflito', 'Decidir pelo casal'], c: 0 },
      { q: 'A orientação espiritual em situações de sofrimento deve:', o: ['Explicar o sofrimento como punição', 'Acolher a dor, oferecer sentido e esperança sem minimizar o sofrimento', 'Evitar o tema', 'Promessas de cura'], c: 1 },
      { q: 'Diante de demandas clínicas, o consultor teológico deve:', o: ['Atender sozinho', 'Ignorar os sinais', 'Reconhecer os limites da atuação e encaminhar a profissionais de saúde', 'Substituir o tratamento'], c: 2 },
    ], text: [
      { q: 'Descreva a condução de uma sessão fictícia de aconselhamento pastoral.' },
      { q: 'Explique os fundamentos da escuta e do acolhimento na orientação religiosa.' },
      { q: 'Analise a condução de um conflito familiar sob a perspectiva do aconselhamento pastoral.' },
      { q: 'Discuta a orientação espiritual em situações de sofrimento e luto.' },
      { q: 'Explique os limites da atuação pastoral diante de demandas clínicas e psicológicas.' },
    ] },
    { choice: [
      { q: 'A comunicação religiosa eficaz exige:', o: ['Jargões técnicos sempre', 'Improviso total', 'Monólogos longos', 'Conhecimento do público, linguagem adequada e respeito às diversidades'], c: 3 },
      { q: 'As técnicas de exposição de conteúdos incluem:', o: ['Organização lógica, clareza, exemplos e recursos visuais', 'Apenas leitura', 'Somente improviso', 'Silêncio'], c: 0 },
      { q: 'A preparação de estudos e aulas bíblicas deve contemplar:', o: ['Apenas citações', 'Pesquisa, objetivos, estrutura e aplicação prática', 'Somente opiniões', 'Nenhum plano'], c: 1 },
      { q: 'As palestras e encontros educativos são mais eficazes quando:', o: ['São apenas expositivas', 'Evitam perguntas', 'Há interação, clareza e adequação ao público', 'São longas demais'], c: 2 },
      { q: 'A comunicação institucional e em grupos exige:', o: ['Autoritarismo', 'Sigilo excessivo', 'Improviso', 'Planejamento, transparência e sensibilidade às dinâmicas grupais'], c: 3 },
    ], text: [
      { q: 'Produza um estudo bíblico ou palestra completa para um público definido por você.' },
      { q: 'Descreva técnicas de comunicação religiosa aplicadas ao ensino teológico.' },
      { q: 'Elabore o planejamento de uma aula bíblica, com objetivos e aplicação prática.' },
      { q: 'Analise a importância da linguagem adequada na comunicação religiosa.' },
      { q: 'Discuta os desafios da comunicação institucional em ambientes religiosos.' },
    ] },
    { choice: [
      { q: 'A identificação das necessidades do público na consultoria teológica exige:', o: ['Escuta, perguntas claras e compreensão do contexto', 'Pressuposições', 'Modelos prontos', 'Impaciência'], c: 0 },
      { q: 'O planejamento de processos de consultoria envolve:', o: ['Improviso', 'Definição de objetivos, etapas, recursos e formas de acompanhamento', 'Apenas uma conversa', 'Modelos fixos'], c: 1 },
      { q: 'Os pareceres e orientações devem ser:', o: ['Opinativos', 'Vagos', 'Fundamentados, claros, respeitosos e coerentes com os limites da atuação', 'Impostos'], c: 2 },
      { q: 'A análise de situações e conflitos religiosos deve considerar:', o: ['Apenas doutrinas', 'Somente a lei', 'Nada além da fé', 'Fatores históricos, culturais, teológicos e relacionais'], c: 3 },
      { q: 'Os estudos de caso e propostas de orientação são úteis para:', o: ['Aplicar conhecimentos em situações reais e aprimorar a prática', 'Apenas avaliação', 'Substituir a teoria', 'Evitar decisões'], c: 0 },
    ], text: [
      { q: 'Elabore um parecer consultivo fictício sobre um conflito de natureza religiosa.' },
      { q: 'Descreva o processo de planejamento de uma consultoria teológica.' },
      { q: 'Analise os fatores envolvidos em conflitos religiosos e as possíveis orientações.' },
      { q: 'Explique como identificar as necessidades reais do público na consultoria.' },
      { q: 'Discuta os limites éticos da elaboração de pareceres e orientações.' },
    ] },
    { choice: [
      { q: 'A organização dos serviços de consultoria teológica inclui:', o: ['Improviso', 'Rotinas de atendimento, registros, materiais e formas de acompanhamento', 'Apenas atendimento informal', 'Nenhum planejamento'], c: 1 },
      { q: 'O atendimento individual e institucional exige:', o: ['Modelo único', 'Distanciamento', 'Adaptação da abordagem conforme o público e a demanda', 'Padrões rígidos sem flexibilidade'], c: 2 },
      { q: 'A ética, a confidencialidade e a responsabilidade profissional são:', o: ['Opcionais', 'Apenas formais', 'Dispensáveis', 'Pilares da prática, com sigilo e respeito às pessoas atendidas'], c: 3 },
      { q: 'Os projetos e materiais de orientação devem ser:', o: ['Planejados, adequados ao público e revisados periodicamente', 'Improvisados', 'Padrões fixos', 'Apenas orais'], c: 0 },
      { q: 'A avaliação de casos e o planejamento profissional permitem:', o: ['Estagnar', 'Aprimorar continuamente a prática e manter a qualidade do serviço', 'Evitar mudanças', 'Substituir a formação'], c: 1 },
    ], text: [
      { q: 'Apresente um plano de organização de serviços de consultoria teológica.' },
      { q: 'Descreva as diferenças entre atendimento individual e institucional na consultoria.' },
      { q: 'Discuta a importância da ética e da confidencialidade na prática profissional.' },
      { q: 'Elabore um material ou projeto de orientação para um público específico.' },
      { q: 'Reflicta sobre a avaliação periódica de casos e o planejamento do desenvolvimento profissional.' },
    ] },
  ],
  'preparatorio-noivos-namorados': [
    { choice: [
      { q: 'Construir uma vida a dois, de forma saudável, começa com:', o: ['A pressa em casar', 'A expectativa de mudar o outro', 'Duas pessoas que se conhecem, respeitam e dialogam sobre seus projetos', 'Apenas a paixão inicial'], c: 2 },
      { q: 'O autoconhecimento antes do compromisso é importante porque:', o: ['Dispensa o conhecimento do outro', 'Garante um casamento sem conflitos', 'É exigência legal', 'Ajuda a reconhecer desejos, limites e padrões, evitando escolhas por carência'], c: 3 },
      { q: 'Expectativas, sonhos e projetos individuais devem ser:', o: ['Conversados com honestidade antes de decisões importantes', 'Guardados em segredo', 'Abandonados após o casamento', 'Impostos ao parceiro'], c: 0 },
      { q: 'As experiências anteriores de cada um influenciam o relacionamento atual:', o: ['E devem ser sempre esquecidas', 'E merecem ser conversadas com respeito e sem julgamentos', 'Mas não interferem nada', 'Apenas negativamente'], c: 1 },
      { q: 'Escolher construir um futuro em conjunto exige:', o: ['Perfeição de ambos', 'Abandono de amizades', 'Maturidade, diálogo e disposição de construir juntos', 'Certezas absolutas'], c: 2 },
    ], text: [
      { q: 'Escreva sobre o significado de construir uma vida a dois e o que isso exige de cada pessoa.' },
      { q: 'Reflicta sobre como o autoconhecimento prepara para um compromisso saudável.' },
      { q: 'Converse (ou escreva) sobre expectativas e projetos individuais e como harmonizá-los em casal.' },
      { q: 'Analise como experiências anteriores podem influenciar positivamente a relação atual.' },
      { q: 'Descreva os fatores que você considera essenciais para escolher construir um futuro com alguém.' },
    ] },
    { choice: [
      { q: 'Conhecer a personalidade, os valores e os princípios do outro é importante porque:', o: ['Elimina todos os conflitos', 'É apenas formalidade', 'Substitui o diálogo', 'Ajuda a construir convivência com respeito e decisões mais conscientes'], c: 3 },
      { q: 'Diferenças de crenças religiosas entre o casal devem ser:', o: ['Conversadas com respeito, buscando acordos que valorizem a liberdade de cada um', 'Ignoradas', 'Resolvidas pela conversão de um', 'Motivo automático de separação'], c: 0 },
      { q: 'A cultura familiar e as tradições de cada um:', o: ['Não importam', 'Devem ser conhecidas e negociadas, pois influenciam hábitos e expectativas', 'Devem ser abandonadas', 'São sempre iguais'], c: 1 },
      { q: 'A comunicação sobre assuntos difíceis (dívidas, filhos, expectativas) deve acontecer:', o: ['Depois da cerimônia', 'Nunca', 'Antes do casamento, com transparência e calma', 'Apenas em crises'], c: 2 },
      { q: 'As expectativas sobre fidelidade e responsabilidades devem ser:', o: ['Supostas naturalmente', 'Definidas por uma pessoa apenas', 'Ignoradas', 'Claramente combinadas entre o casal'], c: 3 },
    ], text: [
      { q: 'Respondam (ou escreva) a um roteiro de conversa sobre valores, crenças e expectativas de fidelidade.' },
      { q: 'Analise como diferenças religiosas e culturais podem ser trabalhadas no casamento.' },
      { q: 'Discuta a importância da transparência sobre assuntos difíceis antes do compromisso.' },
      { q: 'Descreva acordos possíveis sobre responsabilidades e fidelidade na vida a dois.' },
      { q: 'Reflicta sobre como a cultura familiar de origem influencia a família que o casal constrói.' },
    ] },
    { choice: [
      { q: 'Conversar sobre sexualidade e expectativas antes do casamento é importante porque:', o: ['Constrói intimidade com honestidade e previne frustrações', 'É um assunto que não deve ser tocado', 'Dispensa cuidados de saúde', 'Resolve tudo automaticamente'], c: 0 },
      { q: 'Diferenças de libido e limites devem ser tratadas com:', o: ['Cobranças', 'Respeito, diálogo e consentimento livre de ambos', 'Silêncio', 'Imposições'], c: 1 },
      { q: 'A saúde sexual do casal envolve:', o: ['Apenas contracepção', 'Somente após o casamento', 'Prevenção, exames, cuidados médicos e conversa aberta', 'Nada além da confiança'], c: 2 },
      { q: 'Doenças crônicas e condições de saúde devem ser:', o: ['Escondidas', 'Ignoradas', 'Deixadas para depois', 'Transparência entre o casal, com planejamento de cuidados conjunto'], c: 3 },
      { q: 'Privacidade e confiança na vida sexual do casal significam:', o: ['Respeito aos limites de cada um e comunicação honesta', 'Controle total', 'Segredos permanecentes', 'Indiferença'], c: 0 },
    ], text: [
      { q: 'Conversem (ou escreva) sobre sexualidade, desejos e expectativas com transparência e respeito.' },
      { q: 'Discuta como lidar com diferenças de libido priorizando consentimento e conforto.' },
      { q: 'Elaborem um plano de cuidados de saúde sexual para o casal.' },
      { q: 'Analise a importância da transparência sobre condições de saúde na vida conjugal.' },
      { q: 'Reflicta sobre como construir confiança e respeito à privacidade na intimidade.' },
    ] },
    { choice: [
      { q: 'A educação financeira do casal inclui:', o: ['Esconder gastos', 'Planejar orçamento, alinhar hábitos e conversar sobre dinheiro sem tabus', 'Deixar tudo para um lado', 'Evitar o assunto'], c: 1 },
      { q: 'Dívidas e patrimônio devem ser:', o: ['Ocultos', 'Ignorados', 'Transparência entre o casal, com planejamento conjunto', 'Resolvidos apenas por um'], c: 2 },
      { q: 'A independência financeira de cada um é importante porque:', o: ['Indica desconfiança', 'Deve ser eliminada', 'É impossível no casamento', 'Preserva autonomia e contribui para relações mais equilibradas'], c: 3 },
      { q: 'A divisão de tarefas domésticas deve considerar:', o: ['Disponibilidade, preferências e equilíbrio entre os dois', 'Tradições fixas', 'Apenas a renda', 'Nada em especial'], c: 0 },
      { q: 'Estabelecer limites saudáveis com as famílias de origem significa:', o: ['Romper com a família', 'Respeitar os laços preservando a autonomia do novo casal', 'Aceitar interferências', 'Ignorar os pais'], c: 1 },
    ], text: [
      { q: 'Montem juntos (ou descreva) um orçamento familiar simples e um plano de organização financeira.' },
      { q: 'Conversem sobre dívidas, patrimônio e planejamento financeiro com transparência.' },
      { q: 'Discuta a importância da independência financeira e da divisão equilibrada de tarefas.' },
      { q: 'Analise como estabelecer limites saudáveis com as famílias de origem.' },
      { q: 'Descreva acordos financeiros e de responsabilidades que você considera saudáveis para um casal.' },
    ] },
    { choice: [
      { q: 'O casamento como compromisso cotidiano significa:', o: ['Um evento único', 'A ausência de conflitos', 'Uma escolha renovada todos os dias, com cuidado e respeito', 'Um contrato apenas'], c: 2 },
      { q: 'O planejamento familiar sobre filhos deve envolver:', o: ['A decisão de um apenas', 'Nenhuma conversa', 'Pressão familiar', 'Conversas sobre desejos, prazos e responsabilidades de ambos'], c: 3 },
      { q: 'A administração de conflitos e decisões em casal exige:', o: ['Diálogo, escuta e busca de acordos que respeitem os dois', 'Vencedores e perdedores', 'Silêncio prolongado', 'Apenas submissão'], c: 0 },
      { q: 'Objetivos de vida, carreira e moradia devem ser:', o: ['Decididos por um', 'Conversados e alinhados, respeitando os sonhos individuais e compartilhados', 'Abandonados', 'Ignorados'], c: 1 },
      { q: 'Um projeto de vida conjugal fortalece o casamento porque:', o: ['Elimina a liberdade', 'É apenas um papel', 'Oferece direção comum e motiva a construção conjunta', 'Substitui a comunicação'], c: 2 },
    ], text: [
      { q: 'Elaborem um plano de vida conjugal para os primeiros anos de casamento.' },
      { q: 'Conversem sobre filhos e planejamento familiar, registrando acordos e expectativas.' },
      { q: 'Descreva estratégias de administração de conflitos e tomada de decisões em casal.' },
      { q: 'Analise como alinhar objetivos de carreira, moradia e vida familiar.' },
      { q: 'Escreva o projeto de vida conjugal que vocês desejam construir juntos.' },
    ] },
  ],
  'criacao-educacao-filhos': [
    { choice: [
      { q: 'O desenvolvimento infantil acontece em etapas que:', o: ['São idênticas para todas as crianças', 'Dependem apenas da genética', 'Não precisam de atenção', 'Têm características próprias e exigem cuidados adequados a cada fase'], c: 3 },
      { q: 'As necessidades emocionais e afetivas das crianças incluem:', o: ['Segurança, acolhimento, vínculos estáveis e reconhecimento', 'Apenas brinquedos', 'Somente alimentação', 'Nenhuma em especial'], c: 0 },
      { q: 'A formação da identidade e da personalidade acontece:', o: ['Apenas na adolescência', 'Principalmente nos primeiros vínculos e experiências da infância', 'Somente na escola', 'Na vida adulta'], c: 1 },
      { q: 'Os primeiros vínculos da criança são importantes porque:', o: ['São passageiros', 'Influenciam apenas a infância', 'Constróem a base de segurança emocional para a vida inteira', 'Podem ser substituídos facilmente'], c: 2 },
      { q: 'O papel da família no desenvolvimento infantil inclui:', o: ['Apenas controlar', 'Somente supervisionar', 'Delegar tudo à escola', 'Acolher, educar, proteger e oferecer experiências de crescimento'], c: 3 },
    ], text: [
      { q: 'Observe uma criança da sua família ou comunidade e descreva como suas necessidades emocionais aparecem no dia a dia.' },
      { q: 'Explique como os primeiros vínculos influenciam o desenvolvimento da criança.' },
      { q: 'Analise as etapas do desenvolvimento infantil e os cuidados próprios de cada fase.' },
      { q: 'Discuta o papel da família na formação da identidade e da personalidade.' },
      { q: 'Descreva atitudes que a família pode adotar para apoiar o desenvolvimento saudável.' },
    ] },
    { choice: [
      { q: 'A educação familiar e a responsabilidade dos pais incluem:', o: ['Educar com amor, estabelecer limites e ser exemplo de conduta', 'Apenas punir', 'Somente mimar', 'Delegar tudo à escola'], c: 0 },
      { q: 'Os limites na infância são importantes porque:', o: ['São apenas restrições', 'Oferecem segurança e ajudam a criança a se organizar emocionalmente', 'Devem ser evitados', 'Enfraquecem a criança'], c: 1 },
      { q: 'A disciplina positiva baseia-se em:', o: ['Castigos físicos', 'Ameaças', 'Respeito, diálogo, consequências coerentes e ensino, sem violência', 'Permissividade total'], c: 2 },
      { q: 'Regras e consequências devem ser:', o: ['Mudadas constantemente', 'Apenas punições', 'Inexistentes', 'Claras, coerentes, combinadas e aplicadas com firmeza e carinho'], c: 3 },
      { q: 'Educar sem violência significa:', o: ['Usar diálogo, limites e exemplos, rejeitando qualquer forma de agressão', 'Não estabelecer regras', 'Ceder sempre', 'Ignorar comportamentos'], c: 0 },
    ], text: [
      { q: 'Crie um combinado familiar com regras, consequências e incentivos seguindo a disciplina positiva.' },
      { q: 'Explique a importância dos limites na infância e como estabelecê-los com respeito.' },
      { q: 'Descreva como educar sem violência em situações cotidianas difíceis.' },
      { q: 'Analise a diferença entre disciplina positiva e punição.' },
      { q: 'Discuta o papel dos pais como exemplos na educação dos filhos.' },
    ] },
    { choice: [
      { q: 'As emoções infantis devem ser:', o: ['Ignoradas', 'Reconhecidas, nomeadas e acolhidas pelos adultos', 'Punidas', 'Suprimidas'], c: 1 },
      { q: 'Lidar com frustrações é uma habilidade que:', o: ['Nasce pronta', 'Depende apenas do temperamento', 'Se desenvolve com apoio, ensino e experiências adequadas', 'Não pode ser aprendida'], c: 2 },
      { q: 'Birras e comportamentos desafiadores são:', o: ['Motivos de punição severa', 'Sinais de má educação sempre', 'Sempre intencionais', 'Oportunidades de ensino, que pedem postura firme e acolhedora'], c: 3 },
      { q: 'A autoestima e a segurança da criança crescem quando:', o: ['Ela é acolhida, incentivada e respeitada em suas conquistas', 'É criticada com frequência', 'É comparada a outras', 'Recebe apenas presentes'], c: 0 },
      { q: 'Desenvolver empatia e responsabilidade nas crianças exige:', o: ['Apenas regras', 'Exemplos, conversas e experiências que ensinem a colocar-se no lugar do outro', 'Somente punições', 'Nada em especial'], c: 1 },
    ], text: [
      { q: 'Descreva uma situação de birra ou frustração e como responder de forma a ensinar emoções e empatia.' },
      { q: 'Explique como acolher as emoções infantis sem minimizá-las nem puni-las.' },
      { q: 'Analise como a autoestima da criança é construída no dia a dia.' },
      { q: 'Discuta estratégias para desenvolver empatia e responsabilidade nas crianças.' },
      { q: 'Proponha maneiras de ensinar crianças a lidar com frustrações de forma saudável.' },
    ] },
    { choice: [
      { q: 'Os pais influenciam a formação de valores dos filhos principalmente:', o: ['Apenas por punições', 'Somente pela escola', 'Pelo exemplo cotidiano e pelas conversas familiares', 'Pelo dinheiro gasto'], c: 2 },
      { q: 'Valores, ética e responsabilidade social são ensinados por meio de:', o: ['Apenas livros', 'Somente multas', 'Discursos apenas', 'Exemplo, diálogo, participação comunitária e prática diária'], c: 3 },
      { q: 'As amizades e os ambientes sociais das crianças devem ser:', o: ['Conhecidos e acompanhados com equilíbrio, sem isolamento', 'Proibidos totalmente', 'Ignorados', 'Escolhidos apenas pelos pais'], c: 0 },
      { q: 'O uso de tecnologia e internet pelas crianças exige:', o: ['Liberdade total', 'Regras de segurança, acompanhamento dos pais e educação digital', 'Proibição absoluta', 'Nenhum cuidado'], c: 1 },
      { q: 'A proteção infantil e a prevenção de riscos incluem:', o: ['Apenas medo', 'Somente punição', 'Educação sobre limites do corpo, comunicação com adultos de confiança e vigilância atenta', 'Silêncio sobre o tema'], c: 2 },
    ], text: [
      { q: 'Elaborem um plano familiar de uso de tecnologia e convivência social.' },
      { q: 'Discuta como os pais podem transmitir valores e ética no cotidiano.' },
      { q: 'Analise os riscos da internet para crianças e as medidas de proteção.' },
      { q: 'Descreva como falar com crianças sobre proteção do corpo e prevenção de abusos.' },
      { q: 'Explique o papel das amizades e dos ambientes sociais na formação infantil.' },
    ] },
    { choice: [
      { q: 'A educação para a autonomia e a independência deve:', o: ['Deixá-la sozinha desde cedo', 'Evitar qualquer risco', 'Fazer tudo por ela', 'Ajudar a criança a desenvolver habilidades progressivamente, com segurança'], c: 3 },
      { q: 'Habilidades para a vida incluem:', o: ['Comunicação, resolução de problemas, autoestima e responsabilidade', 'Apenas notas escolares', 'Somente obediência', 'Nada prático'], c: 0 },
      { q: 'A preparação para a adolescência exige dos pais:', o: ['Controle rígido', 'Diálogo aberto, acompanhamento e respeito à crescente autonomia', 'Indiferença', 'Proibições totais'], c: 1 },
      { q: 'Vínculos familiares duradouros são construídos com:', o: ['Apenas regras', 'Somente presentes', 'Presença, respeito, memórias afetivas e comunicação ao longo da vida', 'Distanciamento'], c: 2 },
      { q: 'O legado familiar que se deixa às próximas gerações inclui:', o: ['Apenas bens materiais', 'Somente nomes', 'Nada em especial', 'Valores, histórias, vínculos e exemplos de vida'], c: 3 },
    ], text: [
      { q: 'Escrevam uma carta à família sobre autonomia, habilidades para a vida e o legado desejado.' },
      { q: 'Analise como preparar crianças para a adolescência com diálogo e respeito.' },
      { q: 'Descreva habilidades para a vida que considera essenciais ensinar aos filhos.' },
      { q: 'Discuta a importância dos vínculos familiares duradouros.' },
      { q: 'Reflicta sobre o legado familiar que deseja construir para as próximas gerações.' },
    ] },
  ],
  'relacionamento-casais': [
    { choice: [
      { q: 'A identidade conjugal constrói-se quando:', o: ['Duas pessoas mantêm sua individualidade e criam uma parceria compartilhada', 'Um dos dois se anula', 'Os dois se tornam idênticos', 'Evita-se qualquer conflito'], c: 0 },
      { q: 'As diferenças individuais na convivência devem ser:', o: ['Eliminadas', 'Reconhecidas e respeitadas, enriquecendo a relação', 'Ignoradas', 'Motivos de conflito permanente'], c: 1 },
      { q: 'Expectativas e realidade da vida a dois:', o: ['São sempre idênticas', 'Não importam', 'Precisam ser conversadas, pois a idealização gera frustrações', 'Resolvem-se sozinhas'], c: 2 },
      { q: 'As necessidades afetivas e emocionais de cada um devem ser:', o: ['Suprimidas', 'Adivinhadas', 'Ignoradas', 'Expressas e acolhidas, com escuta e cuidado mútuo'], c: 3 },
      { q: 'O compromisso como escolha cotidiana significa:', o: ['Renovar diariamente a decisão de construir juntos, com cuidado', 'Uma assinatura apenas', 'A ausência de dúvidas', 'Prisão emocional'], c: 0 },
    ], text: [
      { q: 'Cada um escreva o que entende por identidade conjugal e comparem as respostas com curiosidade.' },
      { q: 'Analise como diferenças individuais podem enriquecer a convivência a dois.' },
      { q: 'Conversem sobre expectativas e realidade da vida conjunal, sem julgamentos.' },
      { q: 'Descreva como expressar e acolher necessidades afetivas no dia a dia.' },
      { q: 'Reflicta sobre o compromisso como escolha cotidiana e sua importância.' },
    ] },
    { choice: [
      { q: 'A comunicação saudável no casal caracteriza-se por:', o: ['Gritos', 'Escuta ativa, respeito, clareza e expressão de sentimentos sem ataques', 'Silêncio', 'Apenas acusações'], c: 1 },
      { q: 'A escuta ativa e a compreensão mútua incluem:', o: ['Interromper sempre', 'Preparar respostas enquanto o outro fala', 'Ouvir com atenção, refletir o que foi dito e validar sentimentos', 'Ignorar'], c: 2 },
      { q: 'O diálogo em situações de conflito deve focar em:', o: ['Vencer a discussão', 'Acusar o outro', 'Evitar o assunto', 'O problema e as necessidades de ambos, não em culpar'], c: 3 },
      { q: 'A expressão de sentimentos e necessidades é mais eficaz quando usa:', o: ['Frases na primeira pessoa ("eu me sinto...")', 'Ameaças', 'Silêncio punitivo', 'Generalizações ("você sempre...")'], c: 0 },
      { q: 'Reconstruir a proximidade emocional exige:', o: ['Pressa', 'Tempo, conversas honestas, gestos de cuidado e paciência', 'Nada, resolve-se sozinha', 'Apenas presentes'], c: 1 },
    ], text: [
      { q: 'Pratiquem uma conversa com escuta ativa e registrem o que mudou na qualidade do diálogo.' },
      { q: 'Descreva como expressar sentimentos e necessidades sem atacar o parceiro.' },
      { q: 'Analise estratégias de diálogo em situações de conflito.' },
      { q: 'Discuta como reconstruir a proximidade emocional após períodos de distanciamento.' },
      { q: 'Explique a importância da comunicação para a saúde do relacionamento.' },
    ] },
    { choice: [
      { q: 'As principais causas de conflitos conjugais incluem:', o: ['Apenas traições', 'Somente ciúme', 'Diferenças de comunicação, finanças, tarefas e expectativas', 'Nada relevante'], c: 2 },
      { q: 'Ciúme e insegurança devem ser tratados com:', o: ['Controle do parceiro', 'Silêncio', 'Ameaças', 'Diálogo honesto, trabalho interno e, quando necessário, ajuda profissional'], c: 3 },
      { q: 'Mágoas e ressentimentos acumulados:', o: ['Prejudicam a relação e precisam ser trabalhados com conversas e reparação', 'São normais e inofensivos', 'Devem ser ignorados', 'Resolvem-se com o tempo sempre'], c: 0 },
      { q: 'A reconstrução da confiança após uma infidelidade exige:', o: ['Esquecimento rápido', 'Transparência, responsabilidade, tempo e trabalho conjunto', 'Apenas pedir desculpas', 'Nada especial'], c: 1 },
      { q: 'Enfrentar crises sem perder a parceria é possível quando:', o: ['Cada um cuida de si', 'Evita-se o problema', 'O casal trabalha juntos, com diálogo e apoio quando necessário', 'Um dos dois decide tudo'], c: 2 },
    ], text: [
      { q: 'Escolham um conflito já resolvido e analisem causas, sentimentos e combinados para o futuro.' },
      { q: 'Discuta como lidar com ciúmes e inseguranças de forma saudável.' },
      { q: 'Analise o processo de reconstrução da confiança após uma quebra de confiança.' },
      { q: 'Descreva estratégias para enfrentar crises conjugais sem perder a parceria.' },
      { q: 'Explique como mágoas acumuladas afetam a relação e como trabalhá-las.' },
    ] },
    { choice: [
      { q: 'A intimidade e a afetividade no casal se nutrem de:', o: ['Apenas momentos especiais', 'Somente sexo', 'Rotina sem conversa', 'Cuidado cotidiano, comunicação, tempo de qualidade e carinho'], c: 3 },
      { q: 'A satisfação sexual conjugal está relacionada a:', o: ['Comunicação aberta, respeito, consentimento e intimidade emocional', 'Roteiros fixos', 'Silêncio', 'Apenas desempenho'], c: 0 },
      { q: 'As finanças e as decisões compartilhadas devem ser:', o: ['Decididas por um', 'Planejadas juntas, com transparência e respeito às opiniões', 'Ignoradas', 'Motivo de brigas constantes'], c: 1 },
      { q: 'A relação entre família, filhos e responsabilidades exige:', o: ['Abandono do casal', 'Conflitos permanentes', 'Divisão de papéis, diálogo e preservação do casal como casal', 'Nada em especial'], c: 2 },
      { q: 'A individualidade e o espaço pessoal no casamento são:', o: ['Ameaças ao casal', 'Dispensáveis', 'Sinais de desamor', 'Saudáveis e devem ser preservados, fortalecendo a relação'], c: 3 },
    ], text: [
      { q: 'Conversem sobre intimidade, finanças, filhos e espaço pessoal, registrando acordos práticos.' },
      { q: 'Analise como a comunicação sobre sexualidade contribui para a satisfação conjugal.' },
      { q: 'Descreva como equilibrar responsabilidades familiares e o cuidado com o casal.' },
      { q: 'Discuta a importância de preservar a individualidade dentro do casamento.' },
      { q: 'Elaborem acordos práticos sobre decisões financeiras e divisão de responsabilidades.' },
    ] },
    { choice: [
      { q: 'Amor, compromisso e maturidade, em relações duradouras, manifestam-se por:', o: ['Cuidado constante, respeito e escolhas renovadas diariamente', 'Apenas paixão', 'Ausência de conflitos', 'Promessas verbais'], c: 0 },
      { q: 'Manter a admiração pelo parceiro inclui:', o: ['Críticas frequentes', 'Reconhecer qualidades, demonstrar apreço e cultivar a curiosidade pelo outro', 'Indiferença', 'Comparações'], c: 1 },
      { q: 'A renovação da conexão e da cumplicidade exige:', o: ['Nada, acontece sozinha', 'Apenas viagens', 'Tempo de qualidade, novidades compartilhadas e gestos de cuidado', 'Rotina rígida'], c: 2 },
      { q: 'Projetos, sonhos e objetivos em comum fortalecem o casamento porque:', o: ['Limitam a liberdade', 'São apenas sonhos', 'Substituem a comunicação', 'Oferecem direção compartilhada e sentido à construção conjunta'], c: 3 },
      { q: 'Uma história de parceria e continuidade constrói-se com:', o: ['Memórias afetivas, superações compartilhadas e celebrações', 'Apenas bens materiais', 'Silêncios', 'Isolamento'], c: 0 },
    ], text: [
      { q: 'Elaborem juntos um projeto de vida para os próximos cinco anos.' },
      { q: 'Descreva pequenos gestos que renovam a cumplicidade no dia a dia.' },
      { q: 'Analise como manter a admiração e a curiosidade pelo parceiro ao longo dos anos.' },
      { q: 'Discuta a importância de sonhos e projetos compartilhados para o casamento.' },
      { q: 'Escreva a história de parceria que vocês desejam construir.' },
    ] },
  ],
  'sexualidade-conjugal': [
    { choice: [
      { q: 'A sexualidade humana e conjugal abrange:', o: ['Apenas o ato sexual', 'Dimensões físicas, emocionais, afetivas e relacionais', 'Somente a reprodução', 'Nada além do desejo'], c: 1 },
      { q: 'Corpo, identidade e autoestima relacionam-se com a sexualidade porque:', o: ['Não têm relação', 'Apenas no começo do casamento', 'A forma como cada um se vê influencia a intimidade e o prazer', 'Somente na adolescência'], c: 2 },
      { q: 'Desejo, atração e conexão afetiva:', o: ['São permanentes e iguais', 'Dependem apenas da aparência', 'Não mudam com o tempo', 'Se nutrem de vínculo, comunicação e cuidado mútuo'], c: 3 },
      { q: 'Mitos, tabus e crenças sobre sexualidade devem ser:', o: ['Questionados com informação e diálogo, sem preconceitos', 'Mantidos sempre', 'Ignorados', 'Impostos ao parceiro'], c: 0 },
      { q: 'A sexualidade nas fases da vida conjugal:', o: ['Permanece idêntica', 'Muda com o tempo e pode ser reinventada com comunicação e cuidado', 'Acaba após os filhos', 'Não depende do casal'], c: 1 },
    ], text: [
      { q: 'Escreva quais ideias sobre sexualidade você aprendeu na família ou cultura e quais ajudam ou atrapalham hoje.' },
      { q: 'Analise como autoestima e imagem corporal influenciam a intimidade conjugal.' },
      { q: 'Discuta como desejo e conexão afetiva se transformam ao longo do casamento.' },
      { q: 'Desconstrua dois mitos ou tabus sobre sexualidade com informação e diálogo.' },
      { q: 'Reflicta sobre como cuidar da sexualidade em diferentes fases da vida a dois.' },
    ] },
    { choice: [
      { q: 'Diferenças de desejo entre os parceiros são:', o: ['Sinais de problema grave sempre', 'Motivo de culpa', 'Naturais e podem ser trabalhadas com diálogo e respeito', 'Irresolvíveis'], c: 2 },
      { q: 'Preferências, fantasias e curiosidades devem ser conversadas com:', o: ['Pressão', 'Segredos', 'Cobranças', 'Respeito, sinceridade e atenção aos limites de cada um'], c: 3 },
      { q: 'Diferenças saudáveis e negociáveis na vida sexual incluem:', o: ['Ritmos, frequências e preferências que podem ser ajustados com diálogo', 'Apenas discordâncias graves', 'Nada, tudo deve ser igual', 'Somente divergências pequenas'], c: 0 },
      { q: 'O consentimento na intimidade conjugal deve ser:', o: ['Pressuposto sempre', 'Livre, entusiástico e revogável, mesmo dentro do casamento', 'Dado uma única vez', 'Dispensável entre casados'], c: 1 },
      { q: 'Lidar com divergências sem coerção significa:', o: ['Insistir até ceder', 'Culpar o parceiro', 'Respeitar o não e buscar alternativas que confortem os dois', 'Evitar o assunto'], c: 2 },
    ], text: [
      { q: 'Conversem sobre desejos, preferências e limites, registrando combinados que priorizem consentimento e conforto.' },
      { q: 'Analise como lidar com diferenças de desejo sem cobranças ou imposições.' },
      { q: 'Discuta a importância do consentimento dentro do casamento.' },
      { q: 'Descreva formas de negociar diferenças sexuais com respeito e criatividade.' },
      { q: 'Explique por que a comunicação aberta é essencial para a compatibilidade sexual.' },
    ] },
    { choice: [
      { q: 'O comportamento sexual compulsivo caracteriza-se por:', o: ['Alto desejo apenas', 'Uma escolha livre', 'Normalidade absoluta', 'Perda de controle que gera sofrimento ou prejuízo, exigindo busca de ajuda'], c: 3 },
      { q: 'A pornografia, quando vira problema, costuma afetar:', o: ['Expectativas, intimidade e confiança no casal', 'Apenas o humor', 'Nada', 'Somente a saúde física'], c: 0 },
      { q: 'A infidelidade virtual:', o: ['Não conta como traição', 'Pode ferir a confiança tanto quanto a presencial, e merece conversa e reparação', 'É sempre aceitável', 'Não machuca ninguém'], c: 1 },
      { q: 'As dependências comportamentais e a impulsividade:', o: ['São falhas morais', 'Não têm solução', 'Têm causas emocionais e comportamentais, e podem ser tratadas com ajuda', 'São escolhas livres'], c: 2 },
      { q: 'Sinais de alerta que indicam busca de ajuda incluem:', o: ['Conversas abertas', 'Respeito a limites', 'Rotina tranquila', 'Segredos compulsivos, sofrimento e prejuízo na relação ou na vida'], c: 3 },
    ], text: [
      { q: 'Estudem juntos os sinais de alerta de comportamentos compulsivos e de quebra de confiança.' },
      { q: 'Analise os impactos do uso de pornografia na intimidade do casal.' },
      { q: 'Discuta a infidelidade virtual e seus efeitos na confiança conjugal.' },
      { q: 'Descreva como buscar ajuda especializada diante de comportamentos compulsivos.' },
      { q: 'Explique a diferença entre hábito e compulsão na vida sexual.' },
    ] },
    { choice: [
      { q: 'A redução do desejo sexual pode ter causas como:', o: ['Estresse, saúde, rotina, questões emocionais e relacionais', 'Apenas desamor', 'Somente fatores físicos', 'Sempre uma traição'], c: 0 },
      { q: 'A ansiedade de desempenho sexual:', o: ['É sinal de fracasso', 'É comum e pode ser trabalhada com diálogo, cuidado e, se preciso, ajuda profissional', 'Não tem solução', 'Afeta apenas homens'], c: 1 },
      { q: 'Diferenças de libido geram frustração quando:', o: ['São normalizadas e discutidas', 'Há diálogo', 'Não são conversadas e viram cobranças e ressentimentos', 'O casal busca equilíbrios'], c: 2 },
      { q: 'Bloqueios e experiências sexuais negativas do passado:', o: ['Devem ser esquecidos à força', 'Não influenciam nada', 'São culpa do parceiro', 'Podem afetar o presente e merecem acolhimento e, quando necessário, acompanhamento'], c: 3 },
      { q: 'Procurar acompanhamento especializado é indicado quando:', o: ['As dificuldades persistem, causam sofrimento ou ultrapassam o que o casal consegue resolver', 'Nunca', 'Apenas em casos graves', 'Somente por insistência alheia'], c: 0 },
    ], text: [
      { q: 'Conversem sobre dificuldades sexuais sem julgamento, identificando causas possíveis.' },
      { q: 'Analise como a ansiedade de desempenho afeta a vida sexual e como enfrentá-la.' },
      { q: 'Discuta os efeitos de diferenças de libido no relacionamento e formas de equilibrar.' },
      { q: 'Descreva como experiências negativas do passado podem bloquear a intimidade atual.' },
      { q: 'Explique quando e como buscar acompanhamento médico ou psicológico especializado.' },
    ] },
    { choice: [
      { q: 'Confiança, segurança e reciprocidade na vida sexual constroem-se com:', o: ['Controle', 'Respeito, comunicação e cuidado mútuo constante', 'Silêncio', 'Apenas paixão'], c: 1 },
      { q: 'A comunicação aberta sobre desejos e limites:', o: ['Enfraquece o desejo', 'É desnecessária', 'Fortalece a intimidade e previne desconfortos e mágoas', 'Deve ser evitada'], c: 2 },
      { q: 'A saúde sexual e a responsabilidade compartilhada incluem:', o: ['Apenas o cuidado de um', 'Somente contracepção', 'Nada além da confiança', 'Prevenção, exames, cuidados médicos e decisões conjuntas'], c: 3 },
      { q: 'Reconstruir a intimidade após crises exige:', o: ['Tempo, diálogo, reparação e disposição de recomeçar juntos', 'Esquecer rapidamente', 'Nada em especial', 'Apenas presentes'], c: 0 },
      { q: 'A cumplicidade e a qualidade de vida do casal alimentam-se de:', o: ['Rotina rígida', 'Intimidade, amizade, risadas e projetos compartilhados', 'Distanciamento', 'Apenas sexo'], c: 1 },
    ], text: [
      { q: 'Elaborem um plano de cuidado com a intimidade de vocês, incluindo comunicação e saúde sexual.' },
      { q: 'Descreva como reconstruir a intimidade e a confiança após uma crise conjugal.' },
      { q: 'Analise a importância da reciprocidade e do cuidado mútuo na vida sexual.' },
      { q: 'Discuta como a saúde sexual contribui para a qualidade de vida do casal.' },
      { q: 'Escreva pequenos hábitos que fortalecem a cumplicidade no dia a dia.' },
    ] },
  ],
  'novos-relacionamentos': [
    { choice: [
      { q: 'Recomeçar a vida afetiva após uma separação ou perda exige, antes de tudo:', o: ['Pressa em encontrar alguém', 'Esquecer completamente o passado', 'Respeito ao próprio tempo emocional e acolhimento da própria história', 'Apenas novos encontros'], c: 2 },
      { q: 'A reconstrução da identidade após o divórcio envolve:', o: ['Apenas encontrar outro parceiro', 'Ignorar a dor', 'Culpar o ex-parceiro', 'Redescobrir desejos, projetos e a própria individualidade'], c: 3 },
      { q: 'O luto e a saudade após a perda do parceiro:', o: ['São processos singulares, que pedem paciência, apoio e respeito ao tempo', 'Devem durar um prazo fixo', 'Impedem novos amores para sempre', 'São sinais de fraqueza'], c: 0 },
      { q: 'O tempo emocional de cada pessoa é:', o: ['Igual para todos', 'Individual, e não deve ser comparado ou apressado por pressões externas', 'Definido pela idade', 'Irrelevante'], c: 1 },
      { q: 'Recomeçar sem apagar a própria história significa:', o: ['Negar o passado', 'Repetir os mesmos padrões', 'Honrar as experiências vividas, usando-as como aprendizado para novos capítulos', 'Viver de lembranças'], c: 2 },
    ], text: [
      { q: 'Escreva sobre o seu momento afetivo atual e o que significa recomeçar sem apagar o passado.' },
      { q: 'Analise como a reconstrução da identidade acontece após um divórcio.' },
      { q: 'Discuta o processo de luto e a possibilidade de amar novamente após a perda.' },
      { q: 'Reflicta sobre a importância de respeitar o próprio tempo emocional.' },
      { q: 'Descreva como as experiências anteriores podem enriquecer novas relações.' },
    ] },
    { choice: [
      { q: 'A autoconfiança que sustenta novos relacionamentos baseia-se em:', o: ['Apenas elogios alheios', 'Somente sucesso profissional', 'Validação constante', 'Autoconhecimento, aceitação e valorização que não dependem da aparência'], c: 3 },
      { q: 'A beleza e a atração são:', o: ['Subjetivas e vão muito além dos padrões estéticos impostos', 'Objetivas e fixas', 'O único critério de escolha', 'Determinadas pela mídia'], c: 0 },
      { q: 'Reconhecer as próprias qualidades, habilidades e características:', o: ['É arrogância', 'Fortalece a autoestima e ajuda a escolher relações mais saudáveis', 'É desnecessário', 'Atrapalha as relações'], c: 1 },
      { q: 'Inseguranças, rejeições e comparações devem ser:', o: ['Ignoradas', 'Alimentadas', 'Reconhecidas e trabalhadas, sem deixar que governem as escolhas', 'Motivo de isolamento'], c: 2 },
      { q: 'Não aceitar um relacionamento por medo da solidão é importante porque:', o: ['A solidão é sempre pior', 'É melhor qualquer relação', 'Sozinho ninguém vive bem', 'Relações escolhidas por carência tendem a ser infelizes e injustas'], c: 3 },
    ], text: [
      { q: 'Faça uma lista das suas qualidades que vão além da aparência e reflita sobre inseguranças e comparações.' },
      { q: 'Analise como a autoconfiança influencia as escolhas afetivas.' },
      { q: 'Discuta o conceito de beleza e subjetividade da atração.' },
      { q: 'Descreva estratégias para superar rejeições e comparações.' },
      { q: 'Reflicta sobre como estabelecer limites e não aceitar relações por medo da solidão.' },
    ] },
    { choice: [
      { q: 'A vulnerabilidade emocional em novos relacionamentos exige:', o: ['Consciência dos próprios momentos de fragilidade e proteção saudável', 'Fechamento total', 'Confiança cega', 'Nada em especial'], c: 0 },
      { q: 'A manipulação afetiva e a chantagem emocional reconhecem-se por:', o: ['Gestos de carinho', 'Culpabilização, ameaças e controle disfarçados de amor', 'Diálogo aberto', 'Respeito a limites'], c: 1 },
      { q: 'Golpes românticos e exploração financeira são evitados com:', o: ['Confiança total', 'Sigilo bancário apenas', 'Cautela com pedidos de dinheiro, desconfiança de pressas e verificação de fatos', 'Amor verdadeiro'], c: 2 },
      { q: 'Sinais de controle, abuso e dependência emocional incluem:', o: ['Ciúme leve ocasional', 'Conversas difíceis', 'Diferenças de opinião', 'Isolamento de amigos, monitoramento, humilhações e ameaças'], c: 3 },
      { q: 'Em situações de violência ou abuso, é importante:', o: ['Buscar ajuda (Disque 100, SAMU 192, delegacia) e acionar a rede de proteção', 'Silenciar', 'Resolver sozinho', 'Culpar-se'], c: 0 },
    ], text: [
      { q: 'Estude os sinais de manipulação, controle e golpes afetivos e descreva estratégias de proteção.' },
      { q: 'Analise como a vulnerabilidade emocional pode ser explorada e como se proteger.' },
      { q: 'Descreva condutas diante de sinais de abuso ou violência em um relacionamento.' },
      { q: 'Discuta os golpes românticos e as formas de proteção emocional e financeira.' },
      { q: 'Explique a importância de limites e da rede de apoio na proteção da própria integridade.' },
    ] },
    { choice: [
      { q: 'A comunicação e a apresentação pessoal em novos encontros devem ser:', o: ['Perfeitas e ensaiadas', 'Autênticas, respeitosas e atentas à linguagem corporal', 'Indiferentes', 'Manipuladoras'], c: 1 },
      { q: 'Técnicas de aproximação e construção de confiança incluem:', o: ['Pressa e insistência', 'Roteiros prontos', 'Curiosidade genuína, escuta, leveza e respeito aos tempos do outro', 'Promessas exageradas'], c: 2 },
      { q: 'A escuta ativa, a empatia e os interesses em comum:', o: ['São técnicas de manipulação', 'Não importam', 'Funcionam apenas no começo', 'Criam conexões reais e aproximam pessoas'], c: 3 },
      { q: 'A influência positiva e a reciprocidade em um vínculo novo significam:', o: ['Crescer juntos, com equilíbrio entre dar e receber', 'Controlar o outro', 'Apenas receber', 'Competição'], c: 0 },
      { q: 'Demonstrar interesse sem manipular ou pressionar exige:', o: ['Estratégias de conquista', 'Honestidade, respeito às respostas e autenticidade', 'Máscaras', 'Insistência'], c: 1 },
    ], text: [
      { q: 'Pratique uma aproximação autêntica no cotidiano e registre o que aprendeu sobre demonstrar interesse.' },
      { q: 'Analise como escuta ativa e empatia contribuem para criar vínculos reais.' },
      { q: 'Descreva formas de demonstrar interesse sem pressionar ou perder a autenticidade.' },
      { q: 'Discuta o papel da reciprocidade e da influência positiva em relações novas.' },
      { q: 'Explique como a comunicação e a apresentação pessoal influenciam os primeiros encontros.' },
    ] },
    { choice: [
      { q: 'A compatibilidade em valores e objetivos de vida é importante porque:', o: ['Elimina todos os conflitos', 'É apenas coincidência', 'Sustenta relações duradouras e decisões compartilhadas', 'Não importa'], c: 2 },
      { q: 'A diferença entre atração, interesse, paixão e compromisso é:', o: ['Nenhuma, são a mesma coisa', 'Apenas semântica', 'Irrelevante', 'Cada um tem intensidade e significado próprios, e evoluem com o tempo'], c: 3 },
      { q: 'Reconhecer relações saudáveis e evitar padrões prejudiciais exige:', o: ['Observar respeito, comunicação, reciprocidade e sinais de alerta', 'Apenas intuição', 'Somente conselhos', 'Nada em especial'], c: 0 },
      { q: 'Em novas famílias (filhos, ex-parceiros), é importante:', o: ['Competição', 'Respeito, diálogo, paciência e acordos claros sobre papéis', 'Silêncio', 'Pressa em substituir papéis'], c: 1 },
      { q: 'Respeito, autonomia e reciprocidade são a base de:', o: ['Conflitos', 'Dependência', 'Relacionamentos saudáveis e felizes', 'Controle'], c: 2 },
    ], text: [
      { q: 'Elabore um guia pessoal de escolhas afetivas: valores, sinais de relação saudável e limites.' },
      { q: 'Analise a diferença entre atração, paixão e compromisso em relações duradouras.' },
      { q: 'Descreva como reconhecer padrões prejudiciais e escolher relações saudáveis.' },
      { q: 'Discuta os desafios e as possibilidades das novas configurações familiares.' },
      { q: 'Explique como respeito, autonomia e reciprocidade sustentam um relacionamento maduro.' },
    ] },
  ],
};

const COURSE_ORDER: { course: string; courseLabel: string }[] = [
  { course: 'tcc', courseLabel: 'TC — Terapia Comportamental' },
  { course: 'psicanalise', courseLabel: 'Psicanálise' },
  { course: 'sexologia', courseLabel: 'Sexologia' },
  { course: 'aconselhamento-familiar', courseLabel: 'Formação Profissional em Aconselhamento' },
  { course: 'cuidados-idosos', courseLabel: 'Formação Profissional em Cuidados com Idosos' },
  { course: 'consultoria-teologica', courseLabel: 'Formação Profissional em Consultoria Teológica' },
  { course: 'preparatorio-noivos-namorados', courseLabel: 'Curso de Noivos e Namorados' },
  { course: 'criacao-educacao-filhos', courseLabel: 'Curso para Criação e Educação de Filhos' },
  { course: 'relacionamento-casais', courseLabel: 'Curso de Relacionamento para Casais' },
  { course: 'sexualidade-conjugal', courseLabel: 'Curso de Sexualidade Conjugal' },
  { course: 'novos-relacionamentos', courseLabel: 'Curso de Preparação para Novos Relacionamentos' },
];

function buildExamDescription(moduleNumber: number, subtitle: string, lessons: string[]): string {
  const lessonList = lessons.map((lesson) => `• ${lesson}`).join('\n');
  return [
    `Avaliação do Módulo ${moduleNumber} — ${subtitle}. Responda às 10 questões com atenção.`,
    `Conteúdos avaliados (apostila):\n${lessonList}`,
    'As 5 primeiras questões são de múltipla escolha (correção automática); as 5 últimas são discursivas.',
  ].join('\n\n');
}

export function courseExamBlueprints(): CourseExamBlueprint[] {
  const out: CourseExamBlueprint[] = [];
  const newExamBank: Record<string, ModuleExamBank[]> = Object.fromEntries(
    NEW_COURSES.filter((entry) => entry.exams.length).map((entry) => [entry.course, entry.exams]),
  );
  const allOrder = [
    ...COURSE_ORDER,
    ...NEW_COURSES.map((entry) => ({ course: entry.course, courseLabel: entry.courseLabel })),
  ];
  for (const { course, courseLabel } of allOrder) {
    const bank = EXAM_BANK[course] || newExamBank[course] || [];
    const meta = courseModuleMeta(course);
    bank.forEach((module, index) => {
      const moduleNumber = index + 1;
      const moduleMeta = meta[index];
      const quiz_questions: ExamQuestionBlueprint[] = [
        ...module.choice.map((item) => ({
          question: item.q,
          answer_type: 'choice' as const,
          options: [...item.o],
          correct_index: item.c,
        })),
        ...module.text.map((item) => ({
          question: item.q,
          answer_type: 'text' as const,
        })),
      ];
      out.push({
        course,
        courseLabel,
        module_number: moduleNumber,
        module_ref: `mod${moduleNumber}`,
        title: `Prova ${moduleNumber} — ${moduleMeta.subtitle}`,
        description: buildExamDescription(moduleNumber, moduleMeta.subtitle, moduleMeta.lessons),
        max_grade: EXAM_MAX_GRADE,
        quiz_questions,
      });
    });
  }
  return out;
}
