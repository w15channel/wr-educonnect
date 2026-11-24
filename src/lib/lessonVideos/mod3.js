// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 3
// ("Intervenções Práticas I — Confrontar, Modular e Mover o Campo") do
// curso TC (tcc) — um por aula, alinhados à abordagem temática de cada
// texto em src/lib/apostila/mod3.js (capítulos mod3-a1…mod3-a5).
//
// MESMO PADRÃO dos Módulos 1 e 2 (os vídeos curados neles são fixos e
// não devem ser alterados): a importação é feita pelo botão
// "Importar vídeos (aulas curadas)" da página Aulas (src/pages/Lessons.jsx),
// que cria os registros RecordedLesson que faltam (disponibilidade
// pública: is_hidden=false) usando o client autenticado do app.
// Idempotente por apostila_lesson_id + course —
// ver buildLessonSeedPayloads (src/lib/lessonVideoImport.js).
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula.

export const MODULE3_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a1',
    module_number: 3,
    title: 'Aula 1 — Como Confrontar Comportamentos Destrutivos Sem Criar Resistência',
    description:
      'Quando o paciente não quer mudar, o confronto frontal costuma criar mais resistência — ' +
      'esta aula aberta em TCC mostra como trabalhar a motivação no lugar da cobrança direta: ' +
      'escutar a ambivalência e mover o campo sem destruir o vínculo, o caminho que a aula ' +
      'propõe para confrontar comportamentos destrutivos. ' +
      'Conteúdo gratuito: "Quando o paciente não quer mudar: como trabalhar motivação em TCC" (aula aberta, YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=Cq3VJ-vzAnw',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a2',
    module_number: 3,
    title: 'Aula 2 — Intenção Paradoxal: Quebrando Ciclos que se Autoperpetuam',
    description:
      'O conceito de Viktor Frankl explicado em português: quanto mais esforço o paciente faz ' +
      'para evitar o sintoma, mais o ciclo se autoperpetua — a intenção paradoxal inverte a ' +
      'lógica e desfaz o ciclo de dentro, exatamente o mecanismo ensinado na aula. ' +
      'Conteúdo gratuito: "Quanto mais você corre atrás de algo, mais esse algo se distancia — Entenda a Intenção Paradoxal" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=qmD7RXMZWrU',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a3',
    module_number: 3,
    title: 'Aula 3 — O Uso Estratégico do Silêncio para Provocar Autorregulação',
    description:
      'A forma como o clínico lida com o silêncio pode ser decisiva para o sucesso do processo: ' +
      'esta clínica discute a capacidade de tolerar a pausa e deixá-la trabalhar — o silêncio ' +
      'como instrumento estratégico para que o próprio paciente se autorregule, o tema da aula. ' +
      'Conteúdo gratuito: "A capacidade de estar só e a clínica" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=yp59gfDtTRM',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a4',
    module_number: 3,
    title: 'Aula 4 — Manejo do Paciente Hipercontrolador: Protocolo Prático',
    description:
      'Um dos maiores desafios da clínica de consultório: pacientes que assumem postura ' +
      'controladora diante do processo psicoterápico e o que isso exige do terapeuta — o ' +
      'retrato clínico que a aula transforma em protocolo prático de manejo (limites, ' +
      'devolução de controle, estrutura). ' +
      'Conteúdo gratuito: "Como lidar com pacientes controladores?" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=ajFGhgq-YdI',
  },
  {
    apostila_chapter_id: 'mod3',
    apostila_lesson_id: 'mod3-a5',
    module_number: 3,
    title: 'Aula 5 — Como Transformar Dependência Em Autossuficiência: Da Limitação à Autonomia',
    description:
      'O terapeuta que atende demais cria dependência: o vídeo esclarece o conceito de ' +
      'dependência do cliente e defende que o papel do terapeuta é incentivar a autonomia — ' +
      'o eixo exato da aula sobre transformar dependência em autossuficiência. ' +
      'Conteúdo gratuito: "O papel do terapeuta é incentivar a autonomia!" (YouTube).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=e0U__Z5lk5I',
  },
];
