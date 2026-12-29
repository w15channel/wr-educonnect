# Auditoria — Padrão de disponibilidade de conteúdos do TCC e replicação nos demais cursos

Data: 2026-12-29 · Escopo: os 30 cursos do portal. O TCC (Terapia Comportamental,
`id: 'tcc'`) é o curso-modelo histórico; esta auditoria levanta o que ele tem de
completo, compara com os outros 29 e aponta o que já foi replicado, o que falta
e o que depende de decisão/conteúdo novo.

## 1. O padrão TCC (o que o curso-modelo entrega)

| Dimensão | TCC |
|---|---|
| Portal | `available: true` (único dos 30); `video` + `introVideo` + `introAudio` |
| Apostila | `src/lib/apostila/mod1.js`–`mod10.js`, formato objeto (id/título expressivo/color/lesson com id+content); 50 aulas, média de 2.313 palavras/aula, 6 tópicos × 6 parágrafos |
| Currículo/ementa | 10 módulos × 5 aulas (via `courseSyllabus.js`, caminho próprio) |
| Vídeos por aula | `src/lib/lessonVideos/mod1.js`–`mod10.js` (YouTube, 1 por aula, importáveis pelo admin) |
| Tarefas | 10 (1 por módulo, enunciado de módulo em `courseTasks.ts`) |
| Provas | 10 módulos × (5 objetivas + 5 discursivas) em `courseExams.ts`; gabarito concentrado na alternativa 1 (36/50), sem alternativa 3 |
| Extras | Temas de debate derivados da apostila (`debateTopics.js` importa só os mods do TCC); podcasts e certificados usam `course \|\| 'tcc'` como padrão em vários pontos do sistema |

## 2. Matriz comparativa (30 cursos)

| Curso | Portal disponível | Mídias portal | Apostila | Vídeo/aula | Tarefas | Provas |
|---|---|---|---|---|---|---|
| tcc | **sim** | vídeo+intro+áudio | 10 mods (raiz) | sim (10 mods) | 10 | 10×(5+5) |
| psicanalise | não | vídeo+intro | 10 mods | parcial (`psicanalise.js`) | 10 | 10×(5+5) |
| sexologia | não | vídeo+intro | 10 mods | não | 10 | 10×(5+5) |
| aconselhamento-familiar | não | vídeo+intro | 10 mods (`familia/`) | não | 10 | 10×(5+5) |
| cuidados-idosos | não | vídeo+intro | 10 mods (`idosos/`) | não | 10 | 10×(5+5) |
| consultoria-teologica | não | vídeo+intro | 10 mods (`teologia/`) | não | 10 | 10×(5+5) |
| 5 educacionais legados | não | vídeo+intro | 5 mods cada | não | 5 cada | 5×(5+5) cada |
| 9 profissionalizantes novos (behavioral) | não | vídeo+intro | 10 mods cada (750KB±) | não | 50 cada | 10×(5+5) cada |
| 10 educacionais novos (behavioral) | não | vídeo+intro | 5 mods cada | não | 25 cada | 5×(5+5) cada |

## 3. O que já foi replicado com sucesso

- **Profundidade da apostila.** Todos os cursos atingem o mesmo contrato do TCC
  (6 tópicos × 6 parágrafos × 60–65 palavras ≈ 2.300 palavras/aula): 1.125 aulas
  registradas no guard permanente (`generatorCriteria.test.js`, 30/30).
- **Tarefas — padrão superado.** TCC tem 1 tarefa/módulo; os 19 cursos novos têm
  5/módulo com enunciados ≥500 caracteres (após a revisão de qualidade de dez/2026).
- **Provas completas em todos os cursos** (5 objetivas + 5 discursivas por módulo),
  no mesmo formato do TCC.
- **Mídias de abertura** (`video` + `introVideo`) presentes nos 30 cursos.

## 4. Lacunas em relação ao modelo TCC

1. **`available: true` só no TCC.** Os outros 29 cursos estão com
   `available: false` no `portalCourses.js`: para o aluno aparecem como
   "Em breve" (ou "Em preparação · acesso interno" para a equipe) e o lobby
   bloqueia a entrada. O conteúdo está pronto (apostila, tarefas, provas) —
   falta apenas a decisão de lançamento curso a curso. **Depende de decisão.**
2. **`introAudio` só no TCC.** Os demais cursos não têm áudio de abertura.
   Depende de gravação/voz (conteúdo novo).
3. **Vídeos por aula só no TCC** (e seed parcial de Psicanálise). Os demais
   cursos não têm `lessonVideos`. Depende de curadoria de vídeos públicos
   por aula (conteúdo novo, pode ser feito em lote por curso).
4. **Temas de debate só do TCC.** `debateTopics.js` importa exclusivamente os
   módulos do TCC. Generalizar para derivar dos currículos dos demais cursos
   é mudança de código viável (sem conteúdo novo).
5. **Gabaritos monótonos nas replicações (corrigido).** Os bancos replicados
   concentravam a resposta correta numa única alternativa (em 9 arquivos, 100%
   na mesma posição: aluno passava marcando sempre a mesma letra). O TCC varia
   (0/1/2), embora concentre 72% na alternativa 1. Correção aplicada a todos os
   cursos exceto o TCC: rotação determinística das alternativas até distribuição
   uniforme ≈25% por posição, verificado questão a questão (mesma resposta
   correta, só mudou de lugar). O gabarito do próprio TCC não foi alterado.
6. **Formato da apostila.** TCC usa objetos com títulos expressivos
   ("Aula 1 — Introdução…: o Olhar que Transforma Vidas") e cores por módulo;
   os demais usam lista de textos com títulos de currículo. Cosmético/estrutural:
   o guard de PDF cobre os dois formatos. Replicar títulos expressivos é trabalho
   de conteúdo, não de código.
7. **Defaults `course || 'tcc'`.** Podcasts, Certificadora e o plano de liberação
   de módulos tratam o TCC como curso padrão. Funciona, mas registrar que é
   herança do modelo, não regra de negócio.

## 5. Roteiro de replicação recomendado (priorizado)

1. **Lançamento (decisão):** ligar `available: true` curso a curso conforme o
   plano comercial — é o que transforma conteúdo pronto em curso vendável.
2. **DebateTopics generalizado (código):** derivar os temas de debate de cada
   curso a partir do seu currículo, como já ocorre com o TCC.
3. **Vídeos por aula (conteúdo, por curso):** repetir o padrão
   `lessonVideos/modN.js` do TCC, um vídeo público por aula.
4. **`introAudio` (conteúdo):** narrar a abertura dos demais cursos no mesmo
   formato do TCC.
5. **Gabarito do TCC (decisão):** se quiserem o padrão-ouro também no modelo,
   rebalancear as 50 objetivas do TCC (hoje 72% na alternativa 1).

## 6. Prontidão comercial (verificado em 2026-12-29)

Critérios essenciais auditados curso a curso (30 cursos): portal completo
(título, qualificação, descrição, ícone, tema, vídeo e introVideo); apostila
completa no contrato (50/25 aulas); tarefas completas (contagem por desenho,
enunciados íntegros; ≥500 caracteres nos cursos novos); provas íntegras
(módulos × 5 objetivas com 4 alternativas + 5 discursivas, sem questões
duplicadas, gabarito não monótono ≤60% numa posição).

- **29 cursos atendem a todos os critérios essenciais** (todos exceto o TCC).
- **TCC:** atende tudo exceto o próprio gabarito (72% das objetivas na
  alternativa 1) — não alterado, aguardando decisão.
- Na auditoria, 3 artefatos de cabeçalho colados no corpo de aulas de
  Logoterapia (mods 6 e 9) foram removidos.
- Diferenciais que **não** bloqueiam a prontidão essencial: vídeos por aula
  (presentes só em TCC e Psicanálise) e `introAudio` (só TCC).

### Certificados com arte exclusiva por curso

Para os cursos aprovados nos critérios essenciais, foi criada arte de frente
exclusiva por curso (moldura institucional azul-marinho/dourada, centro limpo,
motivo próprio do tema, quadrado do QR no canto inferior direito), servida de
`public/certificates/<curso>.jpg` e selecionada automaticamente por
`course_slug` (`src/lib/certificateArt.js` + `CertificateFront`): prioridade
template explícito do admin > arte do curso > template salvo > arte oficial.

- Geradas: os 6 profissionalizantes antigos + 5 educacionais legados (lote 1),
  os 9 profissionalizantes behavioral + falar-em-publico (lote 2) e os 9
  educacionais restantes (lote 3: financas-familia, autoestima-autoimagem,
  gestao-emocional-estresse, habitos-produtividade, comunicacao-assertiva,
  tecnicas-estudo-aprendizagem, sono-qualidade-vida, lideranca-equipes e
  criatividade-solucao-problemas) — **29/29 cursos com arte exclusiva**
 zen (TCC mantém a oficial). Motivos do lote 3: balança, flor de lótus, onda
  circular, muda com duas folhas, pena de escrever, rosto em perfil, árvore da
  vida, rosa dos ventos e borboleta.
- TCC mantém a arte oficial vigente, coerente com sua prontidão exceto o
  gabarito assinalado acima.
- Preenchimento do PDF da apostila conferido nos 6.750 tópicos (30 cursos): o
  exportador passou a ampliar a fonte (10,8→13,5pt, respiro de entrelinha até
  1,58) para completar a página — mínimo de 90% de preenchimento garantido pelo
  guard `generatorCriteria.test.js`. Relatório completo em
  `docs/preenchimento-pdf.md`.
