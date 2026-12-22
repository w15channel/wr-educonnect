// Provas dos módulos — habitos-produtividade (19 novos cursos, lote 7, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'Qual a diferença entre influenciar e manipular?', o: ['Influenciar inspira boas escolhas; manipular engana para levar vantagem', 'São a mesma coisa', 'Manipular é mais honesto', 'Influenciar é forçar decisões'], c: 0 },
      { q: 'A confiança se constrói com:', o: ['Coerência entre o que se diz e o que se faz', 'Promessas exageradas', 'Silêncio', 'Pressão'], c: 0 },
      { q: 'Liderar pelo exemplo significa:', o: ['Fazer primeiro o que se pede dos outros', 'Apenas dar ordens', 'Falar mais do que agir', 'Evitar responsabilidades'], c: 0 },
      { q: 'O que está ao seu alcance influenciar?', o: ['O que você mostra, propõe e como se comporta', 'As decisões dos outros', 'O passado', 'A opinião de todos'], c: 0 },
      { q: 'Influenciar com ética é:', o: ['Respeitar a liberdade do outro e buscar o bem comum', 'Explorar fraquezas alheias', 'Vencer a qualquer custo', 'Esconder a verdade'], c: 0 },
    ],
    text: [
      { q: 'Explique com suas palavras a diferença entre influenciar e manipular.' },
      { q: 'Descreva como a confiança se constrói e como pode ser perdida.' },
      { q: 'Escolha três comportamentos para liderar pelo exemplo e justifique.' },
      { q: 'Analise o que está e o que não está ao seu alcance influenciar.' },
      { q: 'Escreva cinco princípios de influência ética para sua vida.' },
    ],
  },
  {
    choice: [
      { q: 'Escutar de verdade significa:', o: ['Ouvir sem preparar a resposta e confirmar o que entendeu', 'Ouvir pensando no que dizer depois', 'Concordar com tudo', 'Interromper para ajudar'], c: 0 },
      { q: 'Para descobrir o que importa para o outro, é útil:', o: ['Fazer perguntas abertas e ouvir suas histórias', 'Ignorar seus valores', 'Falar sobre si o tempo todo', 'Evitar conversas profundas'], c: 0 },
      { q: 'Empatia prática é:', o: ['Colocar-se no lugar do outro e agir com cuidado', 'Sentir pena sem agir', 'Resolver tudo pelo outro', 'Evitar emoções'], c: 0 },
      { q: 'Falar a língua de cada pessoa é:', o: ['Adaptar a mensagem ao estilo do outro, sem perder a verdade', 'Mudar de opinião sempre', 'Usar palavras difíceis', 'Falar sempre igual'], c: 0 },
      { q: 'Relacionamentos que sustentam são nutridos com:', o: ['Tempo de qualidade, gratidão e presença', 'Distância total', 'Cobranças constantes', 'Interesse só quando precisa'], c: 0 },
    ],
    text: [
      { q: 'Descreva uma experiência de escutar de verdade e o que aprendeu.' },
      { q: 'Analise o que três pessoas importantes para você valorizam.' },
      { q: 'Pratique três atitudes de empatia e relate como foram recebidas.' },
      { q: 'Explique como adaptar uma mesma mensagem para três pessoas diferentes.' },
      { q: 'Monte um plano de cuidado com seus relacionamentos para o próximo mês.' },
    ],
  },
  {
    choice: [
      { q: 'Histórias que movem pessoas têm:', o: ['Emoções, detalhes e estrutura de começo, meio e fim', 'Apenas dados e números', 'Frases prontas', 'Nenhum sentimento'], c: 0 },
      { q: 'Falar com clareza e simplicidade é:', o: ['Uma ideia por vez, palavras do dia a dia e objetivo definido', 'Usar termos técnicos sempre', 'Falar muito e rápido', 'Evitar exemplos'], c: 0 },
      { q: 'Pedidos bem feitos são:', o: ['Específicos, com porquê e no momento certo', 'Vagos e com cobrança escondida', 'Feitos sem explicação', 'Sempre adiados'], c: 0 },
      { q: 'O timing e o contexto importam porque:', o: ['A mesma mensagem pode funcionar ou falhar conforme o momento', 'Nunca mudam o resultado', 'Só importam no trabalho', 'São irrelevantes'], c: 0 },
      { q: 'Voz e corpo que convencem são:', o: ['Tom firme e calmo, olhar e postura aberta', 'Gritos e gestos exagerados', 'Sussurros e postura fechada', 'Voz monótona'], c: 0 },
    ],
    text: [
      { q: 'Conte uma história real sua que pode mover outras pessoas.' },
      { q: 'Escreva uma mensagem importante com clareza e simplicidade.' },
      { q: 'Monte três pedidos bem feitos que você precisa fazer.' },
      { q: 'Analise situações em que o timing influenciou o resultado de uma conversa.' },
      { q: 'Grave-se falando e descreva dois ajustes de voz e corpo para praticar.' },
    ],
  },
  {
    choice: [
      { q: 'Influenciar positivamente em família inclui:', o: ['Dar o exemplo, ouvir com paciência e elogiar o esforço', 'Impor regras sem conversar', 'Ignorar os filhos', 'Criticar em público'], c: 0 },
      { q: 'No trabalho, para influenciar bem é importante:', o: ['Preparar ideias, falar com clareza e ouvir os colegas', 'Falar sem escutar', 'Evitar reuniões', 'Criticar sem propor soluções'], c: 0 },
      { q: 'Fortalecer amizades e comunidade é:', o: ['Apoiar projetos, participar de ações e ser confiável', 'Viver isolado', 'Participar só quando precisa', 'Evitar compromissos'], c: 0 },
      { q: 'Usar redes sociais com consciência é:', o: ['Compartilhar com propósito e perceber o uso excessivo', 'Postar sem pensar', 'Comparar-se sempre', 'Usar sem limites'], c: 0 },
      { q: 'Em impasses e discordâncias, é útil:', o: ['Ouvir o outro lado e procurar interesses comuns', 'Gritar para vencer', 'Fugir da conversa', 'Culpar o outro'], c: 0 },
    ],
    text: [
      { q: 'Descreva três atitudes de influência positiva para praticar em família.' },
      { q: 'Monte sua estratégia para expor ideias em reuniões com segurança.' },
      { q: 'Escolha uma ação comunitária para participar e planeje sua contribuição.' },
      { q: 'Analise seu uso das redes sociais e escreva três ajustes saudáveis.' },
      { q: 'Escreva frases para desarmar tensões em uma discordância real.' },
    ],
  },
  {
    choice: [
      { q: 'A diferença entre pressão e persuasão é:', o: ['Pressão força com medo; persuasão respeita a liberdade', 'São sinônimos', 'Pressão é mais honesta', 'Persuasão ignora o outro'], c: 0 },
      { q: 'Dizer não com respeito é:', o: ['Proteger seus limites com firmeza e gentileza', 'Recusar com humilhação', 'Aceitar tudo', 'Evitar pedidos'], c: 0 },
      { q: 'Ouvir um não com respeito mostra:', o: ['Maturidade e respeito pela liberdade do outro', 'Fraqueza', 'Desinteresse', 'Indiferença'], c: 0 },
      { q: 'Influência que liberta é aquela que:', o: ['Fortalece a autonomia do outro', 'Torna o outro dependente', 'Controla decisões', 'Impõe opiniões'], c: 0 },
      { q: 'Para perceber quando você é influenciado, é útil:', o: ['Parar para pensar e checar informações antes de decidir', 'Seguir sempre a maioria', 'Decidir sem refletir', 'Ignorar seu instinto'], c: 0 },
    ],
    text: [
      { q: 'Explique a diferença entre pressão e persuasão com exemplos.' },
      { q: 'Monte frases para dizer não e para ouvir um não com respeito.' },
      { q: 'Descreva atitudes de influência que libertam e fortalecem o outro.' },
      { q: 'Analise decisões recentes suas e o que as influenciou.' },
      { q: 'Monte um plano para fortalecer sua marca pessoal com autenticidade.' },
    ],
  },
];
