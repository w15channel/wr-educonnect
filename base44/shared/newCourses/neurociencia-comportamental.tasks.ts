// Tarefas dos módulos — neurociencia-comportamental (19 novos cursos, lote 5).
// 5 trabalhos práticos por módulo (upload), um por aula, enunciados ≥500 caracteres.

import type { ModuleTaskBlueprint } from '../courseTasks.ts';

export const tasks: ModuleTaskBlueprint[] = [
  {
    subtitle: 'Fundamentos de neurociência',
    lessons: [
      'Sistema nervoso: organização e função',
      'Neurônios, sinapses e plasticidade',
      'Córtex, subcórtex e comportamento',
      'Métodos de investigação em neurociência',
      'Ética em neurociência',
    ],
    tasks: [
      {
        title: 'Descrever a organização do sistema nervoso em mapa conceitual',
        brief: 'Monte um mapa conceitual da organização do sistema nervoso (central e periférico, sistemas sensoriais e motores, divisões autonômicas), descrevendo funções de cada componente e como se integram no comportamento cotidiano. Use ao menos dois exemplos funcionais (ex.: resposta a ameaça, ciclo do sono) para ilustrar a integração. Diferencie descrição anatômica de explicação funcional de comportamento. Apoie-se em literatura introdutória de neurociência com precisão de termos. Inclua erros comuns de simplificação (ex.: localizações absolutas de funções). Conclua com implicações para profissionais que aplicam conhecimento neurocientífico em suas práticas.',
      },
      {
        title: 'Explicar neurônios, sinapses e plasticidade com precisão',
        brief: 'Produza um texto técnico explicando a comunicação neuronal: potencial de ação, transmissão sináptica, neurotransmissores principais e mecanismos de plasticidade (potenciação de longo prazo, neurogênese limitada, remodelação por experiência). Diferencie plasticidade realista de narrativas exageradas de cérebro infinitamente moldável. Relacione com exemplos de aprendizagem e recuperação funcional. Baseie-se em literatura de neurobiologia celular. Descreva como explicar esses processos ao público sem imprecisões. Feche com limites do que a pesquisa de plasticidade sustenta para intervenções educacionais e clínicas.',
      },
      {
        title: 'Relacionar córtex e subcórtex ao comportamento',
        brief: 'Construa uma análise relacionando estruturas corticais e subcorticais ao comportamento: papéis do córtex pré-frontal (planejamento, inibição), sistemas límbicos (emoção, memória), gânglios da base (hábitos) e tronco cerebral (funções vitais), sempre com base em evidências e evitando localizações simplistas. Analise dois exemplos comportamentais (ex.: decisão impulsiva, formação de hábito) mapeando a integração entre sistemas. Justifique com base em literatura de neuroanatomia funcional. Discuta limites de explicar comportamento apenas por estruturas cerebrais. Termine com implicações para comunicação profissional sobre cérebro e comportamento.',
      },
      {
        title: 'Comparar métodos de investigação em neurociência',
        brief: 'Produza uma comparação dos principais métodos de investigação em neurociência (ressonância funcional, eletroencefalografia, estimulação magnética, estudos de lesão, registro eletrofisiológico): o que cada método mede, vantagens, limitações e riscos de interpretação (ex.: correlação não é causalidade em neuroimagem). Analise como a convergência de métidos fortalece conclusões. Fundamente o trabalho em literatura de metodologia em neurociência. Inclua exemplos de estudos mal interpretados pela mídia. Encerre com critérios de leitura de resultados neurocientíficos em artigos e notícias.',
      },
      {
        title: 'Discutir ética em neurociência',
        brief: 'Desenhe um ensaio sobre ética em neurociência: consentimento informado em pesquisa cerebral, privacidade neural e uso de dados cerebrais, neurotecnologias emergentes, usos forenses e limites de intervenções que afetam cognição e comportamento. Analise casos-limite (ex.: leitura cerebral em contextos jurídicos, melhoramento cognitivo). Sustente em princípios de bioética, diretrizes de pesquisa e literatura de neuroética. Descreva implicações para profissionais que se apoiam em neurociência em suas práticas. Conclua o trabalho com princípios de precaução e responsabilidade na comunicação e aplicação do conhecimento.',
      },
    ],
  },
  {
    subtitle: 'Aprendizagem e memória',
    lessons: [
      'Bases neurais da aprendizagem',
      'Memória: tipos e processos',
      'Condicionamento e circuitos cerebrais',
      'Esquecimento e retenção',
      'Aplicações educacionais',
    ],
    tasks: [
      {
        title: 'Relacionar bases neurais da aprendizagem à prática educacional',
        brief: 'Estruture um estudo relacionando mecanismos neurais de aprendizagem (plasticidade sináptica, reforço, atenção) a práticas educacionais com evidências (prática espaçada, recuperação ativa, feedback). Para cada prática, descreva o mecanismo proposto e o suporte empírico, distinguindo explicação neural de evidência de efeito educacional. Analise limites de derivar pedagogia diretamente de neurociência. Fundamente em literatura de neurociência da aprendizagem e de psicologia educacional. Inclua um plano de aplicação de duas práticas com evidência. Feche o trabalho com critérios para avaliar alegações educacionais baseadas em cérebro.',
      },
      {
        title: 'Diferenciar tipos e processos de memória',
        brief: 'Produza uma síntese dos sistemas de memória (declarativa e procedimental, trabalho e longo prazo, memórias emocionais), processos de codificação, consolidação e recuperação, com exemplos funcionais e base neural de cada sistema. Analise aplicações em contextos educacionais e clínicos (ex.: memória e trauma, memória e estudo). Diferencie memória de fidelidade e reconstrução. Apoie-se em literatura de neurociência cognitiva da memória. Inclua análise de um caso de dificuldades de memória. Finalize com implicações práticas para treino e cuidado, sem promessas de otimização miraculosa.',
      },
      {
        title: 'Conectar condicionamento e circuitos cerebrais',
        brief: 'Organize uma análise conectando processos de condicionamento (respondente e operante) aos circuitos cerebrais estudados (amígdala, estriado, córtex pré-frontal), descrevendo o que se sabe sobre substratos neurais de aprendizagem associativa. Relacione com aplicações em fobias, hábitos e dependência. Diferencie modelo neural de explicação comportamental e discuta o valor de cada nível de análise. Baseie-se em literatura de neurociência do condicionamento. Inclua exemplos de intervenções que integram os dois níveis. Conclua com limites de explicar comportamento por circuitos.',
      },
      {
        title: 'Analisar esquecimento e retenção com evidências',
        brief: 'Produza uma análise do esquecimento e da retenção: curva de esquecimento, efeitos de prática espaçada, recuperação ativa, interferência e sono na consolidação, com base em estudos experimentais clássicos e contemporâneos. Traduza os achados em recomendações de estudo e de ensino com força de evidência declarada. Analise mitos (ex.: estilos de aprendizagem) e o que a pesquisa realmente sustenta. Justifique com base em literatura de memória e aprendizagem. Inclua um plano de revisão baseado em evidências. Feche com critérios de comunicação responsável dessas recomendações.',
      },
      {
        title: 'Traduzir aplicações educacionais sem neuromitos',
        brief: 'Desenvolva um guia de tradução de conhecimento neurocientífico para práticas educacionais sem neuromitos: identifique alegações populares sem suporte (estilos de aprendizagem, uso de 10% do cérebro, música de Mozart), explique por que são imprecisas e apresente alternativas com evidência. Descreva critérios para avaliar materiais educacionais que invocam neurociência. Analise um material real ou fictício e corrija suas alegações. Fundamente o trabalho em literatura de neurociência educacional e de desmistificação científica. Termine com princípios para uso responsável da neurociência em sala de aula.',
      },
    ],
  },
  {
    subtitle: 'Emoção e motivação',
    lessons: [
      'O circuito das emoções',
      'Medo, ansiedade e detecção de ameaça',
      'Recompensa e motivação',
      'Regulação emocional',
      'Emoção e decisão',
    ],
    tasks: [
      {
        title: 'Mapear o circuito das emoções com precisão científica',
        brief: 'Produza um mapa do circuito das emoções: amígdala, ínsula, córtex cingulado, córtex pré-frontal e suas integrações, descrevendo evidências de estudos de neuroimagem e lesões. Discuta por que modelos de emoções localizadas são simplificações e como modelos de rede melhoram a compreensão. Analise um exemplo emocional (ex.: medo, alegria social) percorrendo o circuito. Sustente em literatura de neurociência afetiva. Encerre com cuidados de comunicação: evitar falar de centro da emoção ou explicações definitivas para o público.',
      },
      {
        title: 'Explicar medo, ansiedade e detecção de ameaça',
        brief: 'Produza um texto explicando os sistemas de detecção de ameaça: papel da amígdala, condicionamento de medo, extinção e regulação pré-frontal, e como disfunções desses sistemas são estudadas em ansiedade. Relacione com bases neurais de intervenções (exposição, regulação). Diferencie medo adaptativo de transtornos de ansiedade e evite reducionismo (ansiedade não é apenas amígdala). Fundamente em literatura de neurociência do medo. Inclua explicação acessível para clientes. Conclua o trabalho com implicações para práticas de cuidado que trabalham com ansiedade.',
      },
      {
        title: 'Relacionar recompensa e motivação',
        brief: 'Elabore uma análise dos sistemas de recompensa e motivação: papel da dopamina na predição de recompensa, aprendizagem por erro de predição, motivação intrínseca e extrínseca e implicações para hábitos e desempenho. Analise aplicações (ex.: gamificação, vícios comportamentais) com base em evidências, dimensionando o que funciona e o que é suposição. Diferencie popularização (dopamina do prazer) do conhecimento científico atual. Apoie-se em literatura de neurociência da motivação. Feche o trabalho com critérios de uso responsável desse conhecimento em contextos profissionais.',
      },
      {
        title: 'Conectar regulação emocional e bases neurais',
        brief: 'Produza um estudo conectando estratégias de regulação emocional (reavaliação, supressão, aceitação) aos processos neurais estudados (modulação pré-frontal, redes de saliência), com evidências de neuroimagem e seus limites. Relacione com intervenções que treinam regulação (terapias baseadas em mindfulness, reestruturação). Discuta o que a neurociência acrescenta (e não acrescenta) à prática de regulação emocional. Baseie-se em literatura de neurociência da regulação emocional. Finalize com implicações para psicoeducação baseada em cérebro sem exageros.',
      },
      {
        title: 'Analisar emoção e decisão',
        brief: 'Monte uma análise da relação entre emoção e decisão: o que estudos de pacientes com lesões pré-frontais revelam, o papel de sinais somáticos e afetivos em escolhas racionais, e evidências de integração emoção-razão em modelos de decisão. Analise casos de decisões emocionais e racionais e seus resultados. Diferencie popularizações (cérebro racional vs. emocional) do conhecimento atual. Justifique com base em literatura de neurociência da decisão. Conclua com implicações para contextos profissionais que envolvem escolhas sob influência emocional.',
      },
    ],
  },
  {
    subtitle: 'Tomada de decisão',
    lessons: [
      'Decisão e raciocínio',
      'Viéses cognitivos',
      'Risco e incerteza',
      'Neuroeconomia',
      'Decisão em contextos profissionais',
    ],
    tasks: [
      {
        title: 'Descrever processos de decisão e raciocínio',
        brief: 'Produza uma síntese dos processos de decisão e raciocínio: sistemas de processamento rápido e lento, heurísticas, integração de informações e limites da racionalidade humana. Analise exemplos de decisões cotidianas percorrendo os processos descritos. Relacione com evidências de psicologia cognitiva e de neurociência da decisão. Diferencie modelos teóricos de explicações populares. Fundamente o trabalho em literatura de psicologia do julgamento e decisão. Feche com implicações para o desenho de contextos que apoiam decisões melhores.',
      },
      {
        title: 'Analisar viéses cognitivos com base em evidências',
        brief: 'Construa um guia de viéses cognitivos (confirmação, disponibilidade, ancoragem, excesso de confiança), com definição, exemplos, evidências experimentais clássicas e contemporâneas, e estratégias de mitigação com suporte empírico (decisão em grupo, checklists, contrarrazões). Analise um caso profissional em que um viés conduziu a erro e como a mitigação poderia funcionar. Dimensione o que a pesquisa de desbiasamento sustenta. Sustente em literatura de julgamento e decisão. Termine com limites de eliminar viéses por força de vontade.',
      },
      {
        title: 'Avaliar risco e incerteza em escolhas',
        brief: 'Desenvolva um estudo sobre avaliação de risco e incerteza: como pessoas percebem probabilidades, efeitos de enquadramento, aversão à perda e escolhas sob incerteza, com base em estudos experimentais e em modelos de decisão. Aplique os conceitos à análise de uma escolha real de alto impacto (ex.: saúde, finanças, carreira). Proponha procedimentos de decisão que melhoram a avaliação de risco (probabilidades explícitas, cenários). Fundamente em literatura de decisão sob risco. Encerre com comunicação responsável de riscos a clientes e públicos.',
      },
      {
        title: 'Explicar contribuições e limites da neuroeconomia',
        brief: 'Produza um texto explicando a neuroeconomia: objeto de estudo, métodos (neuroimagem em decisões econômicas), achados principais (recompensa, aversão à perda, cooperação) e críticas metodológicas e conceituais (extrapolação de laboratório, interpretação de ativação cerebral). Analise uma aplicação popular (ex.: neuromarketing) criticamente. Diferencie contribuição científica de comercialização de neurociência. Apoie-se em literatura de neuroeconomia e de crítica científica. Conclua o trabalho com critérios de leitura de alegações neuroeconômicas.',
      },
      {
        title: 'Aplicar leitura de decisão a contextos profissionais',
        brief: 'Desenhe um protocolo de apoio à decisão em contextos profissionais (clínica, gestão, educação) incorporando ciência da decisão: estruturação de alternativas, explicitação de premissas, avaliação de riscos, revisão por pares e registro das decisões. Analise dois casos profissionais aplicando o protocolo. Baseie-se em literatura de análise de decisão e em princípios de prática baseada em evidências. Inclua formulário de registro de decisões. Feche o trabalho com indicadores de qualidade decisória a longo prazo e cultura de revisão.',
      },
    ],
  },
  {
    subtitle: 'Cérebro social',
    lessons: [
      'Empatia e cognição social',
      'Apego e vínculos',
      'Comunicação e linguagem',
      'O cérebro em grupo',
      'Implicações práticas',
    ],
    tasks: [
      {
        title: 'Relacionar empatia e cognição social às bases neurais',
        brief: 'Estruture um estudo sobre empatia e cognição social: sistemas estudados (rede de mentalização, ressonância afetiva), evidências de estudos de neuroimagem e lesões, e distinções entre empatia afetiva, cognitiva e compaixão. Analise implicações para profissionais de cuidado e educação (prevenção de sobrecarga empática, treino de perspectiva). Diferencie popularizações de redes de empatia do conhecimento atual. Justifique com base em literatura de neurociência social. Finalize com práticas de cuidado com base na distinção entre empatia e compaixão.',
      },
      {
        title: 'Conectar apego e vínculos com desenvolvimento',
        brief: 'Produza uma análise das relações entre apego, vínculos e desenvolvimento cerebral: o que estudos longitudinais e de neuroimagem mostram sobre cuidado, estresse e desenvolvimento, e cuidados para não determinar trajetórias por narrativas simplistas de cérebro formado na infância. Analise um caso de intervenção familiar com foco em vínculo. Diferencie teoria do apego de evidências neurais e dimensione o que se sabe. Fundamente o trabalho em literatura de neurociência do desenvolvimento. Conclua com implicações para práticas de apoio a famílias.',
      },
      {
        title: 'Explicar comunicação e linguagem em bases neurais',
        brief: 'Organize um texto explicando as bases neurais da linguagem: redes de compreensão e produção, lateralização, aquisição na infância e distúrbios de linguagem, com precisão científica e exemplos funcionais. Relacione com comunicação interpessoal e com aplicações em reabilitação e educação. Discuta mitos de hemisférios (cérebro esquerdo/direito). Sustente em literatura de neurociência da linguagem. Feche com implicações para profissionais que trabalham com comunicação e desenvolvimento de linguagem. O resultado deve mostrar articulação entre teoria, evidências e prática profissional.',
      },
      {
        title: 'Analisar o cérebro em grupo',
        brief: 'Desenvolva uma análise do cérebro em grupo: estudos de interação social (coordenação neural, cooperação, hierarquia), o que a neurociência social revela sobre trabalho em equipe e pertencimento, e limites de extrapolar resultados de laboratório para a vida real. Analise um contexto grupal (sala de aula, equipe de trabalho) sob essa luz. Diferencie achados científicos de narrativas de cérebro tribal. Fundamente em literatura de neurociência social. Termine com aplicações práticas responsáveis em contextos de grupo. A atividade deve ser concluída com rigor conceitual e atenção aos critérios apresentados.',
      },
      {
        title: 'Traduzir implicações práticas do cérebro social',
        brief: 'Produza um guia de implicações práticas do cérebro social para uma área escolhida (saúde, educação, gestão): recomendações baseadas em evidências (ex.: construção de vínculo profissional, comunicação de más notícias, trabalho em equipe), com força de evidência declarada e cuidados de tradução (evitar conselhos genéricos de cérebro). Analise materiais populares de cérebro social criticamente. Apoie-se em literatura de neurociência social aplicada. Encerre com critérios de avaliação de programas que se apoiam em neurociência social.',
      },
    ],
  },
  {
    subtitle: 'Desenvolvimento e plasticidade',
    lessons: [
      'Desenvolvimento cerebral',
      'Adolescência e maturação',
      'Envelhecimento e plasticidade',
      'Experiência e remodelação neural',
      'Estimulação saudável',
    ],
    tasks: [
      {
        title: 'Descrever o desenvolvimento cerebral por fases',
        brief: 'Elabore uma descrição do desenvolvimento cerebral por fases (pré-natal, infância, adolescência, vida adulta), destacando processos de sinaptogênese, poda, mielinização e sua relação com marcos comportamentais. Analise implicações para educação e cuidado em cada fase, com cuidado para não determinar desenvolvimento por narrativas simplistas. Diferencie janelas de oportunidade de determinismos. Baseie-se em literatura de neurociência do desenvolvimento. Inclua exemplos de estimulação adequada por fase. Conclua o trabalho com critérios de comunicação responsável sobre desenvolvimento cerebral a famílias.',
      },
      {
        title: 'Explicar a maturação na adolescência',
        brief: 'Produza um texto explicando a maturação cerebral na adolescência: desenvolvimento pré-frontal, sistemas de recompensa, impulsividade e busca de novidade, e o que a pesquisa mostra sobre comportamento adolescente. Analise aplicações em educação, saúde e justiça juvenil, dimensionando o que a neurociência informa (e não informa) para políticas e práticas. Diferencie popularizações de cérebro adolescente do conhecimento atual. Justifique com base em literatura de neurociência do desenvolvimento. Feche o trabalho com implicações para comunicação com adolescentes e famílias.',
      },
      {
        title: 'Analisar envelhecimento e plasticidade',
        brief: 'Monte uma análise do envelhecimento cerebral: mudanças cognitivas típicas, reserva cognitiva, plasticidade em idades avançadas e evidências de fatores protectores (exercício, atividade cognitiva, socialização). Analise um caso de pessoa idosa com queixas de memória, diferenciando envelhecimento típico de sinais de investigação clínica. Diferencie declínio normal de transtornos e evite alarmismo. Fundamente o trabalho em literatura de neurociência do envelhecimento. Finalize com recomendações responsáveis de estimulação e encaminhamento.',
      },
      {
        title: 'Relacionar experiência e remodelação neural',
        brief: 'Produza um estudo sobre experiência e remodelação neural: evidências de plasticidade induzida por experiência (aprendizagem, treino, ambiente), períodos críticos e sensíveis, e limites da plasticidade adulta. Analise exemplos (aprender idioma, treino musical, recuperação pós-AVC) e o que se sabe sobre mecanismos. Diferencie evidência científica de promessas de remodelação total do cérebro. Sustente em literatura de plasticidade neural. Conclua com implicações para práticas de aprendizagem e reabilitação. O trabalho deve demonstrar domínio do tema e das referências estudadas no módulo.',
      },
      {
        title: 'Propor estimulação saudável com base em evidências',
        brief: 'Construa um plano de estimulação cognitiva e comportamental saudável para uma população escolhida (crianças, adultos ou idosos), baseado em evidências: atividade física, aprendizagem ativa, socialização, sono e variedade de experiências. Dimensione o que a pesquisa sustenta sobre cada componente e critique alegações de jogos cerebrais de eficácia duvidosa. Analise materiais de mercado criticamente. Fundamente em literatura de envelhecimento saudável e desenvolvimento. Inclua indicadores de acompanhamento. Feche com comunicação honesta ao público sobre estimulação cerebral.',
      },
    ],
  },
  {
    subtitle: 'Saúde mental e cérebro',
    lessons: [
      'Bases neurais dos transtornos mentais',
      'Estresse e cérebro',
      'Sono e função cerebral',
      'Exercício e saúde cerebral',
      'Intervenções e neuroplasticidade',
    ],
    tasks: [
      {
        title: 'Explicar bases neurais dos transtornos sem reducionismo',
        brief: 'Produza um texto explicando como as bases neurais dos transtornos mentais são estudadas (redes, neurotransmissores, genética e ambiente), evitando explicações reducionistas como desequilíbrio químico simples. Analise dois exemplos (depressão, transtorno de ansiedade) com os níveis de explicação atuais e suas limitações. Discuta impacto das narrativas reducionistas no estigma e no cuidado. Apoie-se em literatura de neurociência clínica. Termine com princípios de comunicação responsável sobre cérebro e transtornos para clientes e público.',
      },
      {
        title: 'Relacionar estresse e cérebro',
        brief: 'Desenhe uma análise da relação entre estresse e cérebro: efeitos do estresse crônico sobre hipocampo, córtex pré-frontal e amígdala, carga alostática e evidências de reversibilidade. Analise um caso de estresse ocupacional crônico e implicações de cuidado. Diferencie achados de estudos animais e humanos e dimensione o que se sabe. Baseie-se em literatura de neurobiologia do estresse. Encerre com práticas de proteção baseadas em evidências (sono, exercício, regulação, suporte social) sem promessas de reversão total.',
      },
      {
        title: 'Conectar sono e função cerebral',
        brief: 'Produza um estudo sobre sono e função cerebral: arquitetura do sono, papel na consolidação de memória, limpeza metabólica, efeitos da privação em cognição e humor, e evidências sobre higiene do sono. Analise um caso de privação crônica de sono e plano de intervenção. Diferencie popularizações sobre sono do conhecimento científico. Justifique com base em literatura de neurociência do sono. Inclua um exemplo de plano de higiene do sono adaptado a rotinas diferentes. Conclua o trabalho com recomendações práticas e critérios de encaminhamento para distúrbios do sono.',
      },
      {
        title: 'Dimensionar exercício e saúde cerebral',
        brief: 'Estruture uma análise do exercício físico e saúde cerebral: evidências sobre cognição, humor, envelhecimento e plasticidade (fator neurotrófico, vascular), tamanhos de efeito e prescrição responsável. Analise mitos (ex.: exercício torna mais inteligente) e o que a pesquisa sustenta. Diferencie populações (crianças, idosos, transtornos). Fundamente o trabalho em literatura de neurociência do exercício. Inclua plano de atividade física com base em evidências para um caso fictício. Feche o trabalho com comunicação pública responsável.',
      },
      {
        title: 'Analisar intervenções e neuroplasticidade',
        brief: 'Produza uma análise crítica de intervenções que prometem mudar o cérebro (terapias psicológicas, treinos cognitivos, estimulação não invasiva): o que evidências de neuroimagem mostram sobre mudanças associadas, cuidados de interpretação (mudança neural não implica melhora clínica) e estado atual das pesquisas. Analise duas intervenções com evidência e uma com promessa exagerada. Sustente em literatura de neuroplasticidade e intervenções. Finalize com critérios de avaliação de programas que se vendem como neuroplásticos.',
      },
    ],
  },
  {
    subtitle: 'Aplicações profissionais',
    lessons: [
      'Neurociência em educação',
      'Neurociência em saúde',
      'Neurociência em organizações',
      'Neurociência em esportes',
      'Comunicação pública de ciência',
    ],
    tasks: [
      {
        title: 'Aplicar neurociência em educação com rigor',
        brief: 'Organize um guia de aplicação da neurociência em educação com rigor: princípios com suporte (atenção, memória de trabalho, sono, prática espaçada), neuromitos a evitar (estilos de aprendizagem, hemisférios) e formas de avaliar materiais educacionais que invocam cérebro. Analise um currículo ou material aplicando o guia. Fundamente em literatura de neurociência educacional. Descreva limites de derivar pedagogia diretamente de neuroimagem. Conclua com formação continuada de educadores em ciência da aprendizagem. A atividade deve ser concluída com rigor conceitual e atenção aos critérios apresentados.',
      },
      {
        title: 'Usar neurociência em saúde responsávelmente',
        brief: 'Desenvolva um protocolo de uso responsável de neurociência em contextos de saúde: comunicação com pacientes sobre cérebro e sintomas, integração com avaliação clínica, cuidados com explicações reducionistas e uso de psicoeducação baseada em evidências. Analise casos de comunicação (ex.: explicar ansiedade, dor crônica) com e sem base neurocientífica adequada. Apoie-se em literatura de neurociência clínica e comunicação em saúde. Inclua roteiros de explicação para pacientes. Feche com limites da atuação profissional não especializada em neurologia.',
      },
      {
        title: 'Aplicar em organizações sem neuromarketing abusivo',
        brief: 'Produza uma análise de aplicações de neurociência em organizações (neuromarketing, gestão de desempenho, ambiente de trabalho), avaliando evidências, riscos éticos (manipulação, privacidade neural) e usos legítimos (desenho de ambientes, comunicação clara). Analise uma campanha ou programa organizacional com alegações neuro e propõe versão responsável. Baseie-se em literatura de neuroeconomia aplicada e ética. Inclua princípios de uso responsável. Termine com critérios de recusa de práticas manipulativas. A entrega deve evidenciar leitura cuidadosa do material e aplicação prática do conteúdo.',
      },
      {
        title: 'Usar em esportes e desempenho',
        brief: 'Produza um plano de uso de neurociência em esportes e desempenho: atenção e controle executivo, aprendizagem motora e feedback, recuperação e sono, com base em evidências e sem promessas de otimização neural rápida. Analise um caso de atleta ou profissional com desafios de desempenho. Diferencie tecnologia de treino de alegações neurocientíficas de marketing. Justifique com base em literatura de neurociência do esporte. Inclua integração com equipe técnica. Encerre com comunicação honesta de resultados esperados. O resultado deve mostrar articulação entre teoria, evidências e prática profissional.',
      },
      {
        title: 'Comunicar neurociência ao público com precisão',
        brief: 'Desenvolva um material de comunicação pública de neurociência (artigo curto, roteiro de palestra ou podcast) com precisão: linguagem acessível, contextualização de métodos e limites, evitação de títulos sensacionalistas e checagem de fontes. Analise peças populares de divulgação com erros comuns e reescreva trechos. Fundamente o trabalho em princípios de divulgação científica e em literatura de neurociência. Inclua critérios de qualidade do material e um checklist de revisão antes da publicação. Conclua o trabalho com estratégias de diálogo com público leigo.',
      },
    ],
  },
  {
    subtitle: 'Leitura crítica e pesquisa',
    lessons: [
      'Como ler artigos de neurociência',
      'Neuro-mitos e pseudociência',
      'Estatística básica para leitura crítica',
      'Atualização continuada',
      'Divulgação científica',
    ],
    tasks: [
      {
        title: 'Ler artigos de neurociência com método',
        brief: 'Elabore um roteiro de leitura de artigos de neurociência com método: leitura estruturada (introdução, métodos, resultados, discussão), identificação de desenho e amostra, compreensão de medidas de neuroimagem e seus limites, e avaliação de conclusões. Aplique o roteiro a um artigo real ou fictício, produzindo parecer crítico. Sustente em literatura de metodologia científica. Inclua erros comuns de leitura (confundir correlação com causalidade, tamanho de amostra). Feche o trabalho com plano de leitura continuada. O trabalho deve demonstrar domínio do tema e das referências estudadas no módulo.',
      },
      {
        title: 'Identificar neuro-mitos e pseudociência',
        brief: 'Produza um guia de identificação de neuro-mitos e pseudociência: sinais de alerta (cérebro esquerdo/direito, 10% do cérebro, estilos de aprendizagem, neuro-marketing milagroso), como verificar alegações e fontes confiáveis. Analise cinco materiais (reais ou fictícios) identificando problemas e corrigindo. Fundamente em literatura de desmistificação de neurociência e pensamento crítico. Inclua estratégias de conversa com pessoas que acreditam em mitos. Finalize com critérios de seleção de fontes. A entrega deve evidenciar leitura cuidadosa do material e aplicação prática do conteúdo.',
      },
      {
        title: 'Aplicar estatística básica para leitura crítica',
        brief: 'Produza um tutorial de estatística básica para leitura crítica de neurociência: médias e variabilidade, significância e tamanho de efeito, intervalos de confiança, múltiplas comparações em neuroimagem e replicação. Aplique os conceitos à interpretação de resultados de um estudo fictício, dimensionando conclusões. Apoie-se em literatura de estatística aplicada às ciências. Inclua erros estatísticos comuns em publicações e exemplos comentados de leitura de gráficos e tabelas. Conclua com recomendações de leitura complementar.',
      },
      {
        title: 'Montar plano de atualização continuada em neurociência aplicada',
        brief: 'Monte seu plano de atualização continuada em neurociência aplicada para os próximos doze meses: fontes (periódicos, sociedades científicas, eventos), formação complementar (métodos, ética, área de aplicação), comunidades de prática e critérios de qualidade. Baseie-se em literatura sobre desenvolvimento profissional e educação continuada. Inclua cronograma, metas mensuráveis, orçamento e indicadores de cumprimento. Descreva como documentar a formação e compartilhar conhecimento. Feche com revisão semestral do plano.',
      },
      {
        title: 'Produzir divulgação científica responsável de neurociência',
        brief: 'Produza uma peça de divulgação científica de neurociência (artigo, roteiro de vídeo ou post longo) com responsabilidade: precisão conceitual, dimensionamento de evidências, contexto de métodos e limites, e linguagem acessível sem sensacionalismo. Analise peças populares problemáticas e compare com a sua. Justifique com base em princípios de divulgação científica e em literatura do tema abordado. Inclua checklist de revisão antes da publicação. Termine com formas de receber correções e atualizar o material. O trabalho deve demonstrar domínio do tema e das referências estudadas no módulo.',
      },
    ],
  },
  {
    subtitle: 'Integração em neurociência aplicada',
    lessons: [
      'Estudos de caso',
      'Ética e responsabilidade',
      'Neurociência e prática baseada em evidências',
      'Projeto aplicado',
      'Próximos passos',
    ],
    tasks: [
      {
        title: 'Apresentar estudo de caso com integração neurocientífica',
        brief: 'Monte a apresentação de um estudo de caso com integração neurocientífica (real anonimizado ou fictício): descrição do caso, uso responsável de conhecimento neurocientífico na formulação e comunicação, decisões tomadas e resultados observados. Estruture o raciocínio explicitando limites do que a neurociência informa no caso. Fundamente escolhas em literatura e evidências. Inclua pontos de dúvida para supervisão e autocrítica, e anexe os materiais utilizados no acompanhamento. Encerre com reflexão sobre o que o caso revela sobre sua prática.',
      },
      {
        title: 'Redigir compromisso ético em neurociência aplicada',
        brief: 'Redija seu compromisso ético para aplicação de neurociência: honestidade sobre limites do conhecimento, vedação de alegações neurocientíficas não sustentadas, proteção de dados e privacidade, comunicação responsável e recusa de práticas manipulativas. Analise casos-limite (pressão por narrativas de cérebro, uso comercial, conflito entre simplificação e precisão). Fundamente o trabalho em códigos de ética profissionais e em princípios de neuroética. Inclua exemplos de conduta adequada em situações profissionais reais. Conclua o trabalho com compromissos concretos e revisão periódica.',
      },
      {
        title: 'Articular neurociência e prática baseada em evidências',
        brief: 'Construa um ensaio articulando neurociência e prática baseada em evidências: como evidências neurais complementam (e não substituem) evidências de eficácia de intervenções, hierarquia de evidências e decisões clínicas e educacionais responsáveis. Analise um exemplo em que evidência neural e evidência de resultado divergem e como decidir. Sustente em literatura de prática baseada em evidências. Discuta também como comunicar decisões a clientes e equipes com transparência sobre incertezas e limites do conhecimento atual. Feche o trabalho com princípios para sua atuação diária.',
      },
      {
        title: 'Desenvolver projeto aplicado de neurociência comportamental',
        brief: 'Desenvolva um projeto aplicado de neurociência comportamental para um contexto escolhido (educação, saúde, organização ou esporte): problema, fundamentação neurocientífica responsável, intervenção proposta com evidências, plano de avaliação e limites éticos. Fundamente cada decisão em literatura e em princípios de tradução científica. Descreva riscos e contingências, cronograma de implementação e responsáveis por cada etapa. Finalize com indicadores de sucesso, orçamento-síntese e plano de comunicação dos resultados ao contexto.',
      },
      {
        title: 'Definir próximos passos de integração profissional em neurociência',
        brief: 'Produza uma síntese integradora final da sua formação em neurociência comportamental, contemplando: fundamentos do sistema nervoso, aprendizagem e memória, emoção e decisão, cérebro social, saúde mental e aplicações, e sua postura ética diante das evidências. Articule os aprendizados com seu projeto aplicado e com o plano de atualização, apontando lacunas e próximos passos concretos. Fundamente a síntese nos materiais do curso e na literatura estudada. Conclua com seus princípios norteadores e um plano de 90 dias. A entrega deve evidenciar leitura cuidadosa do material e aplicação prática do conteúdo.',
      },
    ],
  },
];
