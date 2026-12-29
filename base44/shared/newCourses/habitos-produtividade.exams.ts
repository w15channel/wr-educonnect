// Provas dos módulos — habitos-produtividade (19 novos cursos, lote 7, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'Qual a diferença entre influenciar e manipular?', o: ['Influenciar inspira boas escolhas; manipular engana para levar vantagem', 'São a mesma coisa', 'Manipular é mais honesto', 'Influenciar é forçar decisões'], c: 0 },
      { q: 'A confiança se constrói com:', o: ['Promessas exageradas', 'Coerência entre o que se diz e o que se faz', 'Silêncio', 'Pressão'], c: 1 },
      { q: 'Liderar pelo exemplo significa:', o: ['Apenas dar ordens', 'Falar mais do que agir', 'Fazer primeiro o que se pede dos outros', 'Evitar responsabilidades'], c: 2 },
      { q: 'O que está ao seu alcance influenciar?', o: ['As decisões dos outros', 'O passado', 'A opinião de todos', 'O que você mostra, propõe e como se comporta'], c: 3 },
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
      { q: 'Escutar de verdade significa:', o: ['Ouvir pensando no que dizer depois', 'Ouvir sem preparar a resposta e confirmar o que entendeu', 'Concordar com tudo', 'Interromper para ajudar'], c: 1 },
      { q: 'Para descobrir o que importa para o outro, é útil:', o: ['Ignorar seus valores', 'Falar sobre si o tempo todo', 'Fazer perguntas abertas e ouvir suas histórias', 'Evitar conversas profundas'], c: 2 },
      { q: 'Empatia prática é:', o: ['Sentir pena sem agir', 'Resolver tudo pelo outro', 'Evitar emoções', 'Colocar-se no lugar do outro e agir com cuidado'], c: 3 },
      { q: 'Falar a língua de cada pessoa é:', o: ['Adaptar a mensagem ao estilo do outro, sem perder a verdade', 'Mudar de opinião sempre', 'Usar palavras difíceis', 'Falar sempre igual'], c: 0 },
      { q: 'Relacionamentos que sustentam são nutridos com:', o: ['Distância total', 'Tempo de qualidade, gratidão e presença', 'Cobranças constantes', 'Interesse só quando precisa'], c: 1 },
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
      { q: 'Histórias que movem pessoas têm:', o: ['Apenas dados e números', 'Frases prontas', 'Emoções, detalhes e estrutura de começo, meio e fim', 'Nenhum sentimento'], c: 2 },
      { q: 'Falar com clareza e simplicidade é:', o: ['Usar termos técnicos sempre', 'Falar muito e rápido', 'Evitar exemplos', 'Uma ideia por vez, palavras do dia a dia e objetivo definido'], c: 3 },
      { q: 'Pedidos bem feitos são:', o: ['Específicos, com porquê e no momento certo', 'Vagos e com cobrança escondida', 'Feitos sem explicação', 'Sempre adiados'], c: 0 },
      { q: 'O timing e o contexto importam porque:', o: ['Nunca mudam o resultado', 'A mesma mensagem pode funcionar ou falhar conforme o momento', 'Só importam no trabalho', 'São irrelevantes'], c: 1 },
      { q: 'Voz e corpo que convencem são:', o: ['Gritos e gestos exagerados', 'Sussurros e postura fechada', 'Tom firme e calmo, olhar e postura aberta', 'Voz monótona'], c: 2 },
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
      { q: 'Influenciar positivamente em família inclui:', o: ['Impor regras sem conversar', 'Ignorar os filhos', 'Criticar em público', 'Dar o exemplo, ouvir com paciência e elogiar o esforço'], c: 3 },
      { q: 'No trabalho, para influenciar bem é importante:', o: ['Preparar ideias, falar com clareza e ouvir os colegas', 'Falar sem escutar', 'Evitar reuniões', 'Criticar sem propor soluções'], c: 0 },
      { q: 'Fortalecer amizades e comunidade é:', o: ['Viver isolado', 'Apoiar projetos, participar de ações e ser confiável', 'Participar só quando precisa', 'Evitar compromissos'], c: 1 },
      { q: 'Usar redes sociais com consciência é:', o: ['Postar sem pensar', 'Comparar-se sempre', 'Compartilhar com propósito e perceber o uso excessivo', 'Usar sem limites'], c: 2 },
      { q: 'Em impasses e discordâncias, é útil:', o: ['Gritar para vencer', 'Fugir da conversa', 'Culpar o outro', 'Ouvir o outro lado e procurar interesses comuns'], c: 3 },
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
      { q: 'Dizer não com respeito é:', o: ['Recusar com humilhação', 'Proteger seus limites com firmeza e gentileza', 'Aceitar tudo', 'Evitar pedidos'], c: 1 },
      { q: 'Ouvir um não com respeito mostra:', o: ['Fraqueza', 'Desinteresse', 'Maturidade e respeito pela liberdade do outro', 'Indiferença'], c: 2 },
      { q: 'Influência que liberta é aquela que:', o: ['Torna o outro dependente', 'Controla decisões', 'Impõe opiniões', 'Fortalece a autonomia do outro'], c: 3 },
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
