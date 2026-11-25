// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 7
// ("Depressão: Clínica da Ausência — Técnicas para trabalhar quando a vida
// parece apagada") do curso TC (tcc) — um por aula, alinhados à abordagem
// temática de cada texto em src/lib/apostila/mod7.js (capítulos
// mod7-a1…mod7-a5).
//
// MESMO PADRÃO dos Módulos 1, 2, 3, 4 e 5 (src/lib/lessonVideos/mod1.js,
// mod2.js, mod3.js, mod4.js e mod5.js — os vídeos curados neles são fixos e
// não devem ser alterados): a importação é feita pelo botão "Importar
// vídeos (aulas curadas)" da página Aulas (src/pages/Lessons.jsx), que cria
// os registros RecordedLesson que faltam (disponibilidade pública:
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
// seleção. Exceções documentadas (busca exaustiva em múltiplos ângulos —
// reconhecimento, ativação comportamental, prevenção de recaída): as Aulas
// 1 (9:46), 2 (10:51) e 5 (12:02) — os vídeos pt-BR dentro do tema com
// faixa de 15–30 min não existiam, e os candidatos longos (43+ min)
// ultrapassam o teto de 30 min; os três acima são os mais próximos, com
// tema exato da aula e início imediato (psiquiatra, psicóloga TCC e a
// série sobre TCC Teoria e Prática de Judith Beck). As Aulas 3 e 4 atingem
// o padrão completo.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE7_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod7',
    apostila_lesson_id: 'mod7-a1',
    module_number: 7,
    title: 'Aula 1 — Reconhecer Depressão Antes do Diagnóstico Formal',
    description:
      'A psiquiatra Dra. Ana Beatriz Barbosa Silva enumera os 14 principais ' +
      'sintomas e sinais da depressão — o sentimento de tristeza e pesar, a ' +
      'perda de interesse, as alterações de sono e de peso, o pessimismo ' +
      'obsessivo, a irritabilidade, a apatia, a culpa sem motivo —, a régua ' +
      'pelo que o terapeuta reconhece o quadro pelos sinais que observa (e não ' +
      'só pelo que o paciente declara), antes do diagnóstico formal. Conteúdo ' +
      'gratuito: "SAIBA QUAIS SÃO OS PRINCIPAIS SINTOMAS DA DEPRESSÃO | ANA ' +
      'BEATRIZ" (PodPeople - Ana Beatriz Barbosa, YouTube, ~10 min; exceção de ' +
      'duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=hrHuSNZuaAI',
  },
  {
    apostila_chapter_id: 'mod7',
    apostila_lesson_id: 'mod7-a2',
    module_number: 7,
    title: 'Aula 2 — Ativação Comportamental: A Técnica Principal na Depressão',
    description:
      'A psicóloga Lia Plutarco ensina a técnica de ativação comportamental ' +
      'passo a passo: mapear os comportamentos desativados e seu efeito no ' +
      'humor, definir os guias (metas, objetivos e valores) e montar o próprio ' +
      'plano de reengajamento — a técnica principal na depressão, exatamente ' +
      'como a aula a implementa. Conteúdo gratuito: "Ativação comportamental: ' +
      'aprenda a fazer seu próprio plano e melhore da depressão!" (Lia ' +
      'Plutarco, YouTube, ~11 min; exceção de duração documentada no ' +
      'cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=Db1sreWf7_I',
  },
  {
    apostila_chapter_id: 'mod7',
    apostila_lesson_id: 'mod7-a3',
    module_number: 7,
    title: 'Aula 3 — Crenças Centrais na Depressão: Como Acessar e Trabalhar',
    description:
      'Parte 2 da série de conceituação cognitiva (série atualizada): as ' +
      'crenças nucleares/centrais — desamor, desvalorização e desamparo —, ' +
      'como acessá-las na conceituação e como elas sustentam a depressão, sem ' +
      'teorizar em sessão. Conteúdo gratuito: "CONCEITUAÇÃO COGNITIVA - ' +
      'PARTE 2 - CRENÇAS NUCLEARES [CENTRAIS] SÉRIE ATUALIZADA" (Papo de ' +
      'Consultório com Eliene Oliveira, YouTube, ~15 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=KyTRTZmPbTU',
  },
  {
    apostila_chapter_id: 'mod7',
    apostila_lesson_id: 'mod7-a4',
    module_number: 7,
    title: 'Aula 4 — Depressão e Corpo: O Que a Biologia Pede',
    description:
      'Aula sobre os aspectos neurobiológicos da depressão: o eixo ' +
      'hipotálamo-hipófise-adrenal, o excesso de cortisol, a hipótese ' +
      'monoaminérgica (dopamina, serotonina, noradrenalina), o BDNF e a ' +
      'neurogênese — e como antidepressivos e exercício físico atuam nesse ' +
      'mecanismo. A biologia que a aula pede como prioridade no corpo do ' +
      'paciente deprimido. Conteúdo gratuito: "Aspectos neurobiológicos da ' +
      'depressão" (Professora Vanessa Novaes, YouTube, ~20 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=fsx_HYpQQuM',
  },
  {
    apostila_chapter_id: 'mod7',
    apostila_lesson_id: 'mod7-a5',
    module_number: 7,
    title: 'Aula 5 — Prevenção de Recaída Depressiva: O Protocolo de Manutenção',
    description:
      'Judith Beck, capítulo 21 da TCC Teoria e Prática (3ª edição): o ' +
      'término e a prevenção de recaída — habilidades para a vida inteira, ' +
      'melhora do humor positivo, ações de valor, resiliência e monitoramento ' +
      'das experiências positivas — o protocolo de manutenção que a aula ' +
      'ensina a preparar antes do fim do episódio. Conteúdo gratuito: "PARTE ' +
      '11: CAPÍTULO 21: TÉRMINO E PREVENÇÃO DE RECAÍDA - TCC Teoria e Prática ' +
      '(3ª edição)" (Papo de Consultório com Eliene Oliveira, YouTube, ~12 ' +
      'min; exceção de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=Mp2xE6knDNQ',
  },
];
