// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 9
// ("Ferramentas de Consultório I — Comunicação, Anamnese e Perfil
// Comportamental") do curso TC (tcc) — um por aula, alinhados à abordagem
// temática de cada texto em src/lib/apostila/mod9.js (capítulos
// mod9-a1…mod9-a5).
//
// MESMO PADRÃO dos Módulos 1 a 8 (src/lib/lessonVideos/mod1.js…mod8.js — os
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
// seleção. Exceção de enquadramento documentada (Aula 1): a aula é de
// comunicação terapêutica com pacientes e este vídeo (26:38) parte do
// vocabulário da comunicação terapêutica na saúde/enfermagem; é, porém, a
// aula de pt-BR disponível que trata exatamente do conteúdo da aula — o que
// se comunica além das palavras, comunicação terapêutica vs. não terapêutica
// e os fatores que influenciam o diálogo clínico — e nenhuma aula de
// 15–30 min com essa profundidade do tema em pt-BR foi encontrada após
// buscas múltiplas.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE9_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod9',
    apostila_lesson_id: 'mod9-a1',
    module_number: 9,
    title: 'Aula 1 — Comunicação Terapêutica: O Que Você Diz, Como Diz e o Que Não Diz',
    description:
      'Aula sobre comunicação terapêutica no atendimento em saúde mental: o ' +
      'que comunicação é (além das palavras — gestos, imagens e a própria ' +
      'ausência de palavras), por que o profissional também é um ser humano ' +
      'que responde aos estímulos, a dimensão verbal e não verbal do diálogo ' +
      'com o paciente e os fatores que influenciam a comunicação (percepção, ' +
      'valores, emoções, formação sociocultural, papéis e ambiente): o ' +
      'repertório de "o que dizer, como dizer e o que não dizer" que a aula ' +
      'sistematiza. Conteúdo gratuito: "Comunicação terapeutica" (Elizana ' +
      'Zaninha, YouTube, ~27 min; exceção de enquadramento documentada no ' +
      'cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=iR9bWhNf_FM',
  },
  {
    apostila_chapter_id: 'mod9',
    apostila_lesson_id: 'mod9-a2',
    module_number: 9,
    title: 'Aula 2 — Anamnese Clínica: Construindo o Método Avaliativo desde a Primeira Sessão',
    description:
      'O que é a anamnese psicológica, quais são os seus principais conteúdos ' +
      'e os seus diferentes tipos dentro da avaliação clínica — com a leitura ' +
      'fundamentada de referência técnica (Dicionário de Avaliação ' +
      'Psicológica): técnica de entrevista para recolher dados ' +
      'sociodemográficos, queixa principal, histórico, hábitos, antecedentes ' +
      'e história de vida, com as habilidades que o método exige (perguntas ' +
      'assertivas, atenção a esquecimentos, vieses, omissões) e o registro: ' +
      'o método avaliativo que a aula constrói desde a primeira sessão. ' +
      'Conteúdo gratuito: "Anamnese Psicológica - O que é e como fazer?" ' +
      '(Psicólogo Manoel Carvalho, YouTube, ~15 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=ClTw9re7MU0',
  },
  {
    apostila_chapter_id: 'mod9',
    apostila_lesson_id: 'mod9-a3',
    module_number: 9,
    title: 'Aula 3 — Construção de Perfil Comportamental: Da Observação ao Mapa Clínico',
    description:
      'A sessão de avaliação na TCC (baseada em Judith Beck, "Terapia ' +
      'Cognitivo-Comportamental: teoria e prática"): como estruturar o ' +
      'primeiro encontro — pauta colaborativa, coleta de dados por área da ' +
      'vida, avaliação do passado voltada à demanda, risco de suicídio, ' +
      'descrição de um dia típico (humor, interações, funcionamento, ' +
      'autocuidado) e as dicas clínicas de observação (paciente que fala ' +
      'demais ou desvia da pergunta) — a passagem da observação ao mapa ' +
      'clínico que a aula ensina a construir. Conteúdo gratuito: "Como é a ' +
      'sessão de avaliação na TCC? Curso Gratuito" (Dr. Felipe de Souza, ' +
      'YouTube, ~16 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=QhoGkPn1zpA',
  },
  {
    apostila_chapter_id: 'mod9',
    apostila_lesson_id: 'mod9-a4',
    module_number: 9,
    title: 'Aula 4 — Formulação de Caso: Transformando Dados em Direção Clínica',
    description:
      'O raciocínio clínico como processo ativo, reflexivo e contínuo: ' +
      'escuta qualificada para coletar o que o paciente traz, formulação de ' +
      'hipóteses, contextualização, definição de objetivos terapêuticos e ' +
      'escolha das melhores intervenções para aquele caso — com exemplo ' +
      'clínico conduzido passo a passo. É a própria transformação de dados ' +
      'em direção clínica que a aula propõe como espinha dorsal da formulação ' +
      'de caso. Conteúdo gratuito: "Como desenvolver raciocínio clínico em ' +
      'psicologia?" (Andreza Moraes, YouTube, ~17 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=kUN5N6Q-DmY',
  },
  {
    apostila_chapter_id: 'mod9',
    apostila_lesson_id: 'mod9-a5',
    module_number: 9,
    title: 'Aula 5 — Avaliação de Progresso: Como Saber Se o Trabalho Está Funcionando',
    description:
      '"A psicoterapia está funcionando?" — como avaliar a eficácia do ' +
      'processo terapêutico de forma ética, estruturada e com base ' +
      'científica: avaliação permanente, periódica e final do processo, o ' +
      'papel da aliança terapêutica, os indícios de abandono e a leitura de ' +
      'referência técnica (Instrumentos de Avaliação em Saúde Mental) com um ' +
      'instrumento de fácil aplicação para monitorar o progresso e ajustar o ' +
      'trabalho: a pergunta que a aula ensina a responder com dados. ' +
      'Conteúdo gratuito: "A Psicoterapia Está Funcionando? Como Avaliar a ' +
      'Eficácia do Processo Terapêutico" (Psicólogo Manoel Carvalho, YouTube, ' +
      '~19 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=oHKLOvUBrJI',
  },
];
