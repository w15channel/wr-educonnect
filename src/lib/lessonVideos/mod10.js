// Vídeos públicos e GRATUITOS (YouTube) para as 5 aulas do Módulo 10
// ("Atendimentos Especializados — Casal, Idosos, Adolescentes e Casos
// Complexos") do curso TC (tcc) — um por aula, alinhados à abordagem
// temática de cada texto em src/lib/apostila/mod10.js (capítulos
// mod10-a1…mod10-a5).
//
// MESMO PADRÃO dos Módulos 1 a 9 (src/lib/lessonVideos/mod1.js…mod9.js — os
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
// seleção. Exceções documentadas de duração: Aula 1 (12:48) — buscas
// múltiplas sobre "entrevistas iniciais / setting de casal" esgotaram o
// leque em pt-BR; a psicóloga Denise Magalhães (ITFMG) é a única aula de
// 15 min ou mais sobre o tema exato (como proceder ao iniciar um
// atendimento de casal: sofrimento × laço, relação terapêutica circular e
// recursiva, construção de pontes) e os demais candidatos eram curtos
// (3–9 min) ou lives longas demais. Aula 2 (8:35) — o conteúdo exato da
// aula (mapear o ciclo de conflito e intervir no padrão destrutivo) só foi
// encontrado nesta forma compacta: os quatro cavaleiros de Gottman com as
// substituições, mais as intervenções vivenciais (imagem mental, roleplay
// de modos) e a escultura do ciclo emocional (EFT); as demais aulas
// sistêmicas sobre conflito de casal encontradas eram lives de 45–50 min
// com espera antes do conteúdo. Aula 5 (13:49) — o leque sobre "casos
// difíceis / pacientes complexos na clínica" foi esgotado: este vídeo
// (Acidamente) é o melhor pt-BR com o tema exato (as características de
// envolvimento que complicam o atendimento clínico, sob várias dimensões),
// com início imediato; os demais candidatos eram curtos demais ou lives.
//
// PARA TROCAR UM VÍDEO: edite `video_url` (thumbnail derivada
// automaticamente do id) e a `description` — o commit fica como registro
// do que foi anexado a qual aula, e o botão de sincronização da página
// Aulas aplica a troca nas aulas já publicadas.

export const MODULE10_VIDEO_LESSONS = [
  {
    apostila_chapter_id: 'mod10',
    apostila_lesson_id: 'mod10-a1',
    module_number: 10,
    title: 'Aula 1 — Terapia de Casal: Estrutura, Setting e as Primeiras Três Sessões',
    description:
      'Como realizar as entrevistas iniciais na terapia de casal? A ' +
      'psicóloga Denise Magalhães (diretora do Instituto de Terapia Familiar ' +
      'de Minas Gerais) parte dos dois componentes que o profissional ' +
      'observa quando o casal chega — o sofrimento trazido e o laço que o ' +
      'promove (tonus, codependência, subjetividade precária) — e mostra ' +
      'como a relação terapêutica é circular e recursiva (o conteúdo nasce ' +
      'na intersubjetividade, "entre nós"), com a chave da ponte ' +
      'terapêutica: estruturar as primeiras sessões. Conteúdo gratuito: ' +
      '"Como realizar as entrevistas iniciais na terapia de casal?" ' +
      '(Terapia de Família e Casal | ITFMG, YouTube, ~13 min; exceção de ' +
      'duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=4hhAcOos_Ns',
  },
  {
    apostila_chapter_id: 'mod10',
    apostila_lesson_id: 'mod10-a2',
    module_number: 10,
    title: 'Aula 2 — Conflito de Casal: Mapeando o Ciclo e Intervindo no Padrão',
    description:
      'Os quatro "cavaleiros do apocalipse" de John Gottman — crítica, ' +
      'desprezo, defensividade e distanciamento emocional — como padrões de ' +
      'conflito mapeáveis: como o terapeuta identifica cada um no casal, as ' +
      'substituições que Gottman propõe (pedido claro, respeito, ' +
      'responsabilidade, pausas conscientes) e as intervenções vivenciais ' +
      'que quebram o padrão: imagem mental para conflitos atuais, roleplay ' +
      'de modos (terapia do esquema) e a escultura do ciclo emocional ' +
      '(EFT) para enxergar a dor por trás do ataque — mapear o ciclo e ' +
      'intervir no padrão, com técnica. Conteúdo gratuito: "4 Cavaleiros de ' +
      'Gottman: Como EVITAR a DESTRUIÇÃO do Seu Relacionamento!" (Psi ' +
      'Descomplica, YouTube, ~9 min; exceção de duração documentada no ' +
      'cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=6v5XWDPETVA',
  },
  {
    apostila_chapter_id: 'mod10',
    apostila_lesson_id: 'mod10-a3',
    module_number: 10,
    title: 'Aula 3 — Atendimento de Idosos: Especificidades Clínicas e Técnicas de Abordagem',
    description:
      'Aula 1 do módulo de Psicologia do Envelhecimento (curso de noções ' +
      'básicas em gerontologia, FUNATI): mitos e verdades sobre o ' +
      'envelhecimento que dificultam o trabalho clínico, as diferentes idades ' +
      '(cronológica, biológica, social e psicológica) e seus impactos — o ' +
      'impacto das mudanças fisiológicas e cerebrais no idoso e em quem ' +
      'convive, os aspectos psicológicos e sociais da fase e como envelhecer ' +
      'de forma saudável: as especificidades que orientam a abordagem ' +
      'clínica. Conteúdo gratuito: "MÓDULO 5 - PSICOLOGIA DO ENVELHECIMENTO ' +
      '- AULA 1" (Dra. Maíra Mendes, FUNATI — Universidade Aberta da ' +
      'Terceira Idade, YouTube, ~27 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=hHcx-w7tk8Y',
  },
  {
    apostila_chapter_id: 'mod10',
    apostila_lesson_id: 'mod10-a4',
    module_number: 10,
    title: 'Aula 4 — Atendimento de Adolescentes: Aliança, Limites e o Que Não Dizer',
    description:
      'A psicóloga Georgiana Borges (mais de 19 anos de clínica com ' +
      'adolescentes em TCC) explica o que muda no atendimento adolescente: ' +
      'por que a abordagem TCC direcionada é mais eficaz para essa faixa, o ' +
      'imediatismo que o adolescente espera da terapia, o lugar da família ' +
      '(coadjuvante, diferente da criança), e como fazer o primeiro ' +
      'atendimento com os pais presentes (duração, roteiro e devolutivas): ' +
      'alianha e limites na prática do consultório. Conteúdo gratuito: ' +
      '"Como funciona o Atendimento Psicológico de Adolescentes?" (Mais ' +
      'Psicologos, YouTube, ~15 min).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=DsHhbLnV1No',
  },
  {
    apostila_chapter_id: 'mod10',
    apostila_lesson_id: 'mod10-a5',
    module_number: 10,
    title: 'Aula 5 — Casos Complexos: Quando Múltiplos Contextos se Sobrepõem',
    description:
      'Quais são os pacientes mais difíceis de atender na Psicologia ' +
      'Clínica? A psicóloga Ana Paula examina, sob a perspectiva do seu ' +
      'próprio campo, as características de envolvimento que complicam o ' +
      'trabalho clínico — compromisso, frequência e pontualidade, questões ' +
      'simbólicas, atenção e acuidade na sessão —, explicando por que a ' +
      'complexidade não está no diagnóstico e sim no contexto do paciente: ' +
      'a leitura de múltiplos contextos sobrepostos que a aula propõe. ' +
      'Conteúdo gratuito: "Os pacientes mais complicados de atender na ' +
      'Psicologia Clínica | Acidamente" (Ana Paula, YouTube, ~14 min; ' +
      'exceção de duração documentada no cabeçalho).',
    lesson_type: 'video_external',
    video_url: 'https://www.youtube.com/watch?v=kGuHwRmBmGs',
  },
];
