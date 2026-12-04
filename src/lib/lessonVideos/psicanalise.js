// Seleção de vídeos públicos do YouTube para a apostila de Psicanálise.
// Cada entrada corresponde à aula da mesma posição em courseWorkbookChapters.
// As durações consultadas nas páginas dos vídeos estão em HH:MM:SS, formato
// usado pela carga horária do portal. Vídeos de terceiros podem mudar ou ter
// restrições de reprodução: conferir novamente antes de liberar o curso.
// Os vídeos são material complementar, não substituem leitura crítica,
// supervisão, formação profissional ou protocolos de saúde e proteção.

const modules = [
  // Módulo 1 — Origens e fundamentos da psicanálise
  [
    ['O surgimento da psicanálise', 'UTALYMTP6BE', '00:20:01', 'Lucas Nápoli apresenta o encontro de Freud e Breuer com a histeria e as origens da psicanálise. As formulações sobre sintomas devem ser lidas no seu contexto histórico, sem dispensar avaliação de saúde.'],
    ['Freud e o contexto histórico', 'QuRFRCDvu1Y', '00:21:54', 'O canal Psicolomidia apresenta uma introdução à vida de Freud e ao contexto de formação de suas ideias. Compare o relato com outras fontes históricas.'],
    ['O inconsciente como hipótese', 'BZsJGIGiu6M', '00:28:18', 'Márisson Fraga comenta o inconsciente a partir dos textos metapsicológicos de Freud. Considere-o como um modelo teórico e compare suas leituras.'],
    ['Sintoma e sentido', 'niWLhoXrQrg', '00:27:08', 'A Escola Fluminense de Psicanálise apresenta o sintoma na obra freudiana, sua relação com conflito e repetição. Sintomas físicos ou psíquicos persistentes exigem avaliação apropriada.'],
    ['Ética e limites da prática', 'dYPpF5pM9ew', '00:29:21', 'A Escola Fluminense de Psicanálise propõe uma reflexão sobre escuta, desejo e responsabilidade clínica. Complemente com a legislação e os limites profissionais aplicáveis.'],
  ],
  // Módulo 2 — Bases da teoria freudiana
  [
    ['Primeira tópica', 'L7auhSWjX3g', '00:20:11', 'O canal Universo da Psicologia apresenta consciente, pré-consciente e inconsciente na primeira tópica freudiana.'],
    ['Segunda tópica', '1BM9RZoDPqI', '00:22:26', 'Saulo Durso Ferreira apresenta id, ego e superego e sua relação com a primeira tópica. São modelos teóricos, não regiões anatômicas do cérebro.'],
    ['Pulsão e desejo', 'nKLAjEuZ_jM', '00:26:37', 'Fábio Belo discute as diferenças de tradução e de sentido entre pulsão e instinto na obra de Freud.'],
    ['Recalque e conflito', 'hT21kcmOs_0', '00:27:02', 'Saulo Durso Ferreira apresenta o recalque em diálogo com o contexto histórico das ideias de Freud.'],
    ['Defesas psíquicas', 'b41jNJq74qk', '00:25:22', 'Márisson Fraga apresenta exemplos de mecanismos de defesa. As hipóteses devem ser contextualizadas, sem atribuir um mecanismo automaticamente a uma pessoa.'],
  ],
  // Módulo 3 — Formação psíquica e desenvolvimento
  [
    ['Infância e constituição subjetiva', 'QOwVUiR3XBA', '00:20:03', 'Conferência de Ana Sofia Medina sobre a relação como espaço de construção do sujeito, a partir de uma perspectiva relacional.'],
    ['Desenvolvimento psicossexual em Freud', 'faalNbchEos', '00:23:10', 'O canal Egolab apresenta as fases do desenvolvimento psicossexual na teoria de Freud. Trata-se de uma formulação histórica, sujeita a críticas e releituras.'],
    ['Complexo de Édipo e suas leituras', 'Tk3o9mSINwY', '00:28:40', 'Thiane Ávila apresenta uma leitura introdutória do complexo de Édipo e de sua dissolução em Freud. Confronte a formulação histórica com outras interpretações.'],
    ['Narcisismo e identificação', 'o5ULcvPCmuY', '00:24:28', 'O canal Egolab apresenta o texto Introdução ao Narcisismo, de Freud, distinguindo o conceito psicanalítico do uso cotidiano da palavra.'],
    ['Trauma e elaboração', 'YpQNvaFQkto', '00:20:33', 'Fábio Belo lê a primeira parte de Reflexões sobre o trauma, de Ferenczi, enfocando o choque e os vínculos. É uma perspectiva teórica, não um método para presumir acontecimentos ou recuperar memórias.'],
  ],
  // Módulo 4 — Método e escuta clássica
  [
    ['Associação livre', 'jrs3KgsKv0U', '00:21:19', 'O canal Filosofia da Psique apresenta a passagem histórica da hipnose à associação livre na obra de Freud.'],
    ['Atenção flutuante', 'yzbY13rVpHs', '00:25:49', 'Márisson Fraga explica a atenção flutuante e suas traduções, relacionando-a às recomendações técnicas de Freud.'],
    ['Sonhos e trabalho do sonho', 'bRbjSd8vRf8', '00:29:09', 'O canal Filosofia Vermelha apresenta A interpretação dos sonhos, de Freud. O vídeo tem uma introdução promocional; a leitura dos sonhos não deve ser reduzida a significados universais.'],
    ['Atos falhos e formações do inconsciente', 'IO1dK0N8pbU', '00:20:33', 'Márisson Fraga apresenta a interpretação freudiana dos atos falhos. Nem todo esquecimento ou erro deve ser tomado automaticamente como evidência de um conflito.'],
    ['Enquadre e contrato de trabalho', '9Htr3iGgefk', '00:22:22', 'William Figueiredo discute silêncio, enquadre e pressa por resultados no início da prática. Combinados e responsabilidades devem observar o contexto e as normas aplicáveis.'],
  ],
  // Módulo 5 — Relação analítica e manejo
  [
    ['Transferência', 'kESXXd111h4', '00:27:46', 'Márisson Fraga introduz o texto A dinâmica da transferência, de Freud, e a importância do vínculo na situação analítica.'],
    ['Contratransferência', 'fZlpe76TXjU', '00:22:01', 'A Sociedade Brasileira de Psicanálise Integrativa apresenta transferência e indicações sobre contratransferência em Freud; diferentes escolas ampliaram esse debate.'],
    ['Resistência e processo', 'Nl5l94tMFdw', '00:23:15', 'A Sociedade Brasileira de Psicanálise Integrativa comenta Recordar, repetir e elaborar, articulando repetição e trabalho analítico.'],
    ['Interpretação e intervenções', 'xNqrGVjHB-Q', '00:23:45', 'Christian Dunker discute a interpretação selvagem e os riscos de intervenções precipitadas ou descontextualizadas.'],
    ['Supervisão e cuidado profissional', 'iLzhxk9ZV8U', '00:28:57', 'Uma aula sobre a história e as diferentes formas de supervisão psicanalítica, sua função na formação e os debates entre escolas.'],
  ],
  // Módulo 6 — Escolas clássicas e pós-freudianas
  [
    ['Melanie Klein e relações de objeto', 'qm01k6xmRA8', '00:20:34', 'Lucas Nápoli apresenta a posição esquizoparanoide no modelo de Melanie Klein. Essa posição teórica não equivale a um diagnóstico de esquizofrenia.'],
    ['Anna Freud e defesas', 'tEDRJo1mnH0', '00:28:28', 'Lucas Nápoli discute a identificação com o agressor, associada aos trabalhos de Anna Freud e Ferenczi, nos primeiros dez minutos; depois responde a outras perguntas. Há menção a violência e abuso: a hipótese não deve ser generalizada nem usada para culpabilizar vítimas.'],
    ['Donald Winnicott e ambiente', 'xXNxyiI7jIM', '00:27:53', 'Lucas Nápoli apresenta integração, personalização e realização na obra de Winnicott, considerando o papel do ambiente facilitador.'],
    ['Wilfred Bion e pensamento', 'UK4mF16cE9o', '00:24:16', 'Lucas Nápoli introduz a função alfa de Bion e a elaboração de experiências emocionais. O vídeo inclui divulgação de uma formação.'],
    ['Jacques Lacan e linguagem', 'QzjnPYrUBZg', '00:20:34', 'Nadiá Paulo Ferreira apresenta a formulação lacaniana do inconsciente estruturado como linguagem e o conceito de significante.'],
  ],
  // Módulo 7 — Abordagens modernas e contemporâneas
  [
    ['Psicanálise relacional', 'hF3hPN6iQt0', '00:29:42', 'Hélder Chambel apresenta uma conferência sobre a perspectiva relacional e o lugar do psicoterapeuta. As referências históricas ao trauma devem ser lidas criticamente, sem invalidar relatos de violência.'],
    ['Teoria do apego em diálogo', 'Ijczrfxg29o', '00:24:45', 'Thalita Nobre apresenta a teoria do apego e os vínculos de cuidado. Compare-a criticamente com as tradições psicanalíticas, sem tratar os modelos como equivalentes.'],
    ['Mentalização e compreensão de estados mentais', 'BuFAdnn8f5A', '00:24:19', 'Lucas Nápoli apresenta a mentalização em Peter Fonagy e a capacidade de considerar estados mentais próprios e de outras pessoas.'],
    ['Psicanálise e estudos do trauma', 'JOU8BenttMY', '00:28:51', 'Fábio Belo comenta a segunda parte de Reflexões sobre o trauma, de Ferenczi, com foco em sonhos e simbolização. A leitura histórica é uma perspectiva, não um protocolo clínico ou prova de memórias.'],
    ['Pesquisa e avaliação crítica', 'CZe1Y-4VunA', '00:22:08', 'Christian Dunker apresenta uma perspectiva sobre psicanálise e evidências. Compare os argumentos com pesquisas e revisões independentes, observando seus limites.'],
  ],
  // Módulo 8 — Subjetividade e contextos
  [
    ['Família e laços afetivos', 'wYcX6utYF44', '00:24:18', 'A professora Belinda apresenta a psicanálise dos vínculos e discute memórias e experiências familiares. Um recorte sobre trauma não define todas as famílias ou seus vínculos.'],
    ['Cultura e sociedade', 'sUPV2bMGBwU', '00:22:14', 'Márisson Fraga apresenta o contexto histórico de O mal-estar na civilização, obra de Freud sobre cultura e sociedade.'],
    ['Gênero e diversidade', 'MIWdHiBizWw', '00:29:38', 'Rafael Kalaf Cossi discute diferença sexual e diversidade no canal de Christian Dunker. A escuta deve respeitar identidades e expressões sem patologizar diferenças humanas.'],
    ['Luto e perdas', 'MWR8POslQoY', '00:26:45', 'Saulo Durso Ferreira apresenta Luto e melancolia, de Freud. A leitura teórica não substitui a avaliação individual nem torna luto e depressão equivalentes.'],
    ['Infância e adolescência', 'K_t6GljYeiI', '00:26:10', 'Thalita Nobre aborda o brincar na psicoterapia infantil. O vídeo é voltado à psicologia; testes psicológicos e outras atribuições profissionais exigem habilitação específica.'],
  ],
  // Módulo 9 — Clínica e responsabilidade
  [
    ['Primeiras entrevistas e demanda', '1GukgacEPvA', '00:29:00', 'Lucas Nápoli reúne recomendações para o início da prática, incluindo o acolhimento na primeira sessão. É uma visão geral, a complementar com o estudo das entrevistas e da demanda.'],
    ['Sofrimento psíquico e escuta', 'crkX4HDHCDQ', '00:22:14', 'Larissa Brandão conversa com Suzana de Almeida sobre a escuta psicanalítica e o cuidado com o sofrimento na prática clínica.'],
    ['Risco e encaminhamento', 'RdR3AX7Lr20', '00:27:32', 'Nara Góes, na Ensp/Fiocruz, fala sobre acolhimento e prevenção do suicídio na atenção básica e no CAPS. Tema sensível: o vídeo não substitui protocolos atuais, avaliação especializada ou acionamento da rede de emergência em risco iminente.'],
    ['Sigilo e documentação', '-Fdtd5cdUEI', '00:25:46', 'Maria Emília Pereira Nunes apresenta registros da psicologia em prontuário multiprofissional. É um exemplo situado: regras do CFP não se estendem automaticamente a outras atuações; consulte a legislação, o sigilo e os deveres aplicáveis.'],
    ['Diálogo interdisciplinar', 'RQb8JDsdIUQ', '00:23:05', 'O canal SUAS Conversas discute interdisciplinaridade entre psicologia e serviço social na assistência social. Use o exemplo para refletir sobre papéis, rede e limites de atuação.'],
  ],
  // Módulo 10 — Integração e percurso de formação
  [
    ['Comparando escolas e conceitos', 'H4qKBj6Hucg', '00:30:00', 'O canal EDU GEO 360 GRAUS apresenta um panorama introdutório de escolas e autores psicanalíticos. Compare a classificação e os conceitos com obras e fontes especializadas.'],
    ['Leitura crítica de casos', 'wuORxSY5Gmk', '00:29:53', 'Márisson Fraga comenta o caso histórico Katharina. Leia-o criticamente, considerando o contexto, os limites do relato e a proteção diante de violência.'],
    ['Análise pessoal e supervisão', '1eeHTO-CpYA', '00:26:50', 'O IBCP discute formação e o tripé de estudo teórico, análise pessoal e supervisão. O vídeo apresenta a perspectiva de uma instituição e contém divulgação de seus cursos.'],
    ['Prática ética e seus limites', '3ur83AkDMLw', '00:27:54', 'Luciana Moraes, em palestra da Sobrapsi, reflete sobre ética e escuta na era digital. Complemente com normas de privacidade, responsabilidades legais e limites de atuação.'],
    ['Formação continuada', 'puMbrNWWVgw', '00:28:12', 'Christian Dunker discute a formação em psicanálise e seus percursos. O vídeo apresenta uma perspectiva e inclui promoção; estudo, supervisão e atualização devem continuar após o curso.'],
  ],
];

export const PSYCHOANALYSIS_VIDEO_LESSONS = modules.flatMap((lessons, moduleIndex) => {
  const moduleNumber = moduleIndex + 1;
  return lessons.map(([lessonTitle, videoId, duration, description], lessonIndex) => ({
    apostila_chapter_id: `psicanalise-mod${moduleNumber}`,
    apostila_lesson_id: lessonIndex === 0
      ? `psicanalise-aula${moduleNumber}`
      : `psicanalise-mod${moduleNumber}-aula${lessonIndex + 1}`,
    module_number: moduleNumber,
    title: `Aula ${lessonIndex + 1} — ${lessonTitle}`,
    description,
    lesson_type: 'video_external',
    video_url: `https://www.youtube.com/watch?v=${videoId}`,
    duration,
  }));
});
