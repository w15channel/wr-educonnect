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
// ver buildLessonSeedPayloads (src/lib/lessonVideoImport.js).
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula.

export const MODULE2_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a1',
    module_number: 2,
    title: 'Aula 1 — Escuta Ativa: O Que Fazer Quando o Silêncio é Resistência',
    description:
      'O silêncio do paciente em psicoterapia: a experiência do supervisor clínico ' +
      'Sylvério Karwowski sobre o temor (do terapeuta) ao silêncio do paciente — quando o ' +
      'silêncio é resistência, o que manter, o que tolerar e como seguir escutando sem ' +
      'preencher o vazio. Conteúdo gratuito: "O silêncio do paciente em psicoterapia" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=ty0V3-qSf_E',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a2',
    module_number: 2,
    title: 'Aula 2 — Gestão da Sua Própria Ansiedade Frente ao Paciente',
    description:
      'A ansiedade do terapeuta frente ao paciente é lida tecnicamente pela dinâmica de ' +
      'transferência e contratransferência: este vídeo-aula ensina a identificar as próprias ' +
      'reações (o sinal) e a manejá-las na prática clínica — o instrumento de gestão que a ' +
      'aula propõe para não reagir no automático. ' +
      'Conteúdo gratuito: "Transferência e Contratransferência — Como Identificar e Manejar" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=PoWbEcS2ya4',
  },
  {
    apostila_chapter_id: 'mod2',
    apostila_lesson_id: 'mod2-a3',
    module_number: 2,
    title: 'Aula 3 — Como Criar Segurança Desde a Primeira Frase',
    description:
      'Segurança é construída desde o primeiro minuto: o vídeo traz 3 dicas práticas para ' +
      'enriquecer a aliança terapêutica com o paciente logo nos primeiros 15 minutos — postura, ' +
      'clareza e clima de confiança, o substrato da aula sobre criar segurança desde a ' +
      'primeira frase. ' +
      'Conteúdo gratuito: "Como melhorar a aliança terapêutica com o seu paciente" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=Av-WNym7C5I',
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
      'Dica clínica direta de como terminar uma sessão em psicoterapia: o encerramento como ' +
      'parte técnica da sessão (respeito ao tempo, amarras de sentido e transição) — a base ' +
      'prática para a aula sobre encerrar bem tanto a sessão quanto o processo. ' +
      'Conteúdo gratuito: "#DicasPsi — Como terminar uma sessão em psicoterapia?" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=-XtHD0eXf3c',
  },
];
