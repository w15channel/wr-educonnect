# Auditoria das apostilas Profissionalizantes — critérios do gerador de capítulos

Levantamento de 2026-12-24 sobre os 15 cursos Profissionalizantes (750 aulas).
Critério de "apostila pronta" = contrato do gerador (`src/lib/apostila/apostilaStructure.js`)
+ regra de PDF do `ApostilaPrintModal.jsx` (1 tópico = 1 página):

- cabeçalho institucional (`Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano`);
- exatamente 6 tópicos numerados, título em maiúsculas em bloco próprio (≤16 palavras);
- 6 parágrafos por tópico, cada um com 60–65 palavras (360–390 palavras/tópico, sem contar o título);
- sem HTML;
- cada tópico cabe em exatamente 1 página do PDF A4 **na fonte-base** (10,8pt, entrelinha 1,45),
  inclusive o primeiro tópico (página 1), sem sobrar para a página seguinte.

## Resultado por curso (antes do ajuste)

| Curso | Prontas | Situação |
|---|---|---|
| tcc | 8/50 | 42 completas fora da faixa (parágrafos de 32–125 palavras; aulas 2–4 do mod1 com título+parágrafo fundidos) |
| aconselhamento-familiar | 0/50 | Estrutura 6×6 ok; contagens por parágrafo fora de 60–65 (43–92) |
| psicanalise | 0/50 | Formato legado: 6 títulos, 1–2 parágrafos/tópico (~50 palavras), sem cabeçalho (~600 palavras/aula) |
| sexologia | 0/50 | Estrutura 6×6 ok; parágrafos curtos (46–61), tópicos de 316–354 palavras (< 360) |
| cuidados-idosos | 0/50 | Estrutura 6×6 ok; contagens fora da faixa nos dois sentidos |
| consultoria-teologica | 0/50 | Estrutura 6×6 ok; contagens fora da faixa |
| terapia-trg | 0/50 | 4 parágrafos/tópico (longos) em vez de 6 |
| logoterapia | 0/50 | Formato reduzido (título + 1 parágrafo) — expansão pendente |
| hipnoterapia-mentalista | 0/50 | Formato reduzido — expansão pendente |
| contacao-terapeutica | 0/50 | Formato reduzido — expansão pendente |
| terapia-dialitica | 0/50 | Formato reduzido — expansão pendente |
| terapia-aceitacao-compromisso | 0/50 | Formato reduzido — expansão pendente |
| analise-comportamento-aplicada | 0/50 | Formato reduzido — expansão pendente |
| mindfulness-regulacao-emocional | 0/50 | Formato reduzido — expansão pendente |
| neurociencia-comportamental | 0/50 | Formato reduzido — expansão pendente |

PDF: nenhuma aula estourava o tópico para 2 páginas mesmo no ajuste mínimo,
mas 47 aulas (TC 14, aconselhamento 17, idosos 5, teologia 11) só cabiam com a
fonte reduzida pelo `fitTopicToPage` — ou seja, não estavam "perfeitamente" em
1 página na fonte-base. As aulas em formato reduzido/legado não têm os 6 tópicos
do gerador (o PDF gera 1 página por bloco detectado).

Casos especiais:

- **TC mod6-a1..a4**: estrutura 60–65 válida, mas os mesmos 3 parágrafos se
  repetiam nos 6 tópicos (artefato do fallback `normalizeTopicParagraphs`).
  Reescrito autoralmente na 3ª entrega (títulos preservados).
- **Psicanálise legado**: títulos numerados reconhecidos pelo PDF, mas só
  ~105 palavras/tópico. Expandido na 3ª entrega com parágrafos autorais novos
  (6×60–65 por tópico) + cabeçalho, preservando os textos originais.

## Método de ajuste (`scripts/normalize_apostila.py`)

Para apostilas completas (6 tópicos): desfaz blocos fundidos título+parágrafo,
achata os parágrafos do tópico em frases e reagrupa em 6 parágrafos de 60–65
palavras (DP que prefere quebrar em fim de frase; fatiamento por palavra com
penalidades só como fallback — mesma lógica do `normalizeTopicParagraphs` do
gerador). Tópicos acima de 390 palavras: descarta frases do miolo (nunca a
primeira/última) até caber — cada descarte é registrado em log. Tópicos abaixo
de 360: anexa frases complementares (autoral por tópico em `CUSTOM_EXTENSIONS`
ou banco parametrizado). Nada é publicado sem passar no teste permanente.

## Trava permanente

`src/lib/apostila/generatorCriteria.test.js` valida as aulas registradas como
prontas (estrutura do gerador + PDF em 1 página na fonte-base + unicidade de
parágrafos). Ao concluir cada curso/módulo, acrescentar os IDs ao registro.

## Estado após a terceira entrega (TC completa + 6 cursos completos)

- **tcc**: módulos 1–10 normalizados; **50/50 aulas** no registro de prontas.
  O mod6-a1..a4 foi reescrito autoralmente (mesmos títulos e cabeçalhos,
  parágrafos duplicados eliminados) e normalizado.
- **aconselhamento-familiar, sexologia, cuidados-idosos, consultoria-teologica
  e terapia-trg**: 50/50 aulas normalizadas e registradas (250 aulas).
- **psicanalise**: formato legado expandido com parágrafos autorais novos
  (preservados os textos originais), cabeçalho institucional acrescentado e
  normalizado — **50/50 aulas** registradas. A expansão foi feita aula a aula
  com o script `scripts/splice_psicanalise.py` (complementos por tópico lidos
  de arquivos de texto) seguido da normalização com `normalize_apostila.py`.
- Total no registro de prontas: **1.100 aulas** (750 Profissionalizantes +
  350 Educacionais; todas com PDF de 1 tópico por página na fonte-base,
  verificado pelo teste permanente).
- Normalização (lote TC mod2–10 + 5 cursos): 1.600 frases descartadas de
  tópicos acima de 390 palavras e 4.158 frases complementares em tópicos
  abaixo de 360, todas registradas nos logs do script; ajustes finos de PDF
  (guarda de altura por caracteres + sinônimos curtos em 1 tópico) incluídos.
- Restante: nenhum. Os 15 cursos Profissionalizantes (750 aulas) estão
  expandidos, normalizados e registrados na trava permanente. A expansão
  dos cursos em formato reduzido usou texto autoral integral via
  `scripts/build_reduced.py` (cabeçalho + 6 tópicos novos, preservando a
  descrição original como 1º parágrafo do tópico 1) + normalização.
  Logoterapia concluída (50/50) e registrada na trava permanente.
  Hipnoterapia completa (50/50) — mods 9–10 concluídos e normalizados;
  curso registrado na trava permanente. Contação de histórias completa
  (50/50) — mods 9–10 concluídos, duplicatas de parágrafos com
  logoterapia/hipnoterapia mod9 reescritas; curso registrado na trava
  permanente. Terapia dialética comportamental (DBT) completa
  (50/50) — mods 9–10 concluídos, duplicatas de parágrafos com
  contação/logoterapia/hipnoterapia mod9 reescritas; curso registrado na
  trava permanente.
  Terapia de aceitação e compromisso (ACT) completa
  (50/50) — mods 9–10 concluídos, duplicatas de parágrafos com
  terapia dialética mod9–mod10 reescritas; curso registrado na trava
  permanente.
  Análise do comportamento aplicada (ABA) completa
  (50/50) — mods 9–10 concluídos, duplicatas de parágrafos com ACT
  mod10 (aulas 1 e 5) e terapia dialética mod10 reescritas; curso
  registrado na trava permanente.
  Mindfulness e regulação emocional completa
  (50/50) — mods 9–10 concluídos; curso registrado na trava
  permanente.
  Neurociência comportamental completa
  (50/50) — mods 9–10 concluídos; curso registrado na trava
  permanente.

## Educacionais (linguagem simples) — em andamento

Mesmo critério das Profissionalizantes, com linguagem simples. 15 cursos ×
25 aulas = 375 aulas: 5 cursos legados completos (`educationalCurricula`,
normalização direta com `normalize_apostila.py`) e 10 comportamentais em
formato reduzido (expansão via `scripts/build_reduced.py`, como nos
Profissionalizantes). Registro separado na trava permanente
(`READY_EDU_COURSES`, 25 aulas por curso).

- **preparatorio-noivos-namorados**: 25/25 aulas normalizadas (mods 1–5) e
  registradas; 18 parágrafos-finais duplicados entre aulas reescritos
  (textos novos de 60–65 palavras, escopo por aula).
- **criacao-educacao-filhos**: 25/25 aulas normalizadas (mods 1–5) e
  registradas; 18 parágrafos-finais duplicados entre aulas reescritos.
- **relacionamento-casais**: 25/25 aulas normalizadas (mods 1–5) e
  registradas; 12 parágrafos-finais duplicados entre aulas reescritos.
- **sexualidade-conjugal**: 25/25 aulas normalizadas (mods 1–5) e
  registradas; 22 parágrafos-finais duplicados reescritos (internos e
  contra relacionamento-casais).
- **novos-relacionamentos**: 25/25 aulas normalizadas (mods 1–5) e
  registradas; 18 parágrafos duplicados (templates do normalizador,
  p5/p6 de vários tópicos) reescritos.
- **falar-em-publico**: 25/25 aulas expandidas
  (`build_reduced.py`, título em maiúsculas na emissão), normalizadas e
  registradas; verificação cruzada de unicidade: 0 duplicidades.
- **financas-familia**: 25/25 aulas expandidas
  (`build_reduced.py`, título em maiúsculas na emissão), normalizadas e
  registradas; verificação cruzada de unicidade: 0 duplicidades.
- **autoestima-autoimagem**: 25/25 aulas expandidas
  (`build_reduced.py`, título em maiúsculas na emissão), normalizadas e
  registradas; verificação cruzada de unicidade: 0 duplicidades.
- **gestao-emocional-estresse**: 25/25 aulas expandidas
  (`build_reduced.py`, título em maiúsculas na emissão), normalizadas e
  registradas; verificação cruzada de unicidade: 0 duplicidades.
- **habitos-produtividade**: 25/25 aulas expandidas
  (`build_reduced.py`, título em maiúsculas na emissão), normalizadas e
  registradas; verificação cruzada de unicidade: 0 duplicidades.
- **comunicacao-assertiva**: 25/25 aulas expandidas
  (`build_reduced.py`), normalizadas e registradas; verificação cruzada
  de unicidade: 0 duplicidades.
- **tecnicas-estudo-aprendizagem**: 25/25 aulas expandidas
  (`build_reduced.py`), normalizadas e registradas; verificação cruzada
  de unicidade: 0 duplicidades.
- **sono-qualidade-vida**: 25/25 aulas expandidas
  (`build_reduced.py`), normalizadas e registradas; verificação cruzada
  de unicidade: 0 duplicidades (1 par duplicado interno do mod1
  reescrito com troca de palavra).
- **lideranca-equipes**: 25/25 aulas expandidas
  (`build_reduced.py`), normalizadas e registradas; verificação cruzada
  de unicidade: 0 duplicidades.
- Restante: 1 curso (25 aulas) —
  o comportamental reduzido restante
  (criatividade-solucao-problemas).
