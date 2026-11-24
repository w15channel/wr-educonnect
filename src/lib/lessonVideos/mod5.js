// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 5
// ("Luto: Clínica do Que Não Se Fala — Técnicas para acompanhar perdas
// reais") do curso TC (tcc) — um por aula, alinhados à abordagem temática
// de cada texto em src/lib/apostila/mod5.js (capítulos mod5-a1…mod5-a5).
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
// seleção. Exceções documentadas (busca exaustiva do tema em múltiplos
// ângulos — luto, perdas invisíveis, luto complicado, fases, suicídio): as
// Aulas 1 (9:15), 2 (12:47) e 3 (14:11) — a produção pt-BR gratuita de
// qualidade sobre luto concentra-se em vídeos curtos; os três acima são os
// mais próximos da faixa de 15–30 min, com tema exato da aula, início
// imediato e canais confiáveis (BBC News Brasil, psicanalista e psicóloga
// CRP registrados). As Aulas 4 e 5 atingem o padrão completo.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE5_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod5',
    apostila_lesson_id: 'mod5-a1',
    module_number: 5,
    title: 'Aula 1 — O Que É Luto de Verdade — Além da Morte',
    description:
      'O que realmente acontece no cérebro quando perdemos alguém: a BBC News ' +
      'Brasil conversa com os autores das pesquisas mais importantes sobre a ' +
      'neurociência do luto — a reconfiguração cerebral que sustenta a ideia da ' +
      'aula de que luto é um processo (e não só a reação à morte), aplicável ' +
      'também às perdas que não são mortes. Conteúdo gratuito: "Luto: como o ' +
      'cérebro se reconfigura quando perdemos alguém" (BBC News Brasil, ' +
      'YouTube, ~9 min; exceção de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=tf1ZjTRUZE0',
  },
  {
    apostila_chapter_id: 'mod5',
    apostila_lesson_id: 'mod5-a2',
    module_number: 5,
    title: 'Aula 2 — As Fases do Luto na Prática: O Que Fazer em Cada Uma',
    description:
      'Como a mente reage à perda: o luto como trabalho psíquico de ' +
      'desligamento libidinal, as fases (negação, raiva, barganha, tristeza e ' +
      'aceitação) como movimentos que voltam e não como linha reta, e a ' +
      'diferença entre luto não resolvido e luto elaborado — o mapa das fases ' +
      'que a aula ensina a usar na prática, fase por fase. Conteúdo gratuito: ' +
      '"Como lidar com o luto de verdade | Dra. Andréa Vermont" (YouTube, ' +
      '~13 min; exceção de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=R7WUrZ4jEqw',
  },
  {
    apostila_chapter_id: 'mod5',
    apostila_lesson_id: 'mod5-a3',
    module_number: 5,
    title: 'Aula 3 — Luto Complicado: Quando o Processo Travou',
    description:
      'A diferenciação clínica entre luto normal e Transtorno do Luto ' +
      'Prolongado (DSM-5-TR): critérios de sofrimento e duração e como essa ' +
      'diferenciação muda a prática clínica — a régua que a aula usa para ' +
      'reconhecer o momento em que o processo travou. Conteúdo gratuito: "Luto ' +
      'normal ou transtorno do luto prolongado: Como diferenciar e o que muda ' +
      'na prática." (Maria Emília Psi, YouTube, ~14 min; exceção de duração ' +
      'documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=P-2u5lNOBDA',
  },
  {
    apostila_chapter_id: 'mod5',
    apostila_lesson_id: 'mod5-a4',
    module_number: 5,
    title: 'Aula 4 — Luto por Morte por Suicídio: Clínica Específica',
    description:
      'Entrevista com o psiquiatra Ismael Sobrinho e o jornalista Daniel Matos ' +
      '(que perdeu um irmão por suicídio) sobre o luto do suicídio: o que a ' +
      'família sofre, o tabu em falar do que partiu, a ausência de sinais ' +
      'anunciados e os impactos em crianças e adultos — a clínica específica ' +
      'que a aula trata, do ponto de vista clínico e da experiência de quem ' +
      'ficou. Conteúdo gratuito: "Luto do Suicídio | SEMPRE FELIZ" (Rede Super ' +
      'de Televisão, YouTube, ~25 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=lHFV00LBlZo',
  },
  {
    apostila_chapter_id: 'mod5',
    apostila_lesson_id: 'mod5-a5',
    module_number: 5,
    title: 'Aula 5 — Regulação do Terapeuta Diante de Pacientes em Luto Intenso',
    description:
      'A psicanalista Deborah Klajnman trata o que o terapeuta sente junto com ' +
      'o paciente em sessão: o choro que sobe na garganta, a identificação com ' +
      'o enlutado e o trabalho com a contra-transferência — o risco de ' +
      '"contágio traumático" que a aula ensina a reconhecer e regular. ' +
      'Conteúdo gratuito: "Tive vontade de chorar junto com o paciente: o que ' +
      'fazer com o que você sente em sessão" (Deborah Klajnman | Psicanalista, ' +
      'YouTube, ~25 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=exsjJGEVqw4',
  },
];
