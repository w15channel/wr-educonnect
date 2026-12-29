// Provas dos módulos — tecnicas-estudo-aprendizagem (19 novos cursos, lote 7, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'As expressões universais do rosto incluem:', o: ['Alegria, tristeza, raiva, medo, surpresa e nojo', 'Apenas sorriso e choro', 'Somente raiva', 'Nenhuma expressão é universal'], c: 0 },
      { q: 'A postura do dia a dia comunica:', o: ['Nada importante', 'Presença, segurança ou cansaço, antes das palavras', 'Apenas saúde física', 'Somente em apresentações'], c: 1 },
      { q: 'O silêncio nas relações pode ser de:', o: ['Sempre desconforto', 'Apenas falta de assunto', 'Conforto, tensão ou respeito, conforme o contexto', 'Sempre paz'], c: 2 },
      { q: 'Corpo e cultura se relacionam porque:', o: ['Todos os gestos são iguais no mundo', 'Cultura não afeta o corpo', 'Apenas palavras mudam entre culturas', 'Gestos e expressões podem significar coisas diferentes em cada cultura'], c: 3 },
      { q: 'Observar sem julgar é:', o: ['Perceber o que o corpo comunica sem concluir precipitadamente', 'Julgar rapidamente', 'Ignorar as pessoas', 'Observar para criticar'], c: 0 },
    ],
    text: [
      { q: 'Descreva expressões do rosto que observou no dia a dia e o que comunicavam.' },
      { q: 'Analise sua postura e escreva dois ajustes para comunicar mais presença.' },
      { q: 'Relembre silêncios que viveu e identifique o tipo de cada um.' },
      { q: 'Pesquise exemplos de diferenças culturais na comunicação corporal.' },
      { q: 'Pratique observar sem julgar por um dia e relate seu aprendizado.' },
    ],
  },
  {
    choice: [
      { q: 'O sorriso verdadeiro se diferencia do falso porque:', o: ['Usa apenas a boca', 'Envolve os olhos e todo o rosto', 'É sempre maior', 'Não há diferença'], c: 1 },
      { q: 'Os olhos e as sobrancelhas comunicam:', o: ['Nada importante', 'Apenas cansaço', 'Curiosidade, medo, dúvida e surpresa', 'Somente alegria'], c: 2 },
      { q: 'Microexpressões são:', o: ['Expressões longas e estudadas', 'Gestos das mãos', 'Movimentos do corpo', 'Pequenas expressões rápidas que revelam emoções antes das palavras'], c: 3 },
      { q: 'Em fotos e reuniões, o rosto comunica:', o: ['Confiança, cansaço, entusiasmo ou desconforto', 'Nada relevante', 'Apenas idade', 'Somente emoções extremas'], c: 0 },
      { q: 'Exercícios de observação ajudam a:', o: ['Evitar conversas', 'Treinar a percepção de emoções e melhorar a comunicação', 'Julgar as pessoas', 'Isolar-se mais'], c: 1 },
    ],
    text: [
      { q: 'Explique como diferenciar sorrisos verdadeiros e falsos com exemplos.' },
      { q: 'Descreva o que olhos e sobrancelhas comunicam em conversas.' },
      { q: 'Analise uma microexpressão que percebeu e o que pode significar.' },
      { q: 'Observe seu rosto em fotos e escreva o que ele comunica.' },
      { q: 'Monte sua rotina de exercícios de observação para uma semana.' },
    ],
  },
  {
    choice: [
      { q: 'Braços cruzados podem indicar:', o: ['Sempre raiva', 'Sempre abertura', 'Proteção ou conforto, dependendo do contexto', 'Nada'], c: 2 },
      { q: 'A forma de sentar comunica:', o: ['Nada importante', 'Apenas postura física', 'Somente em entrevistas', 'Presença, cansaço ou ansiedade'], c: 3 },
      { q: 'O espaço entre as pessoas varia conforme:', o: ['O tipo de relação e a cultura', 'O horário do dia', 'A roupa usada', 'Nada'], c: 0 },
      { q: 'Um cumprimento com presença inclui:', o: ['Pressa e distração', 'Olhar nos olhos, sorriso sincero e palavras de carinho', 'Silêncio total', 'Apenas acenar'], c: 1 },
      { q: 'Gestos que atrapalham a mensagem são:', o: ['Gestos naturais que apoiam as palavras', 'Mãos em repouso', 'Mexer no celular, apontar o dedo e gesticular em excesso', 'Olhar tranquilo'], c: 2 },
    ],
    text: [
      { q: 'Observe braços e mãos em conversas e descreva o que percebeu.' },
      { q: 'Analise como você se senta e escreva uma postura mais presente.' },
      { q: 'Explique como respeitar o espaço físico do outro em diferentes contextos.' },
      { q: 'Pratique cumprimentar com presença e relate as reações.' },
      { q: 'Identifique gestos que atrapalham sua mensagem e monte um plano de ajuste.' },
    ],
  },
  {
    choice: [
      { q: 'O corpo no trabalho comunica:', o: ['Nada relevante', 'Apenas produtividade', 'Somente nas apresentações', 'Postura em reuniões, sinais de cansaço e entusiasmo'], c: 3 },
      { q: 'Nos relacionamentos, o corpo expressa:', o: ['Carinho, tensão ou afastamento', 'Apenas palavras', 'Nada importante', 'Somente emoções negativas'], c: 0 },
      { q: 'Sinais de desconforto ou possível mentira:', o: ['Provam mentira sempre', 'Mostram tensão, mas não provam mentira', 'Devem ser ignorados', 'São sempre falsos'], c: 1 },
      { q: 'Quando o corpo contradiz as palavras, é útil:', o: ['Acusar imediatamente', 'Ignorar a contradição', 'Perguntar com gentileza e criar espaço para falar', 'Encerrar a relação'], c: 2 },
      { q: 'Ler pessoas com respeito e discrição é:', o: ['Usar o que percebe para manipular', 'Invadir a privacidade', 'Julgar publicamente', 'Observar sem expor e usar a leitura para ajudar'], c: 3 },
    ],
    text: [
      { q: 'Descreva o que os corpos comunicam em situações de trabalho.' },
      { q: 'Analise o que o corpo comunica em seus relacionamentos.' },
      { q: 'Explique como agir com respeito ao perceber sinais de desconforto.' },
      { q: 'Escreva como abordar com cuidado quando o corpo contradiz as palavras.' },
      { q: 'Monte seu código pessoal de observação respeitosa das pessoas.' },
    ],
  },
  {
    choice: [
      { q: 'Ter presença significa:', o: ['Transmitir segurança e calma, fazendo as pessoas se sentirem vistas', 'Falar mais alto', 'Ser o centro de tudo', 'Usar roupas chamativas'], c: 0 },
      { q: 'Harmonizar olhar, voz e postura resulta em:', o: ['Mensagem confusa', 'Comunicação forte e natural que transmite confiança', 'Distanciamento', 'Insegurança'], c: 1 },
      { q: 'Em apresentações, o corpo deve:', o: ['Ficar imóvel e rígido', 'Gesticular em excesso', 'Mover-se com propósito e apoiar as palavras com gestos', 'Evitar olhar a plateia'], c: 2 },
      { q: 'Na câmera e no celular, é importante:', o: ['Falar sem olhar', 'Ignorar a imagem', 'Usar sempre fundo distraído', 'Olhar para a lente, cuidar da iluminação e da postura'], c: 3 },
      { q: 'Praticar todos os dias é importante porque:', o: ['A comunicação corporal se aprimora com a prática constante', 'Basta estudar uma vez', 'A prática não muda nada', 'Só é útil para profissionais'], c: 0 },
    ],
    text: [
      { q: 'Descreva pessoas com presença que você conhece e o que fazem de diferente.' },
      { q: 'Grave-se falando e analise seu olhar, voz e postura.' },
      { q: 'Monte uma apresentação curta e pratique com atenção ao corpo.' },
      { q: 'Pratique comunicar-se pela câmera e descreva seus ajustes.' },
      { q: 'Monte sua rotina diária de prática da comunicação corporal.' },
    ],
  },
];
