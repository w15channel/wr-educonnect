# Auditoria de sentido das apostilas — TCC, Aconselhamento Familiar e Psicanálise

Levantamento de 2026-12-30, a pedido do mantenedor, sobre os **três primeiros
cursos Profissionalizantes** do portal:

1. **TCC** — Curso Profissionalizante de Terapia Comportamental (`src/lib/apostila/mod*.js`)
2. **Aconselhamento Familiar** (`src/lib/apostila/familia/mod*.js`)
3. **Psicanálise** — Método Psicanalítico (`src/lib/apostila/psicanalise/mod*.js`)

Objetivo: conferir, **item por item, o sentido do conteúdo** — verificar se os
textos divagam, se repetem trechos sem função ou se foram preenchidos para
atingir tamanho. Esta auditoria é **semântica**; a auditoria anterior
(`docs/apostila-profissionalizantes-auditoria.md`) foi apenas estrutural
(contagem de palavras e paginação do PDF).


## Método e limites

- Extração integral dos três cursos: **150 aulas, 900 tópicos, 5.400 parágrafos,
  ~344 mil palavras** (TCC 115.659 · Família 114.016 · Psicanálise 114.531).
- Cada um dos 900 tópicos passou por checagens individuais: parágrafos/frases
  repetidos (exatos e quase exatos, por aula, por curso e entre cursos), frases
  enxertadas que quebram a frase anterior, parágrafos cortados no meio da frase,
  frases de fechamento padronizadas (“banco de preenchimento”), relação
  título↔corpo e contaminação de conceitos de outros cursos.
- Leitura detalhada integral de aulas sinalizadas e exemplares: TCC
  mod1-a1, mod3-a2, mod5-a3 (integral), mod6-a1; Família mod1-a1, mod4-a4,
  mod7-a2; Psicanálise mod1-a1, mod2-a1/a2, mod3-a2/a3, mod6-a3, mod10-a5 —
  além dos títulos das 150 aulas e de aberturas/fechamentos de todos os módulos.
  Ou seja: os 900 tópicos foram auditados um a um pelas métricas acima, e os
  problemas encontrados foram **lidos no texto** para confirmar o sentido.

## Veredito geral

**A desconfiança se confirma — em graus muito diferentes por curso.**
Nenhuma das três apostilas é “tudo preenchimento vazio”: os trechos autorais
específicos de cada tópico são, em geral, corretos e pertinentes. O problema é
que a normalização para o critério estrutural (6 parágrafos de 60–65 palavras
por tópico) deixou três marcas:**

1. **Parágrafos cortados no meio da frase** — a divisão em blocos de 60–65
   palavras ignora fronteiras de frase: **824 de 1.800 parágrafos no TCC,
   1.083 na Família e 1.080 na Psicanálise começam com continuação de frase**
   (minúscula, ex.: *“Você não.” → “está apenas iniciando…”*, TCC mod1-a1;
   *“não é sua” → “fantasia”*, Psicanálise mod6-a3; *“herdou esse” → “legado”*,
   Família mod1-a1). Na apostila impressa/PDF isso lê como erro de revisão.
   476–924 parágrafos por curso sequer terminam com pontuação final.
2. **Frases-banco de fechamento** enxertadas ao fim de tópicos (sem acentuação:
   *“diferenca em toda a trajetoria profissional…”*), muitas com o título
   encaixado à força e restos de frase (*“Esse cuidado com O que é um
   sustenta…”*, TCC mod3-a2, tópico 1).
3. **Esqueletos repetidos**: em trechos inteiros, os 6 tópicos de uma aula são
   o mesmo molde com frases trocadas nos espaços — o aluno lê a mesma aula
   seis vezes com outra roupagem.

## Por curso

### 1) TCC — base boa, um módulo inteiro é molde repetido

- **Módulos 1, 3, 6 (amostrados e lidos):** texto autoral consistente,
  pertinente e específico (ex.: mod6-a1, reescrito — função do comportamento,
  reforço negativo, “máquina caça-níqueis afetiva” nos vícios relacionais:
  clinicamente correto e bem escrito). Sem repetição interna (0%).
- **Módulo 5, aulas 2–5 — REPROVADO para leitura corrida:** as quatro aulas usam
  o **mesmo esqueleto de 6 parágrafos por tópico**, inclusive na mesma ordem
  (*“O paciente em luto raramente se apresenta de modo linear…”*,
  *“Esses sinais não são etiquetas…”*, *“Em síntese, … o luto amadurece em
  camadas”*), trocando só 2–3 frases por tópico. **67–69% das frases de cada
  aula se repetem dentro da própria aula**; são 391 frases repetidas no módulo.
  Para completar as 60–65 palavras entram fragmentos de preenchimento:
  *“Com cuidado.”*, *“Clinicamente.”*, *“Isso exige cuidado.”* (90 ocorrências
  de fim de frase com ≤3 palavras só no módulo). A aula mod5-a1 é o texto-fonte
  do molde e está bem escrita — as demais devem ser **reescritas** a partir dela,
  não “revisadas”.
- **Módulos 2, 3, 4 e 9:** todos os tópicos terminam com o mesmo par de frases
  genéricas sem acentos (*“Esse cuidado com [título] sustenta uma pratica
  mais consistente…” / “Ao aprofundar [título], o aluno amplia seu
  repertorio…”*) — 30/30 tópicos nos módulos 2–4. É preenchimento puro, mas é
  **remoção simples** (2 frases por tópico), sem reescrever o resto.
- **Módulos 7 e 10:** sem frases-banco detectadas; restam só as quebras de
  parágrafo no meio da frase.
- Escopo: sem contaminação relevante de outros cursos nas amostras. A aula
  mod3-a2 (“Intenção Paradoxal”, conceito de Frankl) é reenquadrada em chave
  comportamental (tentativa de solução como combustível do ciclo) — aceitável,
  embora o título talvez devesse sinalizar o empréstimo.

### 2) Aconselhamento Familiar — o mais comprometido: banco de frases em tudo

- Conteúdo específico está **correto** (amostras mod1 e mod7 conferem: ECA
  arts. 5º, 13 e 18-A; CP arts. 129/136; Lei 4.119/1962; Lei 8.906/1994;
  distinções aconselhamento×terapia×mediação bem feitas). O tema sensível do
  mod7-a2 (violência) é tratado com responsabilidade, sem sensacionalismo.
- Mas o texto é **massivamente templado**: uma mesma frase-banco aparece
  **134 vezes em 35 aulas** (*“Essa pratica deliberada e acompanhada e o que
  transforma conteúdo de aula em competencia profissional…”*); outras:
  87× em 33 aulas, 77× em 32 aulas. Contagens no curso: *“A prática
  deliberada”* **284×**, *“Esta aula propõe desenvolver essa competência”*
  **214×** (quase todo tópico), *“Para o profissional, … é competência”*
  **183×**, *“Profissionais que dominam esses conceitos…”* **108×**.
- Dentro de um mesmo tópico, a mesma frase de elogio genérico se repete 3×
  (Família mod4-a4, tópico 1: *“A fundamentação apresentada sustenta decisões
  profissionais seguras…”* e *“Profissionais que dominam esses conceitos…”*
  aparecem três vezes cada). E há enxertos que **quebram a gramática**:
  *“…encaminham com precisão — e … que crianças recebem avaliações.”*
- Repetição interna média por aula **25,6%**, subindo módulo a módulo:
  mod3/mod4 ~22% → mod6 28% → **mod7–mod10 entre 38% e 41%**. Ou seja: quanto
  mais o curso avança, mais ele vira molde. Módulos 1–2 são os melhores
  (texto autoral visível, repetição interna de 2,5% e 7,7%) — servem de padrão.
- **Recomendação:** passar uma limpeza removendo o banco de frases (as trocas
  de slots específicos ficam), reescrever os tópicos dos módulos 7–10 onde o
  molde supera o conteúdo, e só então re-chunkar os parágrafos em fronteiras
  de frase.

### 3) Psicanálise — melhor texto; problema é camada de expansão redundante

- O texto autoral é **o mais bem escrito dos três**: coerente, crítico e
  preciso nas amostras (mod1-a1 surgimento/Breuer-Anna O.; mod2 primeira e
  segunda tópicas; mod3 fases libidinais e Édipo; mod6-a3 Winnicott:
  *holding*, falha tolerável e reparação — tudo correto e bem articulado).
  **Repetição interna 0%** em todas as aulas; sem divagação de escopo nas
  amostras. Títulos genéricos (ex.: “UMA FORMULAÇÃO SOBRE RELAÇÕES”) escondem
  conteúdo específico (Édipo) — problema de título, não de texto.
- O defeito está na **camada de expansão** criada para alongar o formato
  legado: ao fim de cada tópico entram 2–3 parágrafos mais simples que
  **repetem em outras palavras o que o tópico acabou de dizer** (mod6-a3:
  *“Donald Winnicott destacou a importância de um ambiente capaz de responder
  de modo suficientemente bom…”* logo após o autoral ter dito o mesmo melhor).
  Não é divagação, é redundância que dilui.
- E o **fechamento-banco** em 95 tópicos: *“Dessa forma, [título] — trabalhado
  aqui a partir de [tema] — deixa de ser apenas um conteudo da aula e se
  transforma em criterio permanente…”*, seguido de fragmentos sem acento e
  às vezes sem verbo (*“Ao aprofundar Atividade de encerramento no contexto
  de…”*, mod10-a5, tópico 6). Concentra-se nos módulos 7–8 (19–22 de 30
  tópicos).
- **Recomendação:** edição leve, não reescrita — cortar os parágrafos de
  expansão que só parafraseiam o autoral, remover os fechamentos-banco e
  corrigir as quebras de parágrafo.

## Tabela por módulo (métricas por tópico)

| Curso/Módulo | Parágrafos cortados no meio* | Tópicos c/ fecho-banco | Repetição dentro da aula (média) | Veredito |
|---|---|---|---|---|
| TCC mod1 | 95 | 2/30 | 2,0% | Bom; só re-chunkar |
| TCC mod2 | 92 | **30/30** | 0% | Bom + remover fecho-banco |
| TCC mod3 | 96 | **30/30** | 0% | Bom + remover fecho-banco |
| TCC mod4 | 91 | **30/30** | 0% | Bom + remover fecho-banco |
| TCC mod5 | 20 | 6/30 | **54,6%** | **Reescrever a2–a5** |
| TCC mod6 | 88 | 6/30 | 0% | Ótimo; limpeza leve |
| TCC mod7 | 74 | 0/30 | 0% | Bom; só re-chunkar |
| TCC mod8 | 96 | 1/30 | 0,3% | Bom; só re-chunkar |
| TCC mod9 | 84 | 22/30 | 0% | Bom + remover fecho-banco |
| TCC mod10 | 88 | 0/30 | 0% | Bom; só re-chunkar |
| Família mod1 | 104 | 21/30 | 2,5% | Bom c/ ressalvas |
| Família mod2 | 113 | 24/30 | 7,7% | Bom c/ ressalvas |
| Família mod3 | 109 | 21/30 | 22,2% | **Limpeza pesada** |
| Família mod4 | 113 | 20/30 | 22,7% | **Limpeza pesada** |
| Família mod5 | 115 | 27/30 | 14,9% | **Limpeza pesada** |
| Família mod6 | 114 | 22/30 | 28,4% | **Limpeza pesada** |
| Família mod7 | 114 | 23/30 | 37,9% | **Reescrever tópicos** |
| Família mod8 | 94 | 23/30 | 37,7% | **Reescrever tópicos** |
| Família mod9 | 89 | 21/30 | 41,4% | **Reescrever tópicos** |
| Família mod10 | 118 | 21/30 | 40,3% | **Reescrever tópicos** |
| Psicanálise mod1 | 104 | 9/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod2 | 93 | 7/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod3 | 108 | 14/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod4 | 94 | 14/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod5 | 106 | 16/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod6 | 116 | 14/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod7 | 112 | 19/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod8 | 116 | 22/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod9 | 114 | 18/30 | 0% | Ótimo; cortar expansão |
| Psicanálise mod10 | 117 | 15/30 | 0% | Ótimo; cortar expansão |

\* parágrafos começando no meio de uma frase (continuação em minúscula),
por módulo de 5 aulas (180 parágrafos).

## Causa-raiz provável

A trava permanente `generatorCriteria.test.js` exige 6 parágrafos de 60–65
palavras por tópico. Para cumprir a faixa, o pipeline de normalização
(`scripts/normalize_apostila.py` / `normalizeTopicParagraphs`) fatia o texto
por contagem de palavras — mesmo no meio da frase — e, onde falta texto,
anexa frases de um banco parametrizado (os fechamentos sem acento) ou
parafraseia o próprio tópico (expansão da Psicanálise). O critério estrutural
foi atendido; o sentido pagou o preço.

## Prioridade de correção sugerida

1. **TCC mod5 a2–a5**: reescrever (molde único com 68% de repetição interna).
2. **Família mod3–mod10**: remover o banco de frases e reescrever onde o molde
   supera o conteúdo (mod7–mod10 primeiro).
3. **Psicanálise (todos)**: cortar parágrafos de expansão redundantes e os
   fechamentos-banco; revisar títulos genéricos dos módulos 2–3.
4. **Os três cursos**: re-agrupar parágrafos em fronteiras de frase
   (faixa flexível, ex.: 45–80 palavras) em vez de fatiar em 60–65 exatos —
   e acrescentar ao teste permanente uma trava de repetição interna/frases-banco,
   para o problema não voltar nos demais cursos.

## Correção aplicada em 2026-12-30

A pedido do mantenedor, o conteúdo dos três cursos foi adequado mantendo a
distribuição **1 tópico por página (6 páginas por aula)**, com o sentido
priorizado sobre a contagem exata de palavras:

- **Limpeza**: removidas as frases-banco parametrizadas (padrões + frases em
  8+ aulas do curso), fragmentos de preenchimento, frases repetidas dentro
  da aula e paráfrases redundantes. Só na Família foram ~2.050 frases
  removidas; o texto específico restante foi preservado.
- **Reescrita**: TCC Módulo 5 aulas 2–5 reescritas por completo (o molde com
  67–69% de repetição interna), 24 tópicos autorais novos.
- **Complementos autorais**: 209 complementos sob medida
  (`scripts/apostilas_sentido_dados/suplementos.json`) nos tópicos que
  ficariam curtos para a página cheia — nenhuma frase genérica de banco.
- **Reagrupamento por frases**: os 900 tópicos foram remontados em
  6 parágrafos quebrando somente em fins de frase (DP de balanceamento).
  Resultado: **0 parágrafos começando no meio de frase** (eram 824–1.083
  por curso), todos terminando em pontuação completa.
- **Critério permanente atualizado** (`generatorCriteria.test.js`,
  `expectLessonReadySense`): parágrafos-frase de 20–95 palavras, ≥170
  palavras/tópico, nenhuma frase-banco, nenhuma frase repetida na aula,
  cabendo em 1 página na fonte-base e preenchendo ≥85% dela. Os demais
  cursos seguem no critério legado de 60–65 palavras por parágrafo.
- **`normalizeTopicParagraphs` ciente de frases**
  (`src/lib/apostilaStructure.js`): a exportação do PDF não fatia mais
  palavras no meio da frase nem repete palavras do texto-base para
  "completar" a contagem; parágrafos-sense são devolvidos intactos e o
  formato legado de 60–65 palavras continua preservado para o gerador.
- **Reprodutível**: `python3 scripts/adequar_apostilas_sentido.py --apply`
  (idempotente; dados em `scripts/apostilas_sentido_dados/`). O antigo
  `scripts/normalize_apostila.py` fica apenas para os demais cursos.

Validação: suíte completa 381 testes passando, lint limpo nos arquivos
tocados, build OK. Pendência conhecida: os outros 27 cursos ainda usam o
critério legado (parágrafos podem cortar no meio da frase na fonte);
aplicar este mesmo pipeline a eles é o próximo passo natural.
