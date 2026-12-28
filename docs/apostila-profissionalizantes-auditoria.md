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
  repetem nos 6 tópicos (artefato do fallback `normalizeTopicParagraphs`).
  Exigem reescrita de conteúdo, não apenas normalização.
- **Psicanálise legado**: títulos numerados reconhecidos pelo PDF, mas só
  ~105 palavras/tópico. Para ficar pronta precisa de expansão escrita
  (6 parágrafos de 60–65 por tópico) + cabeçalho.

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

## Estado após a segunda entrega (TC completa + 5 cursos completos)

- **tcc**: módulos 1–10 normalizados; 46/50 aulas no registro de prontas.
  mod6-a1..a4 seguem fora (parágrafos repetidos entre tópicos — reescrita).
- **aconselhamento-familiar, sexologia, cuidados-idosos, consultoria-teologica
  e terapia-trg**: 50/50 aulas normalizadas e registradas (250 aulas).
- Total no registro de prontas: **296 aulas** (todas com PDF de 1 tópico por
  página na fonte-base, verificado pelo teste permanente).
- Normalização (lote TC mod2–10 + 5 cursos): 1.600 frases descartadas de
  tópicos acima de 390 palavras e 4.158 frases complementares em tópicos
  abaixo de 360, todas registradas nos logs do script; ajustes finos de PDF
  (guarda de altura por caracteres + sinônimos curtos em 1 tópico) incluídos.
- Restante: reescrita do mod6-a1..a4 da TC, expansão da psicanálise
  (50 aulas) e dos 8 cursos em formato reduzido (400 aulas).
