// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 8
// ("Sexualidade na Clínica — Presença, técnica e manejo sem tabu") do
// curso TC (tcc) — um por aula, alinhados à abordagem temática de cada
// texto em src/lib/apostila/mod8.js (capítulos mod8-a1…mod8-a5).
//
// MESMO PADRÃO dos Módulos 1 a 7 (src/lib/lessonVideos/mod1.js…mod7.js — os
// vídeos curados neles são fixos e não devem ser alterados): a importação é
// feita pelo botão "Importar vídeos (aulas curadas)" da página Aulas
// (src/pages/Lessons.jsx), que cria os registros RecordedLesson que faltam
// (disponibilidade pública: is_hidden=false) usando o client autenticado do
// app. Idempotente por apostila_lesson_id + course — ver buildLessonSeedPayloads
// (src/lib/lessonVideoImport.js). Quando o seed muda, o MESMO botão atualiza
// as aulas já publicadas cujo vídeo publicado difere (buildLessonSeedUpdates
// — só título/descrição/vídeo/thumbnail; ordem e visibilidade continuam como
// o professor deixou).
//
// PADRÃO DE SELEÇÃO (2026-11): cada vídeo aborda o tema da sua aula, tem
// duração entre 15 e 30 minutos (no máximo), formato de aula (fala
// didática contínua, sem lives com espera antes da aula) e começa no
// assunto quase imediatamente, sem lacunas. Cada URL abaixo foi verificada
// (duração exata, disponibilidade pública e início do conteúdo) antes da
// seleção. Exceção documentada: a Aula 1 (10:12) — o leque de buscas sobre
// "falar de sexualidade em sessão / constrangimento" foi esgotado em
// múltiplos ângulos (tabu, constrangimento, vergonha, abordagem em
// psicoterapia) e este vídeo da psicóloga Ana Paula (Acidamente) é o melhor
// pt-BR disponível com o tema exato (o setting, a vergonha, a dinâmica de
// gênero no consultório e o "como/quando se abrir" na sessão), com início
// imediato; todos os demais candidatos eram curtos demais, em inglês ou
// off-topic.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE8_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod8',
    apostila_lesson_id: 'mod8-a1',
    module_number: 8,
    title: 'Aula 1 — Como Falar de Sexualidade em Sessão Sem Criar Constrangimento',
    description:
      'Dúvida de inscrito respondida em consulta: será que é permitido (e até ' +
      'essencial) tratar de questões íntimas e sexuais no setting terapêutico? ' +
      'A psicóloga Ana Paula examina os entraves reais do constrangimento — ' +
      'vergonha, dinâmica de gênero entre terapeuta e paciente, o medo de ' +
      'constranger o outro — e o lugar da liberdade do paciente para falar no ' +
      'seu tempo: exatamente o terreno que a aula mapeia para abrir o tema sem ' +
      'estranhamento. Conteúdo gratuito: "Podemos falar de questões sexuais ' +
      'na Psicoterapia? | Acidamente" (Ana Paula, YouTube, ~10 min; exceção ' +
      'de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=jSruaLbuqBY',
  },
  {
    apostila_chapter_id: 'mod8',
    apostila_lesson_id: 'mod8-a2',
    module_number: 8,
    title: 'Aula 2 — Disfunções Sexuais: O Que o Terapeuta Precisa Saber',
    description:
      'O psiquiatra especialista em sexualidade Dr. Lincoln Andrade explica a ' +
      'disfunção erétil de origem psicológica (a ansiedade de desempenho: ' +
      'medo de falhar interferindo na resposta sexual) e os obstáculos que o ' +
      'terapeuta encontra na busca de tratamento — vergonha e medo de ' +
      'julgamento, soluções mágicas, o viés de "tem que ser orgânico" e a ' +
      'relutância em admitir causa psicoemocional: o mapa de leitura que a ' +
      'aula pede ao terapeuta antes de tocar no assunto. Conteúdo gratuito: ' +
      '"OBSTÁCULOS AO TRATAMENTO DA ANSIEDADE DE PERFORMANCE SEXUAL" (Dr. ' +
      'Lincoln Andrade, Escola de Saúde Mental, YouTube, ~18 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=GDgWHOB3MNs',
  },
  {
    apostila_chapter_id: 'mod8',
    apostila_lesson_id: 'mod8-a3',
    module_number: 8,
    title: 'Aula 3 — Trauma Sexual: Como Abordar Sem Re-traumatizar',
    description:
      'Entrevista clínica com Karla Couto, psicóloga e coordenadora-geral do ' +
      'Sistema Integrado de Atendimento às Mulheres em Situação de Violência ' +
      '(Disque 180, Brasília), sobre os procedimentos e cuidados quando há ' +
      'suspeitas ou evidências de abuso sexual: o manejo profissional diante ' +
      'da revelação, o que fazer e o que evitar para não reabrir a ferida — o ' +
      'núcleo da aula sobre abordar trauma sem re-traumatizar. Conteúdo ' +
      'gratuito: "Procedimentos e cuidados quando há casos de abuso sexual ' +
      'infantil" (Grupo TraumaClinic e EMDR Treinamento, YouTube, ~29 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=vW_kIg5w5Wk',
  },
  {
    apostila_chapter_id: 'mod8',
    apostila_lesson_id: 'mod8-a4',
    module_number: 8,
    title: 'Aula 4 — Identidade Sexual e Orientação: Clínica Afirmativa',
    description:
      'Como o psicólogo pode realmente ajudar quando o paciente traz questões ' +
      'de identidade de gênero, coming out e diversidade sexual? A ministrante ' +
      'trata a interseção entre sexologia e clínica — o autoconhecimento e os ' +
      'viéses do terapeuta como pré-requisito para um atendimento que acolhe ' +
      'sem impor: a base da postura afirmativa que a aula propõe. Conteúdo ' +
      'gratuito: "Sexualidade e Desafios na Prática Clínica | Ciclo CEAP" ' +
      '(Ciclo CEAP | O canal do Psicólogo, YouTube, ~15 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=m6nSJmfha2I',
  },
  {
    apostila_chapter_id: 'mod8',
    apostila_lesson_id: 'mod8-a5',
    module_number: 8,
    title: 'Aula 5 — Sexualidade no Casal: Quando o Problema Individual Vira Campo Relacional',
    description:
      'A Dra. Aline Sardinha (coordenadora do NUDS/IPUB/UFRJ e autora da ' +
      'Terapia Cognitiva Sexual) detalha o atendimento de casais com ' +
      'discrepância de desejo: por que nem toda diferença de desejo é um ' +
      'transtorno, o perigo de rotular um dos parceiros como "doente" e como ' +
      'mediar as expectativas sem negligenciar a dinâmica relacional de ' +
      'manutenção do desejo — a virada do individual para o campo relacional ' +
      'que a aula ensina. Conteúdo gratuito: "Discrepância de Desejo em ' +
      'Casais: Estratégias da TCS para o atendimento | Dra. Aline Sardinha" ' +
      '(YouTube, ~21 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=i6Ogok6b2-w',
  },
];
