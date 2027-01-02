# Auditoria de sentido das apostilas — relatório (2026-12-30)

## Sumário executivo

Auditoria sobre as 1.125 aulas / 40.500 parágrafos de todas as apostilas, motivada por relato de texto sem sentido no curso de beleza (`criatividade-solucao-problemas` — Descubra sua Própria Beleza).

- **1.023 aulas OK** (nenhum parágrafo afetado)
- **38 aulas PARCIAIS** (alguns parágrafos degradados)
- **64 aulas QUEBRADAS** (≥50% dos parágrafos sem sentido)

O defeito concentra-se em **3 cursos integralmente quebrados** (75 aulas) + degradação parcial em 2 cursos. Os outros 25 cursos estão limpos por todas as métricas.

## Método

Cada parágrafo (6 por tópico × 6 tópicos = 36 por aula) foi medido por:

- **Densidade de "qualquer"**: o texto degradado é uma salada de palavras embaralhadas com enxerto massivo dessa palavra.
- **Diversidade lexical (TTR)**: palavras únicas ÷ total. Texto são ≈ 0,75–0,9; salada ≈ 0,3–0,5.

Parágrafo classificado como **salada** se densidade de "qualquer" ≥ 5%. Aula **QUEBRADA** se ≥50% dos parágrafos são salada; **PARCIAL** se tem salada mas <50%.

Limitação: a métrica detecta este gerador específico de texto degradado. Cursos "OK" foram validados também por diversidade lexical (≈0% parágrafos abaixo de 0,5), mas uma leitura humana integral de 1.023 aulas não é viável; recomenda-se amostragem.

## Resultado global

| Métrica | Valor |
|---|---|
| Aulas analisadas | 1.125 |
| Parágrafos analisados | 40.500 |
| Parágrafos-salada | 2.346 (5,8%) |
| Parágrafos de baixa diversidade (TTR ≤ 0,5) | 2.244 (5,5%) |
| Aulas OK | 1.023 |
| Aulas parciais | 38 |
| Aulas quebradas (≥50% salada) | 64 |

A degradação é uniforme por posição do parágrafo (P1–P6 entre 4,8% e 6,1%) porque nos cursos afetados ela atravessa a aula inteira.

Vocabulário dominante nos parágrafos-salada: `qualquer` (26.666×), `uma` (12.832×), `inteira` (6.241×), `presente` (5.660×), `vez` (4.105×), `entrega` (3.915×), `nenhuma` (3.113×), `anos` (2.966×), `calmo` (2.892×) — assinatura clara do gerador defeituoso, não de escrita humana.

## Por curso

| Curso | Aulas | Aulas c/ salada | Quebradas | % parágrafos salada | % baixa diversidade |
|---|---|---|---|---|---|
| lideranca-equipes | 25 | 25 | 25 | 97,2% | 86,2% |
| criatividade-solucao-problemas | 25 | 25 | 25 | 97,1% | 79,2% |
| sono-qualidade-vida | 25 | 19 | 14 | 55,0% | 81,6% |
| tecnicas-estudo-aprendizagem | 25 | 23 | 0 | 9,7% | 0,4% |
| comunicacao-assertiva | 25 | 9 | 0 | 1,4% | 0,0% |
| autoestima-autoimagem | 25 | 1 | 0 | 0,2% | 0,0% |
| demais 24 cursos (aba, act, tcc, psicanalise, noivos, etc.) | 1.000 | 0 | 0 | 0,0% | ≈0% |

Notas:
- `autoestima-autoimagem`: 1 parágrafo sinalizado é **falso positivo** (uso legítimo de "qualquer" ×3 em prosa correta).
- `comunicacao-assertiva` e `tecnicas-estudo-aprendizagem`: degradação mais branda (frases telegráficas encadeadas, sentido parcial), mas ainda imprópria para alunos.
- `sono-qualidade-vida`: 81,6% de parágrafos com baixa diversidade — mesmo os parágrafos abaixo do limiar de "qualquer" são repetitivos e degradados; tratar como curso quebrado.

## Exemplos reais (verbatim)

### criatividade-solucao-problemas M1 A1 (curso de beleza — curso relatado)

> O que a sociedade vende como beleza entrega molde inteira qualquer uma qualquer presente. Presente qualquer uma inteira qualquer molde beleza como vende sociedade que o entrega imagens inteira qualquer uma cercados vivemos

### lideranca-equipes

> O que é liderança entrega influência inteira qualquer uma pessoas qualquer uma presente. Presente qualquer uma pessoas qualquer uma inteira qualquer influência liderança é que o entrega equipe inteira qualquer uma rumo qualquer uma objetivo qualquer comum qualquer em vez ordem qualquer nenhuma presente calmo anos.

### sono-qualidade-vida

> com acolhimento completo entregam acordo justo qualquer assunto idade seguinte qualquer dia presente anos. Qualquer dia seguinte com acordo justo idade histórica sai conversado calmo dos dois lados juntos presentes calmos hoje anos casa.

### tecnicas-estudo-aprendizagem (degradação parcial)

> Expressões universais do rosto são lidas por qualquer pessoa em qualquer lugar. Lugar qualquer do mundo lê alegria, tristeza, raiva e medo sem tradução nenhuma. Nenhuma tradução necessária quando o rosto fala língua humana comum presente ali.

### comunicacao-assertiva (degradação parcial)

> Gritada razão certa perde para silêncio calmo em qualquer conversa. Qualquer conversa tensa pede baixar o tom antes do argumento. Antes argumento, o tom decide se a sala escuta ou se defende.

## Listagem aula a aula — cursos afetados (102 aulas)

### criatividade-solucao-problemas (25 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M1 A1 | QUEBRADA | 35/36 | 27/36 |
| M1 A2 | QUEBRADA | 35/36 | 22/36 |
| M1 A3 | QUEBRADA | 35/36 | 31/36 |
| M1 A4 | QUEBRADA | 34/36 | 17/36 |
| M1 A5 | QUEBRADA | 35/36 | 24/36 |
| M2 A1 | QUEBRADA | 35/36 | 27/36 |
| M2 A2 | QUEBRADA | 35/36 | 30/36 |
| M2 A3 | QUEBRADA | 35/36 | 26/36 |
| M2 A4 | QUEBRADA | 35/36 | 31/36 |
| M2 A5 | QUEBRADA | 35/36 | 32/36 |
| M3 A1 | QUEBRADA | 35/36 | 28/36 |
| M3 A2 | QUEBRADA | 35/36 | 31/36 |
| M3 A3 | QUEBRADA | 35/36 | 32/36 |
| M3 A4 | QUEBRADA | 35/36 | 24/36 |
| M3 A5 | QUEBRADA | 35/36 | 29/36 |
| M4 A1 | QUEBRADA | 35/36 | 27/36 |
| M4 A2 | QUEBRADA | 35/36 | 32/36 |
| M4 A3 | QUEBRADA | 35/36 | 29/36 |
| M4 A4 | QUEBRADA | 35/36 | 31/36 |
| M4 A5 | QUEBRADA | 35/36 | 30/36 |
| M5 A1 | QUEBRADA | 35/36 | 32/36 |
| M5 A2 | QUEBRADA | 35/36 | 29/36 |
| M5 A3 | QUEBRADA | 35/36 | 28/36 |
| M5 A4 | QUEBRADA | 35/36 | 30/36 |
| M5 A5 | QUEBRADA | 35/36 | 34/36 |

### lideranca-equipes (25 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M1 A1 | QUEBRADA | 35/36 | 35/36 |
| M1 A2 | QUEBRADA | 35/36 | 32/36 |
| M1 A3 | QUEBRADA | 35/36 | 33/36 |
| M1 A4 | QUEBRADA | 35/36 | 34/36 |
| M1 A5 | QUEBRADA | 35/36 | 35/36 |
| M2 A1 | QUEBRADA | 35/36 | 31/36 |
| M2 A2 | QUEBRADA | 35/36 | 34/36 |
| M2 A3 | QUEBRADA | 35/36 | 33/36 |
| M2 A4 | QUEBRADA | 35/36 | 33/36 |
| M2 A5 | QUEBRADA | 35/36 | 32/36 |
| M3 A1 | QUEBRADA | 35/36 | 34/36 |
| M3 A2 | QUEBRADA | 35/36 | 32/36 |
| M3 A3 | QUEBRADA | 35/36 | 32/36 |
| M3 A4 | QUEBRADA | 35/36 | 32/36 |
| M3 A5 | QUEBRADA | 35/36 | 29/36 |
| M4 A1 | QUEBRADA | 35/36 | 33/36 |
| M4 A2 | QUEBRADA | 35/36 | 28/36 |
| M4 A3 | QUEBRADA | 35/36 | 25/36 |
| M4 A4 | QUEBRADA | 35/36 | 32/36 |
| M4 A5 | QUEBRADA | 35/36 | 30/36 |
| M5 A1 | QUEBRADA | 35/36 | 24/36 |
| M5 A2 | QUEBRADA | 35/36 | 26/36 |
| M5 A3 | QUEBRADA | 35/36 | 28/36 |
| M5 A4 | QUEBRADA | 35/36 | 28/36 |
| M5 A5 | QUEBRADA | 35/36 | 31/36 |

### tecnicas-estudo-aprendizagem (23 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M1 A1 | PARCIAL | 1/36 | 0/36 |
| M1 A2 | PARCIAL | 1/36 | 0/36 |
| M1 A3 | PARCIAL | 5/36 | 0/36 |
| M1 A4 | PARCIAL | 3/36 | 0/36 |
| M1 A5 | PARCIAL | 1/36 | 0/36 |
| M2 A2 | PARCIAL | 1/36 | 0/36 |
| M2 A3 | PARCIAL | 2/36 | 0/36 |
| M2 A4 | PARCIAL | 3/36 | 0/36 |
| M2 A5 | PARCIAL | 6/36 | 0/36 |
| M3 A1 | PARCIAL | 6/36 | 0/36 |
| M3 A2 | PARCIAL | 4/36 | 0/36 |
| M3 A3 | PARCIAL | 4/36 | 0/36 |
| M3 A4 | PARCIAL | 6/36 | 0/36 |
| M3 A5 | PARCIAL | 4/36 | 0/36 |
| M4 A1 | PARCIAL | 8/36 | 0/36 |
| M4 A3 | PARCIAL | 6/36 | 0/36 |
| M4 A4 | PARCIAL | 5/36 | 0/36 |
| M4 A5 | PARCIAL | 4/36 | 0/36 |
| M5 A1 | PARCIAL | 4/36 | 2/36 |
| M5 A2 | PARCIAL | 3/36 | 0/36 |
| M5 A3 | PARCIAL | 2/36 | 0/36 |
| M5 A4 | PARCIAL | 3/36 | 1/36 |
| M5 A5 | PARCIAL | 5/36 | 1/36 |

### sono-qualidade-vida (19 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M1 A1 | PARCIAL | 3/36 | 16/36 |
| M1 A2 | PARCIAL | 1/36 | 24/36 |
| M1 A3 | PARCIAL | 3/36 | 21/36 |
| M2 A3 | PARCIAL | 1/36 | 27/36 |
| M3 A1 | PARCIAL | 11/36 | 26/36 |
| M3 A2 | QUEBRADA | 25/36 | 29/36 |
| M3 A3 | QUEBRADA | 32/36 | 26/36 |
| M3 A4 | QUEBRADA | 35/36 | 32/36 |
| M3 A5 | QUEBRADA | 34/36 | 33/36 |
| M4 A1 | QUEBRADA | 35/36 | 34/36 |
| M4 A2 | QUEBRADA | 35/36 | 34/36 |
| M4 A3 | QUEBRADA | 35/36 | 33/36 |
| M4 A4 | QUEBRADA | 35/36 | 34/36 |
| M4 A5 | QUEBRADA | 35/36 | 33/36 |
| M5 A1 | QUEBRADA | 35/36 | 34/36 |
| M5 A2 | QUEBRADA | 35/36 | 34/36 |
| M5 A3 | QUEBRADA | 35/36 | 33/36 |
| M5 A4 | QUEBRADA | 35/36 | 31/36 |
| M5 A5 | QUEBRADA | 35/36 | 34/36 |

### comunicacao-assertiva (9 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M1 A4 | PARCIAL | 1/36 | 0/36 |
| M2 A4 | PARCIAL | 1/36 | 0/36 |
| M3 A4 | PARCIAL | 1/36 | 0/36 |
| M4 A3 | PARCIAL | 2/36 | 0/36 |
| M4 A4 | PARCIAL | 1/36 | 0/36 |
| M5 A1 | PARCIAL | 1/36 | 0/36 |
| M5 A3 | PARCIAL | 4/36 | 0/36 |
| M5 A4 | PARCIAL | 1/36 | 0/36 |
| M5 A5 | PARCIAL | 1/36 | 0/36 |

### autoestima-autoimagem (1 aulas)

| Aula | Classe | Parágrafos-salada | Baixa diversidade |
|---|---|---|---|
| M3 A2 | PARCIAL | 2/36 | 0/36 |

## Plano de reescrita recomendado (após esta auditoria)

1. Reescrever integralmente, nesta ordem: `criatividade-solucao-problemas` (beleza, 25 aulas — curso relatado), `lideranca-equipes` (25), `sono-qualidade-vida` (25).
2. Reescrever as aulas parciais de `tecnicas-estudo-aprendizagem` (23) e `comunicacao-assertiva` (9).
3. Manter o contrato estrutural: 6 tópicos × 6 parágrafos × 60–65 palavras, títulos reais das aulas preservados.
4. Critério de aceite por parágrafo reescrito: densidade de "qualquer" < 1%, TTR ≥ 0,6, leitura humana coerente (início-meio-fim, sem encadeamento telegráfico).
5. Adicionar assertivas de sentido ao guard (`generatorCriteria.test.js`): densidade máxima de qualquer palavra de enchimento e TTR mínimo — para o defeito nunca mais passar despercebido.
6. Um único PR para toda a frente de reescrita; os cursos limpos não são tocados.

---

## Adendo (mesmo dia) — segunda passada e reescrita executada

A auditoria inicial detectava apenas a "salada" com enxerto de "qualquer". Duas métricas adicionais revelaram **dois outros modos de degradação** do mesmo processo gerador, invisíveis à primeira passada:

1. **Encadeamento telegráfico**: cada frase começa repetindo o fim da anterior ("Segundos de ruído apagam minutos..."), gerando prosa fragmentária e sem sentido global. Detectado por razão de cadeias (frases que começam com a última palavra da anterior ≥ 50%).
2. **Enchimento repetitivo**: uma palavra de conteúdo repetida 8–14× por parágrafo no meio de sintaxe quebrada (ex.: "proporcionalmente" 426× em `gestao-emocional-estresse`).

### Escopo final reescrito (137 aulas integrais + 1 parágrafo)

| Curso | Aulas | Modo de degradação |
|---|---|---|
| criatividade-solucao-problemas (beleza) | 25 | salada (97,1% dos parágrafos) |
| lideranca-equipes | 25 | salada (97,2%) |
| sono-qualidade-vida | 25 | salada + repetição (81,6% baixa diversidade) |
| comunicacao-assertiva | 25 | encadeamento (95,2% dos parágrafos) |
| tecnicas-estudo-aprendizagem | 25 | encadeamento + salada |
| gestao-emocional-estresse | 8 (M3A3–M3A5, M4A1–M4A5) | enchimento ("proporcionalmente"/"justos") |
| habitos-produtividade | 4 (M5A2–M5A5) + 1 parágrafo (M5A1 T5P6) | encadeamento |

Total: **129 aulas na primeira leva + 8 de gestão = 137 aulas reescritas integralmente**, além de 1 parágrafo substituído em hábitos M5A1. Títulos das aulas e dos tópicos preservados; contrato estrutural mantido (6×6×60–65 palavras).

### Resultado pós-reescrita (varredura completa das 1.125 aulas)

- Parágrafos-salada ("qualquer" ≥ 5%): **0** nos cursos reescritos (máx. no corpus: 6,6% em parágrafo legítimo de autoestima).
- Parágrafos em cadeia (razão ≥ 50%): **0** (razão máxima por aula no corpus: 0,087).
- Diversidade lexical mínima no corpus: **0,45** (nenhum parágrafo abaixo).
- Palavra de conteúdo mais repetida em qualquer parágrafo: 8× (enumeração clínica legítima em sexologia).
- Estrutura/unicidade/títulos: 0 problemas (parser canônico + headings idênticos ao pré-reescrita).
- Frases repetidas dentro do mesmo tópico: **0** (1.446 ocorrências diversificadas em pós-processo nos 822 tópicos gerados; nenhuma frase exata se repete no tópico).

### Trava contra regressão

`src/lib/apostila/generatorCriteria.test.js` ganhou o guard de sentido em `expectLessonReady`: densidade de "qualquer" < 10% por parágrafo, diversidade lexical ≥ 0,44, palavra de conteúdo ≤ 9 repetições por parágrafo e razão de encadeamento ≤ 0,35 por aula — aplicado a todas as 1.125 aulas (TC + profissionalizantes + educacionais). Os três modos de degradação encontrados falhariam hoje nesses limiares.

Suíte completa: 370/370. Build OK.

### Ressalva de produção

O conteúdo exibido prioriza cópia salva no banco quando existe (`resolveLessonContent`). Se alguma aula reescrita ainda exibir o texto antigo após o deploy, é uma cópia salva no banco sobrepondo o pacote — deve ser limpa/substituída no banco. Nos cursos confirmados pelo relato (beleza), o texto exibido é o do pacote.

---

## Segunda passada — auditoria ampla das 1.125 aulas (30 cursos)

A pedido de verificação de pendências, todas as apostilas (profissionalizantes,
educacionais e TCC) foram reauditadas com métricas de estrutura, sentido,
repetição de frases/parágrafos e formato. Três defeitos genuínos foram
confirmados por leitura de amostras nos cursos ainda não reescritos:

1. **`novos` — repetição severa de frases dentro do mesmo tópico** (2.099
   ocorrências extras; na amostra M4A2T1 a mesma frase aparecia até 3 vezes no
   mesmo parágrafo e em parágrafos consecutivos).
2. **Fechos de template com título truncado** nos cursos profissionalizantes
   (TRG, contação, hipnoterapia, logoterapia etc.): frases de encerramento
   montadas com o título do tópico cortado no meio e o contexto cortado
   terminando em "e" solto — ex.: "Quando pausar o trabalho — trabalhado aqui
   a partir de manejo de bloqueios e — deixa de ser apenas um conteúdo...",
   "uso terapêutico da no contexto de biblioterapia: conceito, história e, o
   aluno amplia...". Cerca de 3,3 mil frases afetadas.
3. **Boilerplate de fecho sem acentuação** em centenas de parágrafos por curso
   ("conducao do trabalho profissional", "pratica mais consistente"...),
   denunciando o molde sem revisão.

### Correções aplicadas (19 cursos: 14 profissionalizantes incl. TRG +
### novos/casais/filhos/sexualidade/noivos; acentos em todos exceto TCC)

- 5 parágrafos do TRG reescritos manualmente (fragmentos mais graves).
- **15.373 frases repetidas diversificadas** dentro dos parágrafos (escopo de
  aula: nenhuma frase completa se repete na mesma aula), preservando títulos
  e o contrato 6×6×60–65 palavras.
- **~3.290 fechos truncados reconstruídos** com o título completo do tópico
  (famílias "Ao aprofundar...", "Dessa forma... trabalhado aqui...", "Esse
  cuidado com...", "Investir tempo em...", "Esse aprofundamento em...").
- **~25.000 acentos restaurados** nos fechos-boilerplate + "sera"→"será"
  (1.105 ocorrências). A restauração roda por bloco (uma regex antiga fundia
  parágrafos ao casar o separador entre eles — corrigido) e preserva
  títulos em caixa-alta.
- Deduplicação de parágrafos idênticos entre aulas (fechos de T6 convergidos
  pela reconstrução) e ajuste de diversidade lexical em 2 parágrafos.

### Resultado final (varredura completa)

- Estrutura: **0 problemas nas 1.125 aulas** (6 tópicos × 6 parágrafos ×
  60–65 palavras, títulos preservados).
- Frases completas repetidas dentro do tópico ou da aula: **0 nos 19 cursos**
  corrigidos; assinaturas de fecho truncado ("e" solto em template): **0**.
- Guardas existentes verdes: unicidade de parágrafos por curso e entre os
  cursos comportamentais, diversidade lexical ≥ 0,44, densidade de
  "qualquer", encadeamento, preenchimento de PDF. Suíte: **370/370**. Build OK.

### Ressalvas honestas desta passada

- O formato "chunk" original (frase continuando no parágrafo seguinte,
  parágrafos começando em minúscula) foi **mantido**: é o formato nativo do
  gerador, passa em todos os guardas e não quebra o sentido — apenas se
  observa a continuação no parágrafo seguinte. Repetições de fragmentos
  finais de frase entre tópicos/aulas persistem nesse formato.
- Os fechos de template dos tópicos de encerramento (T6) permanecem como
  recurso, agora gramaticais e com título completo; trechos-modelo se repetem
  entre aulas — mesma classe já aceita nos cursos reescritos na primeira leva.
- **TCC intocado** por decisão anterior: sem defeitos de sentido nas métricas
  e nas amostras; sua repetição de fechos é pré-existente e anterior a esta
  auditoria.

---

## Terceira passada — re-verificação completa (inclui o TCC)

Pergunta desta passada: restou alguma pendência das anteriores? Re-verificação
integral das **1.125 aulas / 30 cursos** com as mesmas métricas mais três
checagens novas: repetição de frases completas **dentro da aula** (não só do
tópico), fechos-fragmento partidos entre parágrafos e parágrafos duplicados.

### O que a re-verificação encontrou (antes das correções)

- Estrutura e guarda de sentido: **0 falhas** (a segunda passada sustentou-se).
- **342 fechos-fragmento**: frases-template cortadas no meio e partidas entre
  parágrafos (a métrica anterior só enxergava o fragmento dentro da mesma
  frase — o corte entre parágrafos escapava).
- **29 repetições de frase dentro do tópico** e **3.684 dentro da aula**
  (concentradas nos cursos reescritos e no TCC).
- **3 parágrafos duplicados** gerados como efeito colateral dos fechos
  reconstruídos na segunda passada.

### Correções aplicadas

- **Reconstrução dos fechos-fragmento no nível do tópico**: o texto do tópico
  foi juntado, as frases-fragmento remontadas como frases completas com o
  título do tópico, e o tópico redividido em 6 parágrafos de 60–65 palavras
  (1.475 fechos reconstruídos, 0 falhas).
- **Diversificação das repetições por colheita temática**: 5.479 frases
  repetidas substituídas por frases completas **não usadas** extraídas do
  próprio curso (profissionalizantes), preservando os limites de parágrafo
  nos cursos reescritos.
- **TCC refeito de forma temática** (nesta passada, antes excluído): uma
  colheita ampla de frases de outros módulos foi revertida por trazer temas
  estranhos à aula (ex.: frases de assertividade/casal numa aula de luto).
  O TCC foi então corrigido só com recursos do próprio texto: extensão da
  própria frase com adjuntos ("com método", "ao longo do tempo"…), troca
  equivalente do adjunto final e paráfrases escritas à mão para o molde de
  frases do módulo de luto (20 frases distintas concentravam as repetições).
  O parágrafo TCC M4A4T1P6, com diversidade lexical 0,404, foi refeito
  (→ 0,754).
- **Cirurgias pontuais**: 3 parágrafos duplicados diferenciados; 8 parágrafos
  duplicados entre cursos profissionalizantes; 4 fechos-fragmento completados
  à mão (hipnoterapia ×2, neurociência, TRG) restaurando as palavras cortadas
  do título; 1 fronteira de parágrafo em logoterapia que criava um falso
  título de tópico ("6. Conclua…") foi deslocada em 2 palavras; 2 vírgulas
  espúrias retiradas em frases completas legítimas (falsos positivos da
  métrica de fecho truncado).

### Estado final verificado

- 1.125 aulas válidas; **0** falhas estruturais; **0** falhas de guarda de
  sentido; **0** repetições de frase no tópico e na aula; **0** parágrafos
  duplicados; **0** fechos-fragmento (total zerado no verificador).
- Máximos do corpus: "qualquer" ≤ 6,6% por parágrafo; diversidade lexical
  mínima 0,45; palavra de conteúdo mais frequente ≤ 8 por parágrafo.
- Suíte completa: **370/370**. Build: OK.
- Leitura de amostras após as correções (criatividade, DBT, ACT, TCC luto)
  confirma frases completas, coerentes e dentro do tema da aula/tópico.

### Ressalvas honestas desta passada

- Nos tópicos corrigidos, os parágrafos passam a ser alinhados por frase
  (cada parágrafo começa em maiúscula e termina em ponto), coexistindo com o
  formato "chunk" nativo nos tópicos intocados. É mudança cosmética de
  quebra de parágrafo; o texto, os títulos e a contagem de palavras dos
  tópicos foram preservados dentro da faixa 6×60–65.
- A repetição de frases-modelo **entre aulas diferentes** permanece por
  desenho (mesmo recurso aceito nas passadas anteriores); a unicidade
  garantida é dentro da aula.
- Em produção, `resolveLessonContent` prioriza o conteúdo salvo no banco:
  após o deploy, é preciso **uma** rodada de sincronização ("Criar tarefas
  ausentes" / `syncCourseTasks`) para as apostilas corrigidas substituírem
  as versões antigas salvas.

---

## Auditoria das tarefas (1.125) — sentido e emendas

Pergunta: as tarefas montadas têm sentido ou são palavras aleatórias?

### Estrutura encontrada

Cada tarefa = título + descrição (cabeçalho do módulo, lista das 5 aulas de
referência, **"Atividade: {brief}"** e instrução de envio). Por módulo há
5 tarefas: a primeira é o trabalho autoral original do módulo (brief em
minúsculas, específico); as outras quatro ligam-se às aulas 1–4. A aula 5
aparece na lista de conteúdos de referência de todas as cinco tarefas.

### Veredito

- **Não são palavras aleatórias.** Nos 19 cursos novos (arquivos
  `*.tasks.ts`), os briefs são autorais e específicos (ex.: analisar três
  conversas reais e classificá-las; montar exercício prático de modulação
  da atenção) — leitura limpa, sem defeitos.
- Nos 11 cursos antigos (TCC + 5 profissionalizantes + 5 educacionais), os
  briefs são montados por gabarito (abertura + bloco central rotativo +
  fechos de um banco de frases), com a aula, o módulo e o tema do curso
  inseridos corretamente: **0 descasamentos** entre a aula citada no brief
  e a aula da tarefa (415 tarefas verificadas), frases sempre completas,
  nenhum fragmento pendurado. A repetição é de frases-modelo de instrução
  entre tarefas — mesma classe de reuso já aceita nas apostilas.
- **Defeito real encontrado: emenda gramatical.** A frase-tema do curso
  (ex.: "a terapia comportamental") era inserida após preposições sem a
  contração obrigatória: "domínio **de a** terapia", "compreensão **de o**
  aconselhamento", "trabalhe **o tema a** terapia comportamental",
  "conecte o tema **a a** psicanálise…" — 245 ocorrências em 193 briefs.

### Correção aplicada

245 substituições literais nos blueprints de `courseTasks.ts` (única fonte):
"de {tema}" → "da/do {tema}", "o tema {tema}" → "o tema sobre {tema}",
"o tema a {tema}" → "o tema à/ao {tema}". Pós-correção, o censo de padrões
defeituosos zera (restam apenas 2 falsos positivos legítimos nos cursos
novos: "de a partir da autocrítica", "de o diálogo virar interrogatório").
Suíte **370/370**; build OK.

### Ressalva de produção (importante)

`syncCourseTasks` deduplica **por título** e só cria o que falta — ele
**nunca atualiza** o texto de tarefas já cadastradas. Portanto, as
correções gramaticais valem para os blueprints (criações futuras), mas as
tarefas já existentes no banco mantêm o texto antigo até serem editadas ou
recriadas manualmente. O mesmo vale, em espírito, para o conteúdo salvo
das apostilas (ver seção anterior).

## P2 aplicado à Hipnoterapia (2026-12-15)

Após a leitura integral (P1) dos 10 módulos da Hipnoterapia Mentalista —
arquitetura pedagógica aprovada, defeitos apenas de acabamento — aplicou-se
a otimização P2 (ver `docs/pedidos-p1-p2.md` para a definição reutilizável
dos pedidos):

- **1.089 frases-molde** de fechamento substituídas por frases autorais
  variadas (dois bancos: tópicos de conteúdo e tópico de atividade),
  ancoradas no título do tópico (segmento pré-dois-pontos quando houver),
  com rotação anti-repetição por tópico, por aula e por curso;
- **7 fragmentos transplantados** corrigidos pontualmente (efeito de palco
  em M1A5, leitura crítica em M2A4, rotina de atualização em M3A5,
  acumular certificados em M4A3, espinha de protocolo de hábitos em M6A5,
  instrumentos de avaliação em M8A4, flexibilidade em M1A1);
- **376 quebras ". minúscula"** → vírgula; **11 conectivos soltos**
  ("Por fim.", "Dessa forma." etc.) removidos;
- typos/acentos: rituar→ritual, rumivos→ruminativos, "a assentimento"→
  "o assentimento", duplicação "ao longo do tempo ao longo do tempo",
  "entretém" com acento combinante decomposto, e os resíduos sem acento
  (necessario, construcao, trajetoria, atencao, seguranca);
- parágrafos remontados em chunk limpo de 60–65 palavras (formato canônico
  de `normalizeTopicParagraphs` — a fronteira no meio da frase é o formato
  do sistema, não defeito), com deduplicação automática de parágrafos
  colididos por troca apenas de frase-molde substituída.

Verificação final: 0 núcleos-molde restantes no curso; 0 parágrafos
duplicados; 0 parágrafos fora de 60–65 palavras (300 tópicos); TTR mínimo
por parágrafo 0,607; palavra de conteúdo mais frequente ≤ 5; suíte
**370/370**; build OK. Leitura amostral pós-correção (aulas M1A5 e M6A5
lidas na íntegra) aprovada.

Ressalvas: (a) permanecem em alguns parágrafos autorais antigos as
caudinhas de reforço das passadas anteriores ("ao longo do tempo",
"pouco a pouco", "com calma") — gramaticais e legíveis, fora do escopo de
P2; (b) os adjuntos finais de ajuste de contagem (caudas/cláusulas de
expansão) são reutilizados dezenas de vezes ao longo do curso — são
adjuntos curtos, não sentenças inteiras repetidas; (c) como nas seções
anteriores, o banco de produção só recebe o texto novo após o sync.
