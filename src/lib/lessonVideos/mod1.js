// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 1
// ("Fundamentos da Terapia Comportamental") do curso TC (tcc) —
// um por aula, alinhados à abordagem temática de cada texto em
// src/lib/apostila/mod1.js (módulo 1, capítulos mod1-a1…mod1-a5).
//
// COMO USAR: botão "Importar vídeos (Módulo 1)" na página Aulas
// (src/pages/Lessons.jsx) — o professor cria os registros
// RecordedLesson que faltam (disponibilidade pública: is_hidden=false)
// usando o próprio client autenticado do app (adminApi). O import é
// IDEMPOTENTE: aula que já tem registro (mesmo apostila_lesson_id) é
// pulada — ver buildLessonSeedPayloads (src/lib/lessonVideoImport.js).
//
// POR QUE YOUTUBE: é a plataforma gratuita de vídeo com embed nativo no
// player da plataforma (VideoPlayer/getVideoSource); a aula continua
// funcionando offline do ponto de vista do app (o vídeo carrega quando
// há rede) e não consome a cota de storage dos alunos.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (o thumbnail é derivado
// automaticamente do id do vídeo) e ajuste a `description` — o commit
// fica como registro do que foi anexado a qual aula.

export const MODULE1_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod1',
    apostila_lesson_id: 'mod1-a1',
    module_number: 1,
    title: 'Aula 1 — Introdução à Terapia Comportamental: o Olhar que Transforma Vidas',
    description:
      'Vídeo introdutório à base da Terapia Comportamental: os conceitos de análise do ' +
      'comportamento que sustentam a aula — reforço positivo e negativo, punição, extinção, ' +
      'comportamento respondente e operante, e as relações funcionais (antecedente → ' +
      'comportamento → consequência) que o terapeuta investiga em vez de julgar. ' +
      'Conteúdo gratuito: "O Básico da Análise do Comportamento" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=b3xeSOW8ohc',
  },
  {
    apostila_chapter_id: 'mod1',
    apostila_lesson_id: 'mod1-a2',
    module_number: 1,
    title: 'Aula 2 — Autoimagem e Motivação para Ser Terapeuta',
    description:
      'A autoimagem é o "instrumento" do terapeuta antes de qualquer técnica: este vídeo ' +
      'mostra como o psicólogo trabalha a própria autoestima e a imagem pessoal como base ' +
      'da identidade profissional e da qualidade do espaço clínico que oferece ao paciente. ' +
      'Conteúdo gratuito: "Como Psicólogos Podem Trabalhar a Autoestima e a Imagem Pessoal" ' +
      '(YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=pLHvUmV_sZY',
  },
  {
    apostila_chapter_id: 'mod1',
    apostila_lesson_id: 'mod1-a3',
    module_number: 1,
    title: 'Aula 3 — Modelo Cognitivo: Pensamentos, Emoções e Comportamento no Consultório',
    description:
      'O ciclo pensamentos → emoções → comportamento explicado no modelo cognitivo: o vídeo ' +
      'apresenta a Terapia Cognitivo-Comportamental e o conceito de pensamentos automáticos, ' +
      'a engrenagem central da aula (o pensamento automático negativo gera a emoção dolorosa, ' +
      'que impulsiona a esquiva/ataque e confirma a crença). ' +
      'Conteúdo gratuito: "Terapia Cognitivo Comportamental — Pensamentos Automáticos" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=Jn99Fd2BkQQ',
  },
  {
    apostila_chapter_id: 'mod1',
    apostila_lesson_id: 'mod1-a4',
    module_number: 1,
    title: 'Aula 4 — O Domínio do Self e as Características Exclusivas do Paciente',
    description:
      'O self como núcleo da pessoa: como a psicologia define o "eu" (self), por que a forma ' +
      'como nos vemos impacta a vida inteira, e o que acontece quando as singularidades se ' +
      'apagam ("não sei mais quem sou") — o fio condutor da aula sobre o domínio do self e as ' +
      'características exclusivas do paciente. ' +
      'Conteúdo gratuito: "SELF: O SEU \'EU\'" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=5cqGtelACtk',
  },
  {
    apostila_chapter_id: 'mod1',
    apostila_lesson_id: 'mod1-a5',
    module_number: 1,
    title: 'Aula 5 — Lendo o Paciente no Campo: Os Primeiros 15 Minutos de Sessão',
    description:
      'Os primeiros minutos de sessão vistos pelo clínico: aspectos gerais da primeira ' +
      'entrevista em psicologia clínica — clareza e apresentação do objetivo, postura do ' +
      'profissional, como conduzir e o que observar ("ler o paciente") desde o primeiro olhar. ' +
      'Conteúdo gratuito: "Como fazer a primeira entrevista em psicologia clínica" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=BT6310w516I',
  },
];
