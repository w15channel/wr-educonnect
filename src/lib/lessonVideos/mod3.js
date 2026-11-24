// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 3
// ("Intervenções Práticas I — Confrontar, Modular e Mover o Campo") do
// curso TC (tcc) — um por aula, alinhados à abordagem temática de cada
// texto em src/lib/apostila/mod3.js (capítulos mod3-a1…mod3-a5).
//
// MESMO PADRÃO dos Módulos 1 e 2 (src/lib/lessonVideos/mod1.js e mod2.js
// — os vídeos curados neles são fixos e não devem ser alterados): a
// importação é feita pelo botão "Importar vídeos (aulas curadas)" da
// página Aulas (src/pages/Lessons.jsx), que cria os registros
// RecordedLesson que faltam (disponibilidade pública: is_hidden=false)
// usando o client autenticado do app. Idempotente por
// apostila_lesson_id + course — ver buildLessonSeedPayloads
// (src/lib/lessonVideoImport.js). Quando o seed muda, o MESMO botão
// atualiza as aulas já publicadas cujo vídeo publicado difere
// (buildLessonSeedUpdates — só título/descrição/vídeo/thumbnail; ordem e
// visibilidade continuam como o professor deixou).
//
// PADRÃO DE SELEÇÃO (2026-11): cada vídeo aborda o tema da sua aula, tem
// duração entre 15 e 30 minutos (no máximo), formato de aula (fala
// didática contínua, sem lives com espera antes da aula) e começa no
// assunto quase imediatamente, sem lacunas. Cada URL abaixo foi
// verificada (duração exata, disponibilidade pública e início do
// conteúdo) antes da seleção. Exceção documentada: a Aula 5 (12:02) — é
// o único vídeo pt-BR gratuito no eixo "dependência → autonomia" pela
// perspectiva do terapeuta (o mais próximo em faixa de 15–30 min, 48:40,
// ultrapassa o teto; os demais são para o público em geral).
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE3_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a1',
    module_number: 3,
    title: 'Aula 1 — Como Confrontar Comportamentos Destrutivos Sem Criar Resistência',
    description:
      'Quando o paciente não quer mudar, o confronto frontal costuma criar mais ' +
      'resistência: esta aula mostra a colaboração ativa que a psicoterapia exige e ' +
      'como, diante do paciente resistente, o psicólogo conduz o processo sem perder o ' +
      'vínculo — o caminho que a aula propõe para confrontar comportamentos ' +
      'destrutivos sem destruir a relação. Conteúdo gratuito: "Pacientes resistentes ' +
      'na Psicoterapia | Acidamente" (aula, YouTube, ~16 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=CoD-0t1PzUM',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a2',
    module_number: 3,
    title: 'Aula 2 — Intenção Paradoxal: Quebrando Ciclos que se Autoperpetuam',
    description:
      'O conceito de Viktor Frankl explicado em português: quanto mais esforço o ' +
      'paciente faz para evitar o sintoma (a ansiedade antecipatória, o "medo do ' +
      'medo"), mais o ciclo se autoperpetua — a intenção paradoxal inverte a lógica, ' +
      'convida a desejar por instantes o que se temia e desfaz o ciclo de dentro, ' +
      'exatamente o mecanismo ensinado na aula. Conteúdo gratuito: "Como Vencer a ' +
      'Ansiedade com a Intenção Paradoxal: A Técnica Surpreendente de Viktor Frankl" ' +
      '(YouTube, ~21 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=W0R3EY0B1H4',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a3',
    module_number: 3,
    title: 'Aula 3 — O Uso Estratégico do Silêncio para Provocar Autorregulação',
    description:
      'A capacidade de estar só (Winnicott) lida em aula: o silêncio é uma das ' +
      'manifestações dessa capacidade — estar tranquilo na presença do outro, sem ' +
      'ansiedade, pensando e refletindo por conta própria. É o chão teórico do silêncio ' +
      'como instrumento estratégico: tolerar a pausa e deixá-la trabalhar para que o ' +
      'próprio paciente se autorregule, o tema da aula. Conteúdo gratuito: "A ' +
      'capacidade para estar só — Parte I" (Fábio Belo, YouTube, ~21 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=8JGecb1gF6s',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a4',
    module_number: 3,
    title: 'Aula 4 — Manejo do Paciente Hipercontrolador: Protocolo Prático',
    description:
      'Pacientes controladores (e manipuladores) querem provocar reações justamente ' +
      'porque são peritos em despertar emoções e comportamentos no terapeuta: a aula ' +
      'passa por dicas práticas para manter o equilíbrio — parar de diagnosticar, não ' +
      'se deixar levar, escutar mais e reagir menos, manter as próprias ações sob ' +
      'controle e sustentar a serenidade — o material base do protocolo prático de ' +
      'manejo (limites, devolução de controle, estrutura). Conteúdo gratuito: "7 Dicas ' +
      'para Lidar com Pessoas Difíceis | Psiquiatra Fernando Fernandes" (aula, ' +
      'YouTube, ~18 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=qSf1l2pHX2o',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a5',
    module_number: 3,
    title: 'Aula 5 — Como Transformar Dependência Em Autossuficiência: Da Limitação à Autonomia',
    description:
      'O terapeuta que atende demais cria dependência: o vídeo esclarece o conceito de ' +
      'dependência do cliente e defende que o papel do terapeuta é incentivar a autonomia ' +
      '— o eixo exato da aula sobre transformar dependência em autossuficiência. ' +
      'Conteúdo gratuito: "O papel do terapeuta na Terapia Centrada na Pessoa é ' +
      'incentivar a autonomia!" (YouTube, ~12 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=e0U__Z5lk5I',
  },
];
