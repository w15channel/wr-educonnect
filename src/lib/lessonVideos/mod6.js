// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 6
// ("Vícios e Compulsões — Clínica do Comportamento Repetido") do curso TC
// (tcc) — um por aula, alinhados à abordagem temática de cada texto em
// src/lib/apostila/mod6.js (capítulos mod6-a1…mod6-a5).
//
// MESMO PADRÃO dos Módulos 1, 2, 3 e 4 (src/lib/lessonVideos/mod1.js,
// mod2.js, mod3.js e mod4.js — os vídeos curados neles são fixos e não
// devem ser alterados): a importação é feita pelo botão "Importar vídeos
// (aulas curadas)" da página Aulas (src/pages/Lessons.jsx), que cria os
// registros RecordedLesson que faltam (disponibilidade pública:
// is_hidden=false) usando o client autenticado do app. Idempotente por
// apostila_lesson_id + course — ver buildLessonSeedPayloads
// (src/lib/lessonVideoImport.js). Quando o seed muda, o MESMO botão
// atualiza as aulas já publicadas cujo vídeo publicado difere
// (buildLessonSeedUpdates — só título/descrição/vídeo/thumbnail; ordem e
// visibilidade continuam como o professor deixou).
//
// PADRÃO DE SELEÇÃO (2026-11): cada vídeo aborda o tema da sua aula, tem
// duração entre 15 e 30 minutos (no máximo), formato de aula (fala
// didática contínua, sem lives com espera antes da aula) e começa no
// assunto quase imediatamente, sem lacunas. Cada URL abaixo foi verificada
// (duração exata, disponibilidade pública e início do conteúdo) antes da
// seleção. As 5 aulas atingem o padrão completo, sem exceções.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE6_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod6',
    apostila_lesson_id: 'mod6-a1',
    module_number: 6,
    title: 'Aula 1 — O Que Sustenta o Vício: A Lógica por Trás da Repetição',
    description:
      'Aula da série de neuropsicologia sobre dependência química: o que ' +
      'acontece no cérebro (via mesolímbica, dopamina, tolerância, reforço ' +
      'negativo) e por que é tão difícil parar — a lógica por trás da ' +
      'repetição que a aula propõe como solução para uma dor, e não como ' +
      'fraqueza de caráter. Conteúdo gratuito: "Dependência Química: O Que ' +
      'Acontece no Cérebro e Por Que é Tão Difícil de Parar? (Aula 19)" (Psi ' +
      'em Áudio, YouTube, ~28 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=oMGUcOxc2uM',
  },
  {
    apostila_chapter_id: 'mod6',
    apostila_lesson_id: 'mod6-a2',
    module_number: 6,
    title: 'Aula 2 — Mapeando Gatilhos: O Protocolo que Você Usa na Segunda Sessão',
    description:
      'O psicólogo Mário Pacheco (adicto em recuperação) enumera os gatilhos da ' +
      'dependência química e o protocolo prático para evitá-los — o ' +
      'mapeamento de gatilhos que a aula instala como primeiro trabalho ' +
      'concreto, já na segunda sessão. Conteúdo gratuito: "COMO EVITAR OS ' +
      'GATILHOS DA DEPENDÊNCIA QUÍMICA | APRENDA COM O PSICÓLOGO MÁRIO ' +
      'PACHECO, ADICTO" (YouTube, ~17 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=iyhIlnllbk4',
  },
  {
    apostila_chapter_id: 'mod6',
    apostila_lesson_id: 'mod6-a3',
    module_number: 6,
    title: 'Aula 3 — Recaída Não É Fracasso — Como Usar Como Dado Clínico',
    description:
      'Ao vivo com o psicólogo André Nunes (CRP/SP, 20+ anos em recuperação de ' +
      'dependentes químicos): quais sinais apontam recaída após a saída da ' +
      'clínica e como recebê-los — a recaída como parte do processo, tratada ' +
      'como dado clínico, exatamente o enquadre da aula. Conteúdo gratuito: ' +
      '"QUAIS SÃO OS SINAIS DE RECAÍDA, APÓS A SAÍDA DA CLÍNICA DE ' +
      'RECUPERAÇÃO? | CAFÉ COM ANDRÉ #916" (André Nunes Psicólogo, YouTube, ' +
      '~25 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=vxzOqOOc3mc',
  },
  {
    apostila_chapter_id: 'mod6',
    apostila_lesson_id: 'mod6-a4',
    module_number: 6,
    title: 'Aula 4 — Compulsão Alimentar e Corpo: Trabalho Integrado',
    description:
      'A psicóloga Cíntia Seabra (especialista em compulsão alimentar, 30+ ' +
      'anos de clínica) apresenta 10 passos para vencer a compulsão: a relação ' +
      'comida-emoção, o papel da vergonha no ciclo e as estratégias de controle ' +
      '— o trabalho integrado de corpo e emoção que a aula ensina. Conteúdo ' +
      'gratuito: "Psicóloga revela 10 passos para vencer a compulsão ' +
      'alimentar | CINTIA SEABRA" (YouTube, ~18 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=7FFDzyXBzvc',
  },
  {
    apostila_chapter_id: 'mod6',
    apostila_lesson_id: 'mod6-a5',
    module_number: 6,
    title: 'Aula 5 — Construindo a Vida que Compete com o Vício',
    description:
      'O neurocientista Eslen Delanogare explica, pela ciência do circuito de ' +
      'recompensa, como trocar vícios ruins por vícios saudáveis: o vazio que o ' +
      'vício preenchia precisa de outra coisa, e a vida que compete com o vício ' +
      'é construída com atividades que recompensam de verdade — o objetivo ' +
      'final da aula. Conteúdo gratuito: "COMO TROCAR VÍCIOS RUINS POR VÍCIOS ' +
      'SAUDÁVEIS" (Eslen Delanogare, YouTube, ~23 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=MMvc3esvCRI',
  },
];
