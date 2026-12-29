// Tarefas dos módulos — analise-comportamento-aplicada (19 novos cursos, lote 4).
// 5 trabalhos práticos por módulo (upload), um por aula, enunciados ≥500 caracteres.

import type { ModuleTaskBlueprint } from '../courseTasks.ts';

export const tasks: ModuleTaskBlueprint[] = [
  {
    subtitle: 'Fundamentos da análise do comportamento',
    lessons: [
      'Princípios do comportamento humano',
      'Comportamento respondente e operante',
      'Reforçamento e punição: mecanismos e cuidados',
      'Generalização e manutenção de mudanças',
      'Ética da análise do comportamento',
    ],
    tasks: [
      {
        title: 'Relacionar princípios do comportamento humano em análise fundamentada',
        brief: 'Monte uma análise fundamentada sobre os princípios que regem o comportamento humano na tradição da análise do comportamento: seleção pelas consequências, papel do ambiente e da história, e predição e controle como objetivos científicos. Diferencie explicações mentalistas de explicações em termos de variáveis observáveis e história de contingências. Analise dois comportamentos cotidianos (ex.: uso do celular, hábitos alimentares) descrevendo variáveis prováveis. Apoie-se em literatura clássica e contemporânea da análise do comportamento. Conclua com implicações práticas: como essa leitura muda o planejamento de intervenções e a comunicação com clientes.',
      },
      {
        title: 'Diferenciar comportamento respondente e operante em exemplos',
        brief: 'Produza um estudo diferenciando comportamento respondente e operante, com definições operacionais, exemplos claros de cada um e de situações em que ambos se combinam (ex.: ansiedade diante de estímulo e esquiva aprendida). Descreva os procedimentos de estudo de cada tipo (condicionamento clássico e operante) e como identificar qual repertório está em jogo em uma situação clínica ou educacional. Baseie-se em literatura de análise do comportamento e em pesquisas sobre condicionamento. Inclua análise de caso curta. Feche com erros comuns de classificação e suas consequências para a intervenção.',
      },
      {
        title: 'Analisar reforçamento e punição com cuidados éticos',
        brief: 'Construa uma análise dos mecanismos de reforçamento (positivo e negativo) e punição (positiva e negativa), com exemplos funcionais, efeitos colaterais documentados da punição (evitação, agressividade, supressão sem aprendizagem) e princípios de uso de consequências com respeito à dignidade. Analise um caso de comportamento desafiante em que se propõe punição e reescreva o plano priorizando reforçamento diferencial e mudanças ambientais. Justifique com base em literatura sobre análise experimental do comportamento e em códigos de ética (uso de procedimentos menos restritivos). Termine com critérios de decisão ética no manejo de consequências.',
      },
      {
        title: 'Planejar generalização e manutenção de mudanças',
        brief: 'Desenhe um plano de generalização e manutenção de mudanças comportamentais para um programa fictício (ex.: treino de habilidades sociais): planejamento de múltiplos estímulos, treino em ambientes diversos, reforçamento de respostas generalizadas, envolvimento de pessoas-chave do contexto e manutenção de longo prazo. Descreva por que a generalização não ocorre automaticamente e como planejá-la desde o início. Fundamente o trabalho em literatura sobre generalização de efeitos e em princípios de análise do comportamento. Inclua indicadores de generalização e manutenção. Encerre com ajustes quando a generalização falha.',
      },
      {
        title: 'Redigir princípios éticos da análise do comportamento',
        brief: 'Redija um documento de princípios éticos para profissionais que aplicam análise do comportamento, abordando: consentimento informado, direito à recusa, uso de procedimentos menos restritivos, proteção de crianças e pessoas vulneráveis, comunicação honesta de resultados, limites de competência e supervisão. Sustente em códigos de ética profissionais da área e em normas de proteção de direitos humanos. Analise casos-limite: pressão institucional por resultados, uso de consequências aversivas, consentimento de responsáveis versus assentimento da pessoa. Conclua o trabalho com protocolo de decisão ética para uso na rotina.',
      },
    ],
  },
  {
    subtitle: 'Análise funcional',
    lessons: [
      'Variáveis ambientais e comportamento',
      'Métodos de registro e observação',
      'Análise funcional e desenho experimental',
      'Hipóteses funcionais',
      'Planejamento de intervenções',
    ],
    tasks: [
      {
        title: 'Mapear variáveis ambientais em análise de caso',
        brief: 'Estruture o mapeamento de variáveis ambientais relacionadas a um comportamento-problema em caso fictício (ex.: recusa escolar, explosões em casa): antecedentes físicos e sociais, rotinas, contingências de pessoas do contexto, história de reforçamento provável e variáveis culturais. Descreva método de coleta (observação naturalística, entrevista funcional) e como evitar atribuições mentalistas. Fundamente em literatura de análise funcional e em estudos sobre efeitos de ambiente. Inclua diagrama de variáveis e prioridades de investigação. Feche o trabalho com implicações: o quanto da intervenção deve ser ambiental.',
      },
      {
        title: 'Construir métodos de registro e observação confiáveis',
        brief: 'Construa um sistema de registro e observação para um comportamento-alvo: definição operacional, método de registro (frequência, duração, latência ou amostragem), treino de observadores e verificação de fidedignidade entre avaliadores. Descreva erros comuns de registro (viés de expectativa, definições vagas) e como mitigá-los. Apoie-se em metodologia de medida comportamental e em literatura de análise do comportamento. Inclua planilhas prontas e roteiro de treino de observadores. Finalize com critérios de qualidade dos dados e o que fazer quando a fidedignidade é baixa.',
      },
      {
        title: 'Desenhar análise funcional com controle experimental cuidadoso',
        brief: 'Organize o desenho de uma análise funcional (metodologia de testes de contingências) para um comportamento-problema, contemplando condições (atenção, escape, sozinho, brincadeira), ordem e randomização, critérios de segurança e limitações éticas. Descreva como interpretar resultados funcionais e o que fazer quando as condições não se diferenciam. Diferencie análise funcional experimental de avaliação funcional descritiva. Baseie-se em literatura de análise funcional e em diretrizes de uso responsável com populações vulneráveis. Conclua com alternativas quando o desenho experimental não é viável no contexto.',
      },
      {
        title: 'Formular hipóteses funcionais verificáveis',
        brief: 'Formule três hipóteses funcionais verificáveis para um mesmo comportamento-problema (ex.: autolesão), descrevendo para cada uma: variáveis mantenedoras prováveis, previsões testáveis, dados que confirmariam ou refutariam e implicações de intervenção. Diferencie hipótese funcional de explicação causal e de rótulo diagnóstico. Justifique com base em metodologia de análise funcional e em princípios de pensamento científico. Descreva como apresentar hipóteses a equipes e famílias sem linguagem determinista. Feche com o processo de revisão de hipóteses diante de novos dados.',
      },
      {
        title: 'Planejar intervenção a partir de hipótese funcional',
        brief: 'Desenvolva um plano de intervenção derivado diretamente de hipótese funcional em caso fictício: para cada variável mantenedora identificada, descreva procedimento correspondente (ex.: ensino de repertório alternativo para função de escape), previsão de efeito, forma de monitoramento e critério de sucesso. Descreva como manter coerência entre análise e intervenção e o que fazer quando o plano não produz efeito (reavaliar hipótese). Fundamente o trabalho em literatura de intervenção baseada em função e em análise do comportamento aplicada. Inclua plano de comunicação com a família ou equipe. Termine com a importância da avaliação contínua da relação entre hipótese e resultado.',
      },
    ],
  },
  {
    subtitle: 'Avaliação e seleção de alvos',
    lessons: [
      'Definição operacional de comportamentos',
      'Medição, fidedignidade e consistência',
      'Seleção de alvos prioritários',
      'Linha de base e monitoramento de progresso',
      'Avaliação continuada',
    ],
    tasks: [
      {
        title: 'Definir comportamentos operacionalmente',
        brief: 'Produza definições operacionais de cinco comportamentos relevantes para um contexto escolhido (clínica, escola ou organização), descrevendo o que é observável e mensurável, exemplos e contraexemplos, e critérios de inclusão e exclusão. Analise problemas de definições vagas (ex.: agitado, desmotivado) e como refiná-las. Sustente em metodologia de definição operacional e em literatura de análise do comportamento. Inclua teste de aplicabilidade: duas pessoas aplicariam a definição do mesmo jeito? Encerre com diretrizes para escrever definições úteis para registro e para comunicação com equipes.',
      },
      {
        title: 'Garantir medição, fidedignidade e consistência',
        brief: 'Produza um plano de garantia de qualidade de medição comportamental: escolha de medida adequada ao comportamento (frequência, duração, intensidade, latência), protocolo de fidedignidade entre avaliadores, calibração periódica e procedimentos quando dados são inconsistentes. Descreva fontes comuns de erro e seus efeitos sobre decisões clínicas. Fundamente em literatura de psicometria comportamental e em metodologia de observação. Inclua exemplos de análise de fidedignidade (acordo percentual, coeficientes) e interpretação. Conclua o trabalho com o papel da consistência de medida na avaliação de progresso.',
      },
      {
        title: 'Selecionar alvos prioritários com critérios explícitos',
        brief: 'Elabore um processo de seleção de alvos prioritários para um caso ou programa com múltiplas demandas (ex.: criança com atrasos de desenvolvimento e comportamentos desafiantes): critérios de prioridade (segurança, impacto funcional, janelas de desenvolvimento, valores da família), ponderação entre alvos e documentação das decisões. Descreva como negociar prioridades com a família ou equipe quando há divergências. Apoie-se em literatura de planejamento de intervenção e em princípios éticos de beneficência e justiça. Inclua matriz de priorização pronta. Feche o trabalho com revisão periódica das prioridades.',
      },
      {
        title: 'Estabelecer linha de base e monitorar progresso',
        brief: 'Monte o plano de linha de base e monitoramento de progresso para um programa de intervenção: coleta prévia suficiente, critérios de estabilidade, formas de registro, gráficos de acompanhamento e regras de decisão (quando continuar, ajustar ou encerrar). Descreva como usar dados de linha de base para avaliar efeito real e evitar conclusões precipitadas com tendências naturais. Baseie-se em desenhos de avaliação de resultados e em metodologia de medida comportamental. Inclua exemplos gráficos comentados. Finalize com a comunicação de progresso a famílias e equipes com base em dados.',
      },
      {
        title: 'Implantar avaliação continuada de resultados',
        brief: 'Construa um sistema de avaliação continuada de resultados para uma prática profissional em análise do comportamento: indicadores por tipo de atendimento, periodicidade de coleta, painéis de acompanhamento, revisão de casos semestral e uso dos dados para melhoria de serviços. Descreva como equilibrar carga de registro e utilidade clínica. Justifique com base em literatura de monitoramento de resultados e em princípios de gestão de qualidade em saúde e educação. Inclua indicadores de processo e de resultado. Conclua com o ciclo de melhoria contínua e responsabilização perante clientes e instituições.',
      },
    ],
  },
  {
    subtitle: 'Estratégias de intervenção',
    lessons: [
      'Procedimentos de reforçamento',
      'Modelagem e encadeamento',
      'Controle de estímulos e transferência de controle',
      'Treino de habilidades',
      'Manejo de comportamentos desafiantes',
    ],
    tasks: [
      {
        title: 'Selecionar procedimentos de reforçamento adequados',
        brief: 'Desenhe um guia de seleção de procedimentos de reforçamento (reforçamento contínuo e intermitente, diferencial, de esforço, com economia de fichas) para diferentes objetivos: aquisição de repertório, manutenção, extinção de respostas indesejadas. Para cada procedimento, descreva indicação, riscos (extinção acidental, dependência de reforçadores externos) e formas de transição para reforçamento natural. Fundamente o trabalho em literatura de análise do comportamento e em estudos sobre esquemas de reforçamento. Inclua exemplos aplicados e plano de avaliação de eficácia. Feche com critérios éticos de escolha de reforçadores.',
      },
      {
        title: 'Aplicar modelagem e encadeamento em treino de habilidades',
        brief: 'Desenvolva um plano de ensino de uma habilidade complexa (ex.: rotina de higiene, habilidade de pedido em contexto social) usando modelagem e encadeamento (para frente ou para trás), com passos objetivos, critérios de mestria por passo, formas de auxílio e desvanecimento. Descreva como escolher o tipo de encadeamento e quando usar modelagem pura. Sustente em literatura de ensino de habilidades e em análise do comportamento aplicada. Inclua registro de progresso por passo. Termine com erros comuns (avançar passos rápido demais, auxílio que vira dependência) e correções.',
      },
      {
        title: 'Trabalhar controle de estímulos e transferência de controle',
        brief: 'Estruture um plano de trabalho com controle de estímulos e transferência de controle para um caso fictício (ex.: criança que responde apenas a instruções verbais): identificação de estímulos controladores atuais, procedimentos de transferência (ressaltos, prompts graduais, pareamento), e verificação de controle natural. Descreva como evitar dependência de prompts e como testar a resposta a estímulos naturais. Fundamente em literatura sobre controle de estímulos e em princípios de ensino discriminativo. Inclua exemplos e registros. Encerre com a importância da transferência de controle para a autonomia.',
      },
      {
        title: 'Desenhar treino de habilidades com passos objetivos',
        brief: 'Desenhe um programa completo de treino de habilidades (sociais, acadêmicas ou de vida) para um público escolhido: avaliação do repertório atual, objetivos por etapa, procedimentos de ensino (demonstração, prática, feedback), critérios de progressão, generalização e manutenção. Apoie-se em literatura de treino de habilidades com evidências e em princípios de ensino comportamental. Descreva adaptações para diferentes ritmos de aprendizagem e formas de envolver o contexto. Inclua instrumentos de avaliação de domínio. Conclua o trabalho com indicadores de sucesso do programa.',
      },
      {
        title: 'Manejar comportamentos desafiantes com dignidade e evidências',
        brief: 'Organize um plano de manejo de comportamentos desafiantes (agressividade, crise, autolesão) baseado em análise de função, priorizando: prevenção ambiental, ensino de repertórios alternativos (comunicação funcional), reforçamento diferencial e manejo de crise seguro. Descreva explicitamente o uso de procedimentos aversivos apenas como último recurso, com critérios rigorosos, supervisão e revisão. Baseie-se em literatura de intervenção baseada em função e em diretrizes de proteção de direitos. Inclua plano de segurança e comunicação com famílias. Feche o trabalho com indicadores de redução de crises e aumento de bem-estar.',
      },
    ],
  },
  {
    subtitle: 'ABA em contextos',
    lessons: [
      'Análise do comportamento em educação',
      'Análise do comportamento em saúde',
      'Análise do comportamento em organizações',
      'Análise do comportamento em esportes e desempenho',
      'Análise do comportamento em contextos comunitários',
    ],
    tasks: [
      {
        title: 'Aplicar análise do comportamento em educação',
        brief: 'Desenvolva uma proposta de aplicação da análise do comportamento em contexto educacional (apoio a estudantes com dificuldades de aprendizagem ou comportamento): avaliação funcional em sala, ensino de repertórios, manejo de contingências em grupo e colaboração com professores. Justifique com base em evidências de intervenções educacionais baseadas em análise do comportamento (ex.: ensino de tentativas discretas, reforçamento diferencial em sala). Descreva limites: não diagnosticar, respeitar projeto pedagógico, capacitar professores. Inclua indicadores de melhora acadêmica e comportamental. Finalize com sustentabilidade do apoio na escola.',
      },
      {
        title: 'Aplicar análise do comportamento em saúde',
        brief: 'Produza um plano de aplicação de análise do comportamento em contexto de saúde (adesão a tratamentos, comportamentos de saúde, comunicação com pacientes): identificação de contingências que afetam adesão, ensino de auto-gestão, e colaboração com equipe clínica. Fundamente o trabalho em estudos de análise do comportamento em saúde e em literatura de mudança de comportamento em saúde. Descreva cuidados éticos com pacientes vulneráveis e comunicação respeitosa. Inclua indicadores de adesão e de resultados clínicos. Conclua com os limites da atuação comportamental em ambiente médico.',
      },
      {
        title: 'Usar análise do comportamento em organizações',
        brief: 'Proponha um projeto de análise do comportamento organizacional para uma empresa fictícia: diagnóstico de contingências de desempenho (o que a organização realmente reforça), desenho de sistemas de feedback e reforçamento, treino de habilidades de equipe e avaliação de resultados (produtividade, segurança, clima). Sustente em literatura de análise do comportamento organizacional e em evidências de gestão de desempenho. Descreva riscos éticos (manipulação de contingências, pressão por metas) e salvaguardas. Inclua indicadores e cronograma. Feche com sustentabilidade e participação dos trabalhadores.',
      },
      {
        title: 'Aplicar análise do comportamento em esportes e desempenho',
        brief: 'Elabore um plano de aplicação da análise do comportamento em esportes ou desempenho artístico: definição de repertórios-alvo, treino com feedback e modelagem, análise de contingências de competição, e manejo de ansiedade de desempenho por princípios comportamentais. Fundamente em literatura de análise do comportamento aplicada a esportes e em estudos sobre treino de desempenho. Descreva limites: o trabalho é de treino e comportamento, não de psicoterapia de atletas. Inclua indicadores de desempenho e protocolo de avaliação. Termine com ética do uso de técnicas em contextos de pressão competitiva.',
      },
      {
        title: 'Atuar em contextos comunitários com análise do comportamento',
        brief: 'Proponha um programa de análise do comportamento em contexto comunitário (redução de riscos, saúde comunitária, inclusão): definição de comportamentos-alvo da população, intervenções ambientais e educacionais, envolvimento de lideranças locais e avaliação de impacto com indicadores populacionais. Apoie-se em literatura de análise do comportamento comunitário e em princípios de saúde coletiva. Descreva cuidados com estigmatização e com imposição cultural. Inclua plano de sustentabilidade e repasse para a comunidade. Encerre com o papel do profissional como parceiro, não como especialista externo.',
      },
    ],
  },
  {
    subtitle: 'Mudança de hábitos e autogestão',
    lessons: [
      'Autorregulação e automonitoramento',
      'Controle de estímulos no cotidiano',
      'Contratos comportamentais',
      'Prevenção de recaídas',
      'Generalização para a vida diária',
    ],
    tasks: [
      {
        title: 'Desenvolver autorregulação com automonitoramento',
        brief: 'Monte um programa de autorregulação baseado em automonitoramento para um hábito escolhido (ex.: sono, estudos, uso de telas): definição do comportamento, registro simples e sustentável, gráficos de autoacompanhamento, autoavaliação sem julgamento e ajustes semanais. Descreva armadilhas comuns (registro que vira autocobrança, abandono do registro) e soluções. Baseie-se em literatura de automonitoramento e autorregulação com evidências de efeito sobre comportamento. Inclua modelo de registro pronto. Conclua o trabalho com critérios de progressão e de desvanecimento do registro.',
      },
      {
        title: 'Organizar controle de estímulos no cotidiano',
        brief: 'Proponha um plano de organização de controle de estímulos no cotidiano para fortalecer um comportamento-alvo: identificação de estímulos facilitadores e impedidores, redesenho ambiental (ex.: preparar materiais, reduzir distrações), uso de lembretes visuais e rearranjo de rotinas. Descreva exemplos por contexto (casa, trabalho, estudo) e como manter o redesenho quando o contexto muda. Justifique com base em princípios de controle de estímulos e em pesquisa sobre arquitetura de escolhas. Inclua avaliação de impacto do redesenho. Feche o trabalho com limites: controle ambiental sustenta, mas não substitui ensino de repertório.',
      },
      {
        title: 'Elaborar contrato comportamental',
        brief: 'Construa um contrato comportamental para uso com cliente, filho ou equipe, contendo: comportamentos-alvo com definição operacional, critérios de cumprimento, consequências combinadas (reforçadores e sanções proporcionais), prazos, formas de verificação e cláusulas de revisão. Descreva princípios de negociação (participação da pessoa, justiça percebida) e riscos de contratos mal desenhados (contingências falhas, desgaste relacional). Fundamente o trabalho em literatura de contratos comportamentais e em análise do comportamento. Inclua modelo preenchido. Finalize com acompanhamento e ajustes do contrato ao longo do tempo.',
      },
      {
        title: 'Planejar prevenção de recaídas',
        brief: 'Desenhe um plano de prevenção de recaídas para mudança de comportamento (ex.: abandono de tabagismo, retomada de rotina de exercício): identificação de situações de alto risco, plano de resposta para lapsos (diferenciando lapse de recaída), estratégias de enfrentamento treinadas previamente e reforçamento de sucessos. Descreva o papel do perfeccionismo e da autocrítica na espiral da recaída e como intervir. Sustente em literatura de prevenção de recaídas e em princípios comportamentais. Inclua sinalizadores de alerta e plano de ação rápido. Conclua com indicadores de estabilidade a longo prazo.',
      },
      {
        title: 'Promover generalização para a vida diária',
        brief: 'Estruture um plano de generalização de um repertório aprendido em sessão ou programa para a vida diária: treino em contextos variados, envolvimento de pessoas do contexto, reforçamento de respostas espontâneas, lembretes e ajustes ambientais. Descreva como avaliar se a generalização está ocorrendo (dados por contexto) e o que fazer quando não está. Fundamente em literatura sobre generalização de repertórios e em princípios de análise do comportamento. Inclua cronograma de verificação. Feche com a diferença entre generalização planejada e esperança de que ocorra naturalmente.',
      },
    ],
  },
  {
    subtitle: 'Família e comunidade',
    lessons: [
      'Orientação de pais e cuidadores',
      'Treino de habilidades sociais',
      'Intervenções baseadas em evidências',
      'Trabalho em rede',
      'Cultura e adaptação de procedimentos',
    ],
    tasks: [
      {
        title: 'Orientar pais e cuidadores com base em evidências',
        brief: 'Organize um programa de orientação de pais e cuidadores para manejo de comportamentos infantis (ex.: birras, recusa escolar), com: psicoeducação sobre contingências, ensino de reforçamento adequado, manejo consistente de consequências, comunicação afetiva e cuidado com os próprios limites do cuidador. Estruture encontros, materiais e acompanhamento. Apoie-se em programas de orientação parental com evidências e em análise do comportamento aplicada. Descreva como trabalhar sem culpabilizar famílias e respeitando contextos culturais. Inclua indicadores de mudança em casa. Termine com limites da orientação e encaminhamentos quando necessário.',
      },
      {
        title: 'Treinar habilidades sociais com procedimentos validados',
        brief: 'Desenhe um programa de treino de habilidades sociais para um grupo escolhido (crianças, adolescentes ou adultos): avaliação de repertório, seleção de habilidades-alvo (ex.: pedir ajuda, discordar respeitosamente), ensino por modelagem, prática com feedback, treino de generalização e avaliação de resultados. Baseie-se em evidências de treino de habilidades sociais e em princípios de ensino comportamental. Descreva adaptações para diferentes perfis (ex.: autismo, timidez severa). Inclua instrumentos de avaliação. Encerre com critérios de encerramento e manutenção de ganhos.',
      },
      {
        title: 'Selecionar intervenções baseadas em evidências',
        brief: 'Desenvolva um guia de seleção de intervenções baseadas em evidências para demandas comuns em análise do comportamento aplicada (ex.: atrasos de linguagem, desafio, dificuldades de aprendizagem): para cada demanda, apresente intervenções com suporte de pesquisa (tipo de desenho, tamanho de efeito), critérios de aplicabilidade e limites. Diferencie evidência de eficácia de evidência de efetividade em serviços reais. Justifique com base em revisões sistemáticas e diretrizes de prática baseada em evidências. Discuta o que fazer quando não há evidência suficiente. Conclua o trabalho com processo de decisão clínica baseada em evidências e caso.',
      },
      {
        title: 'Articular trabalho em rede intersetorial',
        brief: 'Produza um plano de trabalho em rede intersetorial para um caso complexo (ex.: criança com demandas de saúde, educação e assistência): mapeamento de serviços, definição de papéis, fluxos de comunicação com proteção de dados, reuniões de articulação e plano de cuidado compartilhado. Descreva desafios comuns (fragmentação, responsabilidades difusas) e estratégias de superação. Fundamente o trabalho em literatura de rede de cuidados e em princípios de trabalho interdisciplinar. Inclua modelo de ata e plano de comunicação com a família. Feche o trabalho com indicadores de funcionamento da rede.',
      },
      {
        title: 'Adaptar procedimentos a diferentes culturas',
        brief: 'Produza um estudo sobre adaptação de procedimentos de análise do comportamento a diferentes contextos culturais: como valores familiares, práticas de cuidado, comunicação e estrutura social afetam a aceitação e o efeito de procedimentos; exemplos documentados de adaptação (reforçadores, formatos de sessão, envolvimento familiar); e critérios para adaptar sem descaracterizar mecanismos de ação. Sustente em literatura de adaptação cultural de intervenções e em análise do comportamento multicultural. Descreva processo de avaliação cultural do caso. Finalize com princípios para prática culturalmente humilde e eficaz.',
      },
    ],
  },
  {
    subtitle: 'Pesquisa e método científico',
    lessons: [
      'O método científico aplicado ao comportamento',
      'Desenho experimental',
      'Análise de dados',
      'Leitura crítica de estudos',
      'Divulgação científica responsável',
    ],
    tasks: [
      {
        title: 'Aplicar método científico ao estudo do comportamento',
        brief: 'Elabore um estudo aplicando o método científico ao estudo de um comportamento escolhido: pergunta testável, definição operacional, coleta de dados, análise e conclusão limitada aos dados. Diferencie ciência do comportamento de senso comum, opinião e explicação mentalista. Descreva controle de variáveis e replicação. Fundamente em metodologia científica e em filosofia da ciência da análise do comportamento. Analise um exemplo de conclusão precipitada e corrija-a metodologicamente. Conclua com implicações de pensar cientificamente sobre o comportamento na prática profissional.',
      },
      {
        title: 'Desenhar experimentos simples de análise funcional',
        brief: 'Monte dois desenhos experimentais simples para avaliar efeitos de intervenção comportamental (ex.: reversão, múltipla linha de base entre sujeitos ou comportamentos), com definição de variáveis, fases, critérios de mudança e análise visual de dados. Descreva vantagens e limites de cada desenho e critérios de escolha. Apoie-se em metodologia de desenhos experimentais em análise do comportamento. Discuta questões éticas de retirada de intervenção (fase de reversão). Inclua exemplos gráficos. Feche com o valor do desenho experimental para decisões clínicas responsáveis.',
      },
      {
        title: 'Analisar dados comportamentais corretamente',
        brief: 'Construa uma análise de dados comportamentais de um caso fictício: organização gráfica, análise visual de nível, tendência e variabilidade, comparação de fases e decisões baseadas em dados. Discuta o uso de estatística descritiva simples e os limites de conclusões em série temporal pequena. Baseie-se em metodologia de análise de dados em análise do comportamento. Inclua interpretação de dois gráficos comentados e erro comum (concluir mudança com poucos pontos). Termine com comunicação de resultados a famílias e equipes em linguagem acessível.',
      },
      {
        title: 'Realizar leitura crítica de estudos em análise do comportamento',
        brief: 'Realize a leitura crítica de dois estudos empíricos da área de análise do comportamento aplicada: avalie definições operacionais, fidedignidade de medida, desenho, controle de variáveis, generalização avaliada e limitações declaradas. Compare conclusões com o que os dados sustentam. Justifique com base em princípios de leitura crítica de literatura científica. Discuta viéses comuns (publicação de resultados positivos, amostras pequenas) e como dimensioná-los. Encerre com recomendações para leitura continuada e registro de aprendizados.',
      },
      {
        title: 'Produzir divulgação científica responsável',
        brief: 'Produza um material de divulgação científica responsável sobre análise do comportamento aplicada (artigo curto, post ou roteiro de vídeo), explicando conceitos com precisão, dimensionando evidências e evitando promessas de cura ou simplificações enganosas. Analise exemplos problemáticos de divulgação (ex.: ABA como cura universal) e reescreva versões corrigidas. Fundamente o trabalho em princípios de comunicação científica e em ética de divulgação. Descreva como responder a perguntas difíceis do público (limites, controvérsias). Conclua o trabalho com critérios de qualidade para materiais de divulgação.',
      },
    ],
  },
  {
    subtitle: 'Supervisão e formação',
    lessons: [
      'Supervisão em análise do comportamento',
      'Desenvolvimento de competências',
      'Feedback e avaliação de desempenho',
      'Atualização continuada',
      'Comunidades de prática',
    ],
    tasks: [
      {
        title: 'Estruturar supervisão em análise do comportamento',
        brief: 'Desenhe um plano de supervisão em análise do comportamento: objetivos (fidelidade a procedimentos, ética, desenvolvimento de casos), formatos (observação direta, revisão de gravações, análise de dados), ritmo de encontros e instrumentos de acompanhamento. Descreva o papel da supervisão na proteção de clientes e na qualificação técnica, e como estruturar supervisão a distância. Sustente em literatura de supervisão em análise do comportamento e em diretrizes de formação. Inclua modelo de ata e cronograma. Feche o trabalho com indicadores de qualidade da supervisão.',
      },
      {
        title: 'Planejar desenvolvimento de competências técnicas',
        brief: 'Estruture seu plano de desenvolvimento de competências técnicas em análise do comportamento: matriz de competências (avaliação funcional, ensino de habilidades, análise de dados, ética, comunicação), autoavaliação por nível, metas de desenvolvimento e atividades formativas para cada lacuna. Fundamente em literatura de competência profissional e em estruturas de formação da área. Descreva como validar a aquisição de competências (demonstração, supervisão, avaliação de casos). Inclua cronograma de dois anos. Finalize com revisão periódica do plano e evidências de progresso.',
      },
      {
        title: 'Implantar feedback e avaliação de desempenho',
        brief: 'Organize um sistema de feedback e avaliação de desempenho para profissionais em formação ou equipe: critérios observáveis de desempenho, formatos de feedback (específico, baseado em dados, orientado a ação), periodicidade e registro das avaliações. Descreva como lidar com desempenho insuficiente e com reações emocionais ao feedback. Apoie-se em literatura de gestão de desempenho e em análise do comportamento aplicada a treino de pessoal. Inclua formulários prontos. Conclua com o uso da avaliação de desempenho como ferramenta de qualidade e não de punição.',
      },
      {
        title: 'Montar plano de atualização continuada em análise do comportamento',
        brief: 'Monte seu plano de atualização continuada em análise do comportamento para os próximos doze meses: fontes (associações, periódicos, eventos), formação complementar (áreas de aplicação, metodologia, ética), comunidades de prática e critérios de qualidade de eventos. Baseie-se em literatura sobre desenvolvimento profissional e educação continuada. Inclua cronograma, metas mensuráveis, orçamento e indicadores de cumprimento. Descreva como documentar a formação e compartilhar conhecimento com a equipe. Feche com revisão semestral e ajustes do plano.',
      },
      {
        title: 'Participar de comunidades de prática produtivas',
        brief: 'Desenvolva um plano de participação em comunidades de prática em análise do comportamento: identificação de comunidades relevantes, formas de participação (estudo de casos, discussão de artigos, colaboração em projetos), regras de conduta (confidencialidade, respeito a evidências) e aproveitamento do aprendizado coletivo. Descreva riscos (grupos de opinião sem base, competição) e como identificar comunidades produtivas. Justifique com base em literatura sobre comunidades de prática e aprendizagem colaborativa. Inclua metas de participação e de contribuição. Termine com o impacto da comunidade na prática baseada em evidências.',
      },
    ],
  },
  {
    subtitle: 'Ética e integração',
    lessons: [
      'Códigos de ética profissional',
      'Direitos e dignidade das pessoas',
      'Estudos de caso',
      'Planejamento de prática profissional',
      'Integração e próximos passos',
    ],
    tasks: [
      {
        title: 'Aplicar códigos de ética profissional em casos-limite',
        brief: 'Aplique códigos de ética profissional a três casos-limite de análise do comportamento (ex.: pressão institucional por resultados rápidos, pedido de procedimento aversivo, conflito entre autonomia e benefício), analisando: princípios envolvidos, alternativas de ação, documentação necessária e quando recusar a intervenção. Fundamente o trabalho em códigos de ética profissionais da área e em princípios de bioética. Descreva o processo de decisão ética (consulta, supervisão, registro). Encerre com compromissos pessoais de conduta e formas de atualização ética continuada.',
      },
      {
        title: 'Garantir direitos e dignidade nas intervenções',
        brief: 'Produza um protocolo de garantia de direitos e dignidade em intervenções comportamentais: consentimento informado e assentimento, direito à recusa e à privacidade, uso de procedimentos menos restritivos, revisão independente de procedimentos sensíveis e escuta sistemática das pessoas atendidas. Analise casos em que o benefício clínico tensiona com direitos (ex.: contenção, restrição de estímulos) e descreva salvaguardas. Sustente em normas de direitos humanos, legislação de proteção e literatura ética da área. Inclua formulários e roteiros de escuta. Conclua o trabalho com indicadores de respeito a direitos na prática.',
      },
      {
        title: 'Apresentar estudo de caso em análise do comportamento',
        brief: 'Elabore a apresentação de um estudo de caso em análise do comportamento (real anonimizado ou fictício): definição operacional dos alvos, dados de linha de base, análise funcional, intervenção e resultados em gráficos, generalização observada e aprendizados. Estruture o raciocínio técnico explicitando decisões e alternativas. Fundamente escolhas em literatura e evidências da área. Inclua limitações do caso e pontos para supervisão. Feche o trabalho com reflexão sobre competências demonstradas e a desenvolver.',
      },
      {
        title: 'Planejar prática profissional responsável',
        brief: 'Monte o planejamento de sua prática profissional em análise do comportamento: escopo de atuação e serviços, público-alvo, formas de contratação e comunicação honesta de resultados, fluxos de avaliação e documentação, política de encaminhamentos e rede de parceiros, e cuidados com carga de trabalho e qualidade. Fundamente em princípios de responsabilidade profissional e em literatura de gestão de serviços em saúde e educação. Inclua plano financeiro-síntese e metas de dois anos. Finalize com indicadores de qualidade e revisão periódica do planejamento.',
      },
      {
        title: 'Consolidar aprendizados e definir próximos passos profissionais',
        brief: 'Produza uma síntese integradora final da sua formação em análise do comportamento aplicada, contemplando: fundamentos científicos, análise funcional e medição, estratégias de intervenção por contexto, ética e direitos, e sua postura diante das evidências. Articule os aprendizados com seus casos e com seu plano de supervisão, apontando lacunas e próximos passos concretos. Fundamente a síntese nos materiais do curso e na literatura estudada. Conclua com seus princípios norteadores como profissional e um plano de 90 dias para consolidar a integração na prática.',
      },
    ],
  },
];
