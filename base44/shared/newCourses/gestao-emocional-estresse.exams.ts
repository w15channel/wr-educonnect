// Provas dos módulos — gestao-emocional-estresse (19 novos cursos, lote 7, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'O que caracteriza um vínculo saudável?', o: ['Respeito, confiança e liberdade de ser quem se é', 'Controle e cobrança constante', 'Silêncio sobre tudo', 'Dependência total do outro'], c: 0 },
      { q: 'Como os desgastes costumam começar nas relações?', o: ['Com pequenos descuidos repetidos que se acumulam', 'Sempre de uma vez, com uma briga grande', 'Apenas quando há traição', 'Só em relações distantes'], c: 0 },
      { q: 'Assumir sua parte em uma dificuldade significa:', o: ['Reconhecer seu erro sem se culpar por tudo', 'Aceitar toda a culpa', 'Não olhar para si', 'Esperar o outro mudar primeiro'], c: 0 },
      { q: 'Qual frase comunica melhor em vez de você nunca me ajuda?', o: ['Eu me sinto sobrecarregado e preciso de ajuda', 'Você é sempre irresponsável', 'Ninguém nesta casa faz nada', 'Está tudo bem, eu faço sozinho'], c: 0 },
      { q: 'O que dá para começar a mudar agora nas relações?', o: ['Atitudes pequenas que dependem de você', 'A personalidade do outro', 'O passado que já aconteceu', 'A opinião de outras pessoas'], c: 0 },
    ],
    text: [
      { q: 'Descreva um vínculo saudável da sua vida e o que faz ele funcionar.' },
      { q: 'Relembre um desgaste que cresceu aos poucos e o que poderia ter sido feito antes.' },
      { q: 'Escreva sua parte em uma dificuldade relacional, sem culpa e sem fugir da responsabilidade.' },
      { q: 'Reescreva uma frase que machuca em uma frase que cura e explique a diferença.' },
      { q: 'Liste três atitudes possíveis para mudar agora nas suas relações.' },
    ],
  },
  {
    choice: [
      { q: 'O que significa reconhecer o estrago feito em uma relação?', o: ['Olhar com honestidade o que aconteceu e como cada um se sentiu', 'Esquecer o que passou rapidamente', 'Culpar apenas o outro', 'Fingir que nada aconteceu'], c: 0 },
      { q: 'Uma conversa de reparação deve começar com:', o: ['Frases que falam do que você sentiu e precisa', 'Acusações sobre o que o outro fez', 'Silêncio e distância', 'Ameaças veladas'], c: 0 },
      { q: 'Um pedido de desculpas de verdade inclui:', o: ['Reconhecer o erro e se comprometer a mudar', 'Desculpas que culpam o outro', 'Minimizar o que aconteceu', 'Esperar tudo passar sozinho'], c: 0 },
      { q: 'Perdoar sem se expor significa:', o: ['Soltar o peso da raiva sem se colocar em risco', 'Voltar para a situação de risco', 'Dizer que está tudo bem', 'Nunca mais falar com ninguém'], c: 0 },
      { q: 'Pequenos gestos que reconstruem a confiança são:', o: ['Elogios sinceros, presença e ajuda sem pedir', 'Promessas impossíveis', 'Presentes caros todo mês', 'Silêncio total'], c: 0 },
    ],
    text: [
      { q: 'Reconheça com honestidade uma situação em que uma relação foi desgastada.' },
      { q: 'Monte um roteiro para uma conversa de reparação, com frases suas.' },
      { q: 'Escreva um pedido de desculpas sincero para uma situação real.' },
      { q: 'Explique como perdoar sem se expor a novas machucadas.' },
      { q: 'Liste pequenos gestos para reconstruir uma relação e como praticá-los.' },
    ],
  },
  {
    choice: [
      { q: 'Qual é um sinal de alerta em uma relação destrutiva?', o: ['Controle excessivo e isolamento de amigos e família', 'Conversas honestas', 'Respeito aos limites', 'Espaço para cada um'], c: 0 },
      { q: 'A manipulação emocional aparece quando:', o: ['Há chantagens, culpa como arma e ameaças veladas', 'As pessoas conversam com calma', 'Existem acordos claros', 'Há apoio mútuo'], c: 0 },
      { q: 'A dependência emocional é quando:', o: ['Sua felicidade depende inteiramente do outro', 'Você tem seus próprios planos', 'Você respeita seus limites', 'Você mantém amizades'], c: 0 },
      { q: 'A culpa manipuladora serve para:', o: ['Imobilizar a pessoa e mantê-la presa', 'Promover reparação verdadeira', 'Construir relações saudáveis', 'Ajudar na comunicação'], c: 0 },
      { q: 'Quando é importante buscar ajuda?', o: ['Quando há medo, violência ou ameaças repetidas', 'Somente quando tudo está resolvido', 'Nunca é necessário', 'Apenas para celebrar conquistas'], c: 0 },
    ],
    text: [
      { q: 'Liste sinais de alerta de uma relação destrutiva e explique cada um.' },
      { q: 'Descreva como aparecem controle, medo e manipulação e o que fazer ao perceber.' },
      { q: 'Analise sinais de dependência emocional e escreva passos para construir autonomia.' },
      { q: 'Diferencie culpa justa de culpa manipuladora com exemplos.' },
      { q: 'Monte um plano de busca de ajuda para situações de risco.' },
    ],
  },
  {
    choice: [
      { q: 'Um plano de saída segura inclui:', o: ['Documentos, dinheiro reservado, contatos e lugar seguro', 'Apenas esperar a situação melhorar', 'Confrontar sem planejamento', 'Depender só da sorte'], c: 0 },
      { q: 'Construir rede de apoio significa:', o: ['Ter pessoas e serviços de confiança para pedir ajuda', 'Isolar-se de todos', 'Resolver tudo sozinho', 'Evitar qualquer vínculo'], c: 0 },
      { q: 'No recomeço depois de uma ruptura, é natural sentir:', o: ['Vergonha, medo e dúvida, que passam com o tempo', 'Apenas alegria imediata', 'Nada, tudo é fácil', 'Raiva permanente'], c: 0 },
      { q: 'O cuidado consigo depois da ruptura inclui:', o: ['Rotina de sono, alimentação, apoio e tempo para sentir', 'Decisões grandes imediatas', 'Evitar todas as pessoas', 'Trabalhar sem descanso'], c: 0 },
      { q: 'Para proteger crianças em conflitos familiares, é importante:', o: ['Não usá-las como mensageiras e garantir rotina e afeto', 'Usá-las para levar recados', 'Esconder tudo sem explicar', 'Culpar um dos pais'], c: 0 },
    ],
    text: [
      { q: 'Monte um plano de saída segura para uma situação de risco.' },
      { q: 'Mapeie sua rede de apoio e como pedir ajuda sem vergonha.' },
      { q: 'Escreva verdades sobre si para lembrar nos dias difíceis de um recomeço.' },
      { q: 'Elabore um plano de cuidado consigo depois de uma ruptura.' },
      { q: 'Explique como proteger crianças e adolescentes em meio a conflitos.' },
    ],
  },
  {
    choice: [
      { q: 'A base de todo vínculo saudável é:', o: ['O respeito mútuo', 'O medo de perder o outro', 'A posse', 'A indiferença'], c: 0 },
      { q: 'Estabelecer limites saudáveis significa:', o: ['Dizer o que aceita e o que não aceita, com clareza', 'Impor vontades sem ouvir', 'Aceitar tudo para agradar', 'Cortar todos os laços'], c: 0 },
      { q: 'A comunicação honesta no dia a dia inclui:', o: ['Dizer o que sente com respeito e ouvir sem interromper', 'Evitar assuntos difíceis', 'Falar pelas costas', 'Usar ironias'], c: 0 },
      { q: 'Amizades e comunidade são importantes porque:', o: ['Oferecem apoio, troca e momentos de celebração', 'Substituem toda a família', 'São apenas para diversão', 'Não fazem diferença'], c: 0 },
      { q: 'Escolher bem as companhias é procurar pessoas que:', o: ['Respeitam, inspiram e crescem junto', 'Critican constantemente', 'Drenam sua energia', 'Te puxam para trás'], c: 0 },
    ],
    text: [
      { q: 'Explique como o respeito se constrói no dia a dia nas relações.' },
      { q: 'Escreva frases para estabelecer limites claros e firmes.' },
      { q: 'Monte um roteiro para uma conversa honesta que você vem adiando.' },
      { q: 'Descreva como fortalecer suas amizades e participação na comunidade.' },
      { q: 'Escreva o que você procura em uma boa companhia e o que oferece.' },
    ],
  },
];
