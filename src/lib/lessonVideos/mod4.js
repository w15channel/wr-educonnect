// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 4
// ("Intervenções Práticas II — Mediação, Limites e Campo Relacional") do
// curso TC (tcc) — um por aula, alinhados à abordagem temática de cada
// texto em src/lib/apostila/mod4.js (capítulos mod4-a1…mod4-a5).
//
// MESMO PADRÃO dos Módulos 1, 2 e 3 (src/lib/lessonVideos/mod1.js, mod2.js e
// mod3.js — os vídeos curados neles são fixos e não devem ser alterados): a
// importação é feita pelo botão "Importar vídeos (aulas curadas)" da página
// Aulas (src/pages/Lessons.jsx), que cria os registros RecordedLesson que
// faltam (disponibilidade pública: is_hidden=false) usando o client
// autenticado do app. Idempotente por apostila_lesson_id + course — ver
// buildLessonSeedPayloads (src/lib/lessonVideoImport.js). Quando o seed
// muda, o MESMO botão atualiza as aulas já publicadas cujo vídeo publicado
// difere (buildLessonSeedUpdates — só título/descrição/vídeo/thumbnail;
// ordem e visibilidade continuam como o professor deixou).
//
// PADRÃO DE SELEÇÃO (2026-11): cada vídeo aborda o tema da sua aula, tem
// duração entre 15 e 30 minutos (no máximo), formato de aula (fala
// didática contínua, sem lives com espera antes da aula) e começa no
// assunto quase imediatamente, sem lacunas. Cada URL abaixo foi verificada
// (duração exata, disponibilidade pública e início do conteúdo) antes da
// seleção. Exceção documentada: a Aula 3 (8:51) — o leque de buscas sobre
// "vulnerabilidade do terapeuta" foi esgotado em múltiplos ângulos e este
// vídeo da professora Alessandra Villas-Bôas (Ceconte) é o único pt-BR com
// o tema exato da aula e início imediato; todos os demais candidatos eram
// curtos demais, em inglês ou off-topic.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE4_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod4',
    apostila_lesson_id: 'mod4-a1',
    module_number: 4,
    title: 'Aula 1 — Manejo da Simbiose Patológica: O Paciente Que Quer Ser Você',
    description:
      'Caso clínico real de simbiose entre mãe e filha na vida adulta: a análise ' +
      'expõe como a dependência excessiva apaga a identidade de quem se anula para ' +
      'pertencer — o quadro que a aula nomeia como simbiose patológica, em que o ' +
      'paciente não quer só ser compreendido, quer se tornar você. Conteúdo ' +
      'gratuito: "Relação mãe-filha: um caso real de simbiose na vida adulta | ' +
      'Jhanda Siqueira" (YouTube, ~15 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=YNfMn6OSYIc',
  },
  {
    apostila_chapter_id: 'mod4',
    apostila_lesson_id: 'mod4-a2',
    module_number: 4,
    title: 'Aula 2 — Técnicas de Diferenciação: Ensinando o Paciente a Dizer Não',
    description:
      'Parte 2 da série de assertividade (base da Terapia Comportamental ' +
      'Dialética): as três técnicas de efetividade interpessoal — nos objetivos, ' +
      'nos relacionamentos e no auto-respeito —, com o passo a passo do "como ' +
      'dizer não" sem agressividade nem anulação. O repertório exato que a aula ' +
      'ensina a oferecer ao paciente que aprende a dizer não começando pelo mais ' +
      'seguro. Conteúdo gratuito: "Série sobre ASSERTIVIDADE — Parte 2: Três ' +
      'técnicas para aplicar e desenvolver assertividade" (Gabriela Affonso, ' +
      'YouTube, ~23 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=VvLIrl-nfiA',
  },
  {
    apostila_chapter_id: 'mod4',
    apostila_lesson_id: 'mod4-a3',
    module_number: 4,
    title: 'Aula 3 — Como Usar a Vulnerabilidade Como Recurso de Força',
    description:
      'Sob a ótica da Psicoterapia Analítica Funcional (FAP), a professora ' +
      'Alessandra Villas-Bôas trata a vulnerabilidade do terapeuta como recurso ' +
      'clínico: situações em que o comportamento do terapeuta transforma a ' +
      'relação em favorável ou desfavorável e como superá-las — o tema central ' +
      'da aula, de vulnerabilidade como potência e não como déficit. Conteúdo ' +
      'gratuito: "A vulnerabilidade do terapeuta na clínica psicológica - ' +
      'Alessandra Villas-Bôas" (Ceconte — Ciência Comportamental Contextual, ' +
      'YouTube, ~9 min; exceção de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=DBrYp6362lk',
  },
  {
    apostila_chapter_id: 'mod4',
    apostila_lesson_id: 'mod4-a4',
    module_number: 4,
    title: 'Aula 4 — Manejo do Luto e da Perda em Pacientes com Apego Intenso',
    description:
      'Psicoeducação do paciente enlutado: por que psicoeducar, quais pontos ' +
      'ensinar e de que formas fazer — os três eixos que sustentam o manejo da ' +
      'perda em pacientes de apego intenso, a base prática da aula. Conteúdo ' +
      'gratuito: "Como psicoeducar um paciente enlutado?" (Vozes do luto | ' +
      'Psicóloga Thaís Arcas, YouTube, ~16 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=fYlE1PmJrPM',
  },
  {
    apostila_chapter_id: 'mod4',
    apostila_lesson_id: 'mod4-a5',
    module_number: 4,
    title: 'Aula 5 — Regulação para o Paciente com Apego Ansioso: Ferramentas Diretas',
    description:
      'O caminho do apego inseguro ao apego seguro: como o padrão de busca por ' +
      'confirmação e o ciclo de ansiedade/vínculo se reorganizam na direção da ' +
      'autorregulação — a trajetória que a aula propõe como objetivo final com o ' +
      'paciente de apego ansioso, da regulação externa para a autorregulação. ' +
      'Conteúdo gratuito: "Do apego inseguro ao apego seguro" (Psicologia na ' +
      'Prática por Alana Anijar, YouTube, ~29 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=hzpKTUIP32o',
  },
];
