// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 2
// ("O Terapeuta em Ação — Presença, Vínculo e Manejo Clínico") do curso
// TC (tcc) — um por aula, alinhados à abordagem temática de cada texto
// em src/lib/apostila/mod2.js (capítulos mod2-a1…mod2-a5).
//
// MESMO PADRÃO do Módulo 1 (src/lib/lessonVideos/mod1.js — os vídeos
// curados lá são fixos e não devem ser alterados): a importação é feita
// pelo botão "Importar vídeos (aulas curadas)" da página Aulas
// (src/pages/Lessons.jsx), que cria os registros RecordedLesson que
// faltam (disponibilidade pública: is_hidden=false) usando o client
// autenticado do app. Idempotente por apostila_lesson_id + course —
// ver buildLessonSeedPayloads (src/lib/lessonVideoImport.js). Quando o
// seed muda, o MESMO botão atualiza as aulas já publicadas cujo vídeo
// publicado difere (buildLessonSeedUpdates — só título/descrição/vídeo/
// thumbnail; ordem e visibilidade continuam como o professor deixou).
//
// PADRÃO DE SELEÇÃO (2026-11): cada vídeo aborda o tema da sua aula, tem
// duração entre 15 e 30 minutos (no máximo), formato de aula (fala
// didática contínua, sem lives com espera antes da aula) e começa no
// assunto quase imediatamente, sem lacunas. Cada URL abaixo foi
// verificada (duração exata, disponibilidade pública e início do
// conteúdo) antes da seleção. Exceções documentadas: a Aula 5 (13:11) —
// é o único vídeo pt-BR de encerramento de processo dentro do padrão
// (todos os demais encontrados têm ≤13 min ou são lives longas).
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE2_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a1',
    module_number: 2,
    title: 'Aula 1 — Escuta Ativa: O Que Fazer Quando o Silêncio é Resistência',
    description:
      'Demonstração prática de manejo de paciente que fala pouco em sessão: roleplay ' +
      'comentado (do curso "O que fazer quando… roleplays de manejo de situações ' +
      'desafiadoras em psicoterapia") mostra, cena a cena, o terapeuta tolerando o ' +
      'silêncio, pontuando a experiência e devolvendo ao paciente a responsabilidade ' +
      'pela fala — a cena clínica que a aula de escuta ativa usa quando o silêncio é ' +
      'resistência. Conteúdo gratuito: "Roleplay de psicoterapia de manejo de paciente ' +
      'que fala pouco em sessão" (YouTube, ~18 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=GNoPywQ7xNQ',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a2',
    module_number: 2,
    title: 'Aula 2 — Gestão da Sua Própria Ansiedade Frente ao Paciente',
    description:
      'Aula aberta (ciclo "Psicanalisando" da SBPI) sobre transferência e ' +
      'contra-transferência em Freud: como os padrões de vínculo do paciente se ' +
      'reencenam na relação com o terapeuta e como o terapeuta lida tecnicamente com ' +
      'as próprias reações (o sinal) — o instrumento que a aula propõe para identificar ' +
      'e gerenciar a própria ansiedade frente ao paciente, sem reagir no automático. ' +
      'Conteúdo gratuito: "Transferência e Contra-Transferência — Freud" (aula da SBPI, ' +
      'YouTube, ~22 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=fZlpe76TXjU',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a3',
    module_number: 2,
    title: 'Aula 3 — Como Criar Segurança Desde a Primeira Frase',
    description:
      'Aula sobre o primeiro contato e a primeira sessão em TCC: estrutura, ' +
      'saudação, clareza de expectativas e clima de confiança construído desde os ' +
      'primeiros minutos — o substrato prático da aula sobre criar segurança desde a ' +
      'primeira frase. Conteúdo gratuito: "Primeiro contato e Primeira sessão da TCC" ' +
      '(Nathalya Psicóloga, YouTube, ~26 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=nrsvyuyyJm8',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a4',
    module_number: 2,
    title: 'Aula 4 — Rupturas na Aliança: Reconhecer o Sinal Invisível e Reparar',
    description:
      'O que fazer quando o paciente se afasta: falta, desistência e abandono da ' +
      'psicoterapia são as rupturas da aliança na sua forma mais visível — o vídeo discute o ' +
      'reconhecimento do sinal e o caminho prático (e ético) de responder à interrupção, o ' +
      'cenário clínico da aula sobre reconhecer e reparar. ' +
      'Conteúdo gratuito: "Falta, desistência e abandono da psicoterapia — o que fazer?" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=4uBnR6UqkGU',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a5',
    module_number: 2,
    title: 'Aula 5 — Encerramento de Sessão e de Processo: Como Terminar Bem',
    description:
      'Dica clínica de como encerrar a psicoterapia de forma saudável: sinais de que ' +
      'o processo chegou ao fim, como conduzir a finalização com o paciente e o que ' +
      'evitar no desfecho — a base prática para a aula sobre encerrar bem tanto a ' +
      'sessão quanto o processo. Conteúdo gratuito: "Como encerrar a psicoterapia de ' +
      'forma saudável? | Acidamente" (YouTube, ~13 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=pk8e9lv24xU',
  },
];
