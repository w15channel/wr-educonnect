// Provas dos módulos — comunicacao-assertiva (19 novos cursos, lote 7, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'A comunicação envolve além das palavras:', o: ['Tom de voz, expressões, postura e silêncio', 'Apenas o que é dito', 'Somente gestos', 'Apenas mensagens escritas'], c: 0 },
      { q: 'O estilo de comunicação assertivo é:', o: ['Calar sempre para evitar conflito', 'Dizer o que pensa com respeito', 'Impor opiniões com força', 'Evitar toda conversa'], c: 1 },
      { q: 'Escutar para entender significa:', o: ['Ouvir para responder rápido', 'Concordar com tudo', 'Prestar atenção total e confirmar o que entendeu', 'Interromper quando discorda'], c: 2 },
      { q: 'Quando as emoções tomam conta da conversa, é útil:', o: ['Falar mais alto', 'Ignorar o que sente', 'Culpar o outro', 'Fazer pausas e respirar antes de falar'], c: 3 },
      { q: 'A autoconsciência na comunicação ajuda a:', o: ['Conhecer gatilhos, valores e dificuldades para falar melhor', 'Evitar conversas difíceis', 'Falar sem pensar', 'Impor sua opinião'], c: 0 },
    ],
    text: [
      { q: 'Analise uma conversa recente e o que foi comunicado além das palavras.' },
      { q: 'Identifique seu estilo de comunicação mais comum e onde quer ser mais assertivo.' },
      { q: 'Descreva uma experiência de escutar para entender e o que aprendeu.' },
      { q: 'Escreva estratégias para se acalmar antes de conversar sobre assuntos delicados.' },
      { q: 'Monte um diário de conversas com seus padrões de comunicação.' },
    ],
  },
  {
    choice: [
      { q: 'Falar o que pensa com respeito inclui:', o: ['Generalizar sempre', 'Usar frases com eu e evitar acusações', 'Usar ironia', 'Calar o que sente'], c: 1 },
      { q: 'Pedir o que precisa com clareza é:', o: ['Esperar que os outros adivinhem', 'Pedir com cobrança', 'Ser específico, explicar o porquê e agradecer', 'Nunca pedir nada'], c: 2 },
      { q: 'Dizer não de forma firme e gentil é:', o: ['Recusar com raiva', 'Aceitar para agradar', 'Evitar o assunto', 'Ser claro, não se justificar demais e manter a decisão'], c: 3 },
      { q: 'Elogiar e agradecer com sinceridade:', o: ['Fortalece vínculos e melhora o clima ao redor', 'Não faz diferença', 'É sinal de fraqueza', 'Deve ser evitado'], c: 0 },
      { q: 'A assertividade em diferentes contextos é:', o: ['Falar igual em todo lugar', 'Manter respeito e verdade em qualquer situação', 'Mudar de opinião sempre', 'Ser agressivo no trabalho'], c: 1 },
    ],
    text: [
      { q: 'Escreva três frases assertivas para situações em que você costuma se calar.' },
      { q: 'Monte três pedidos claros que você precisa fazer no dia a dia.' },
      { q: 'Escreva cinco frases para dizer não com respeito e firmeza.' },
      { q: 'Pratique cinco elogios sinceros e relate as reações das pessoas.' },
      { q: 'Analise como você se comunica em casa, no trabalho e com amigos.' },
    ],
  },
  {
    choice: [
      { q: 'Um conflito bem conduzido é:', o: ['Uma briga para vencer', 'Algo sempre negativo', 'Uma oportunidade de entender e construir acordos', 'Para ser evitado sempre'], c: 2 },
      { q: 'A desescalada de um conflito inclui:', o: ['Gritar para dominar', 'Ignorar o outro', 'Aumentar a tensão', 'Respirar, baixar o tom e pedir tempo quando necessário'], c: 3 },
      { q: 'Enxergar perspectivas e interesses é:', o: ['Entender o que cada pessoa realmente precisa', 'Insistir na sua posição', 'Não ouvir o outro', 'Evitar o assunto'], c: 0 },
      { q: 'Um bom acordo é aquele que:', o: ['Beneficia apenas um lado', 'Não tem perdedores e funciona na prática', 'Não precisa ser cumprido', 'Evita qualquer concessão'], c: 1 },
      { q: 'Quando a conversa trava, é útil:', o: ['Continuar forçando', 'Culpar o outro', 'Reconhecer o impasse e propor uma pausa', 'Nunca mais tentar'], c: 2 },
    ],
    text: [
      { q: 'Explique a diferença entre conflito e briga com exemplos.' },
      { q: 'Monte seu kit de calma para momentos de tensão.' },
      { q: 'Analise um conflito real escrevendo os dois lados com honestidade.' },
      { q: 'Escreva três propostas de acordo para um conflito pendente.' },
      { q: 'Monte frases para reabrir uma conversa que travou.' },
    ],
  },
  {
    choice: [
      { q: 'Ao receber críticas, é útil:', o: ['Responder na hora com raiva', 'Aceitar tudo sem pensar', 'Ignorar sempre', 'Escutar sem se defender e separar o útil do que é maldade'], c: 3 },
      { q: 'Para lidar com pessoas dominadoras, é importante:', o: ['Manter a calma e estabelecer limites claros', 'Gritar mais alto', 'Aceitar tudo', 'Evitar toda relação'], c: 0 },
      { q: 'A comunicação com crianças e adolescentes deve ter:', o: ['Ordens sem explicação', 'Palavras adequadas, escuta e limites com carinho', 'Silêncio total', 'Cobranças constantes'], c: 1 },
      { q: 'Em reuniões e feedbacks no trabalho, é importante:', o: ['Evitar participar', 'Criticar sem propor', 'Falar com clareza e receber feedbacks sem se desmontar', 'Falar sem ouvir'], c: 2 },
      { q: 'Para se cuidar em ambientes tóxicos, é útil:', o: ['Absorver tudo em silêncio', 'Isolar-se de todos', 'Ignorar seus sentimentos', 'Estabelecer limites e fortalecer sua rede de apoio'], c: 3 },
    ],
    text: [
      { q: 'Escreva frases para responder críticas com dignidade e equilíbrio.' },
      { q: 'Monte respostas curtas e firmes para situações com pessoas dominadoras.' },
      { q: 'Escreva frases para se comunicar com crianças e adolescentes com respeito.' },
      { q: 'Analise uma reunião e escreva como participar melhor.' },
      { q: 'Monte um plano de proteção emocional para ambientes difíceis.' },
    ],
  },
  {
    choice: [
      { q: 'A linguagem corporal inclui:', o: ['Postura, olhar, gestos e expressões', 'Apenas palavras', 'Somente a roupa', 'Apenas o tom de voz'], c: 0 },
      { q: 'Na comunicação digital, é importante:', o: ['Enviar sem pensar', 'Clareza, tom respeitoso e revisão antes de enviar', 'Usar apenas áudios', 'Evitar qualquer formalidade'], c: 1 },
      { q: 'Unir empatia e asserção é:', o: ['Calar para não magoar', 'Impor sem ouvir', 'Entender o outro e dizer o que precisa com respeito', 'Evitar conversas difíceis'], c: 2 },
      { q: 'Praticar em situações reais é importante porque:', o: ['Basta ler sobre o assunto', 'A prática não faz diferença', 'Só é útil no trabalho', 'Comunicação assertiva se aprende fazendo'], c: 3 },
      { q: 'Um plano de comunicação inclui:', o: ['Pontos fortes, dificuldades, metas e formas de praticar', 'Apenas teoria', 'Somente críticas a si', 'Nenhum objetivo'], c: 0 },
    ],
    text: [
      { q: 'Analise sua linguagem corporal em conversas e escreva dois ajustes.' },
      { q: 'Monte modelos de mensagem para pedidos, agradecimentos e discordâncias.' },
      { q: 'Escreva frases que unam empatia e asserção em situações difíceis.' },
      { q: 'Monte seu diário de prática de comunicação assertiva por uma semana.' },
      { q: 'Escreva seu plano pessoal de comunicação para os próximos meses.' },
    ],
  },
];
