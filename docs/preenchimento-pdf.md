# Preenchimento de página do PDF da apostila — conferência completa

**Data:** 2026-12-15 · **Abrangência:** 30 cursos, 1.125 aulas, 6.750 tópicos (todos os tópicos do sistema).

## Origem

Relato do usuário: no PDF da apostila, tópicos como **TCC Módulo 1, Aula 1, Tópicos 1 e 2** não preenchem a página — sobra espaço vazio grande no rodapé da página do tópico. Pedido: conferir **todos** os cursos e corrigir todos os casos.

## Método

Medida reproduzível com as métricas exatas do exportador (`ApostilaPrintModal.jsx`): jsPDF, fonte-base 10,8pt, entrelinha 1,45, mesma largura/altura útil (página 1 tem área menor por causa do cabeçalho; tópicos seguintes idem). Para cada tópico: `fill = altura do corpo ÷ área útil da página`. O guard existente (`generatorCriteria.test.js`) só verificava caber (`fill ≤ 100%`) — **não havia nenhuma checagem de preenchimento mínimo**, por isso o problema era invisível aos testes.

### Diagnóstico (configuração antiga — fonte fixa no máximo em 10,8pt)

- Distribuição do fill na fonte-base: p1 63,8% · p10 68,6% · p25 71% · **mediana 75,8%** · p75 78,2% · p90 85,4% · máx 99,8%.
- Tópicos com fill < 70%: **1335** de 6.750.
- Tópicos com fill < 75%: **3058** de 6.750.
- Tópicos com fill < 80%: **5157** de 6.750.
- Tópicos com fill < 82%: **5717** de 6.750.
- Tópicos com fill < 85%: **6039** de 6.750.
- Tópicos com fill < 88%: **6328** de 6.750.
- Tópicos com fill < 90%: **6470** de 6.750.

Causa-raiz: o conteúdo foi calibrado (6 parágrafos × 60–65 palavras) para **caber** em uma página, nunca para **preenchê-la**; e o exportador só sabia *reduzir* a fonte quando estourava — nunca aumentá-la para completar a página. Nenhum tópico estourava (máx. 99,8%), mas a imensa maioria deixava 15–35% da página em branco.

### Exemplo relatado pelo usuário (TCC · Módulo 1 · Aula 1)

| Tópico | Título | Palavras | Fill (10,8pt) | Fonte ajustada | Fill após ajuste |
|---|---|---|---|---|---|
| T1 | BEM-VINDO AO INÍCIO DE UMA NOVA FORMA DE ENXERGAR O SER HUMANO | 363 | 82,6% | 11,8pt | **98,8%** |
| T2 | O QUE É TERAPIA COMPORTAMENTAL DE VERDADE | 381 | 78,2% | 12pt | **94,2%** |
| T3 | A PRIMEIRA CURIOSIDADE QUE ENCANTA: TODO COMPORTAMENTO CONTA UMA HISTÓRIA | 377 | 80,4% | 12pt | **99,6%** |
| T4 | OS CONCEITOS QUE VOCÊ VAI LEVAR PARA A VIDA | 379 | 80,6% | 12,6pt | **95,8%** |
| T5 | POR QUE ESSA FORMAÇÃO PODE MUDAR VOCÊ TAMBÉM, SENSO DE PERTENCIMENTO | 368 | 77,9% | 12,4pt | **99,9%** |
| T6 | HORA DE COLOCAR EM PRÁTICA E INICIAR SUA JORNADA | 368 | 75,8% | 12,6pt | **98,6%** |

## Correção aplicada

`fitTopicToPage` (exportador) passou a **subir** a fonte a partir da base 10,8pt, em passos de 0,2pt até o teto de 13,5pt, parando no maior tamanho que ainda cabe na página — a página fica completa sem nenhuma alteração de conteúdo. Se mesmo assim a sobra passar de 10% (o próximo salto estouraria a página), aplica um leve respiro de entrelinha (1,45 → até 1,58) no mesmo tamanho de fonte. O guard ganhou o critério espelhado: **fill mínimo de 90% após o ajuste** (`MIN_FILL_AFTER_FIT`) para todos os tópicos dos 30 cursos — regressão volta a ser detectada automaticamente.

### Resultado (após o ajuste)

- Fill após ajuste: mínimo **90,2%** · p5 94,2% · mediana 98,5% · máximo 99,9%.
- Tópicos abaixo de 90% após o ajuste: **0** (de 6.750).
- Tópicos que usaram o respiro de entrelinha (1,48–1,57): **10** — listados abaixo.
- Distribuição das fontes finais aplicadas pelo exportador: 10,8pt: 49 · 11pt: 46 · 11,2pt: 118 · 11,4pt: 154 · 11,6pt: 296 · 11,8pt: 332 · 12pt: 664 · 12,2pt: 615 · 12,4pt: 746 · 12,6pt: 1084 · 12,8pt: 457 · 13pt: 1373 · 13,2pt: 300 · 13,4pt: 516.

Tópicos com respiro de entrelinha:

| Curso | Módulo | Aula | Tópico | Fonte | Entrelinha | Fill |
|---|---|---|---|---|---|---|
| aconselhamento-familiar | 7 | 5 | 3 | 11,6pt | 1,57 | 95,5% |
| consultoria-teologica | 1 | 3 | 1 | 11pt | 1,57 | 96,5% |
| hipnoterapia-mentalista | 10 | 2 | 5 | 13pt | 1,57 | 96,9% |
| contacao-terapeutica | 1 | 1 | 4 | 13pt | 1,57 | 96,9% |
| terapia-dialitica | 2 | 4 | 4 | 13pt | 1,57 | 96,9% |
| terapia-dialitica | 9 | 2 | 4 | 13pt | 1,57 | 96,9% |
| comunicacao-assertiva | 5 | 1 | 5 | 12,4pt | 1,57 | 95,7% |
| tecnicas-estudo-aprendizagem | 2 | 3 | 3 | 12,4pt | 1,57 | 95,7% |
| sono-qualidade-vida | 1 | 4 | 2 | 12pt | 1,57 | 95,7% |
| criatividade-solucao-problemas | 3 | 2 | 3 | 12pt | 1,57 | 95,7% |

## Resumo por curso

| Curso | Tópicos | < 82% na fonte-base | Fill mín. (base) | Fill med. (base) | Fill mín. (ajustado) |
|---|---:|---:|---:|---:|---:|
| tcc | 300 | 266 | 63,8% | 73,4% | 91,5% |
| psicanalise | 300 | 279 | 63,8% | 73,4% | 90,2% |
| sexologia | 300 | 254 | 68,6% | 78,2% | 91,2% |
| aconselhamento-familiar | 300 | 196 | 71% | 80,6% | 90,9% |
| cuidados-idosos | 300 | 171 | 73,4% | 80,6% | 91,3% |
| consultoria-teologica | 300 | 156 | 73,4% | 80,6% | 90,9% |
| terapia-trg | 300 | 270 | 66,2% | 75,8% | 91,6% |
| logoterapia | 300 | 289 | 63,8% | 73,4% | 91,6% |
| hipnoterapia-mentalista | 300 | 281 | 63,8% | 73,4% | 91,3% |
| contacao-terapeutica | 300 | 291 | 66,2% | 71,0% | 90,2% |
| terapia-dialitica | 300 | 286 | 66,2% | 71,0% | 92,5% |
| terapia-aceitacao-compromisso | 300 | 297 | 66,2% | 71,0% | 90,2% |
| analise-comportamento-aplicada | 300 | 285 | 66,2% | 73,4% | 90,2% |
| mindfulness-regulacao-emocional | 300 | 294 | 66,2% | 73,4% | 92,3% |
| neurociencia-comportamental | 300 | 285 | 66,2% | 73,4% | 91,5% |
| preparatorio-noivos-namorados | 150 | 143 | 63,8% | 71,0% | 92,6% |
| criacao-educacao-filhos | 150 | 150 | 63,8% | 68,6% | 90,2% |
| relacionamento-casais | 150 | 149 | 63,8% | 68,6% | 92,9% |
| sexualidade-conjugal | 150 | 145 | 63,8% | 71,0% | 90,2% |
| novos-relacionamentos | 150 | 90 | 68,6% | 80,6% | 90,9% |
| falar-em-publico | 150 | 148 | 63,8% | 68,6% | 92,5% |
| financas-familia | 150 | 144 | 63,8% | 73,4% | 91,5% |
| autoestima-autoimagem | 150 | 132 | 68,6% | 78,2% | 91,3% |
| gestao-emocional-estresse | 150 | 57 | 63,8% | 85,4% | 91,3% |
| habitos-produtividade | 150 | 76 | 66,2% | 80,6% | 90,2% |
| comunicacao-assertiva | 150 | 143 | 63,8% | 75,8% | 92,6% |
| tecnicas-estudo-aprendizagem | 150 | 122 | 73,4% | 78,2% | 91,5% |
| sono-qualidade-vida | 150 | 120 | 75,8% | 78,2% | 91,5% |
| lideranca-equipes | 150 | 76 | 73,4% | 80,6% | 91,3% |
| criatividade-solucao-problemas | 150 | 122 | 63,8% | 78,2% | 92,7% |

## Conferência completa — tópicos que não preenchiam a página na configuração antiga

Limiar visual adotado: **fill < 82% na fonte-base de 10,8pt** (os exemplos relatados estavam em 82,6% e 78,2%; abaixo de ~82% a sobra em branco já é claramente visível). Formato: `M<ódulo> A<ula>: T<ópicos abaixo do limiar>`. **Todos** os tópicos listados abaixo passaram a preencher **≥ 90,2%** da página com a correção (nenhum conteúdo foi alterado).

### tcc (266 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M9:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### psicanalise (279 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M9:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### sexologia (254 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M6:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T3, T4, T5, T6
- **M9:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M10:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T5, T6

### aconselhamento-familiar (196 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T4, T5, T6 · A5: T3, T4, T5, T6
- **M4:** A1: T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T3, T5, T6 · A4: T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T3, T4, T5, T6
- **M6:** A1: T2, T3, T4, T5, T6 · A2: T3, T4, T5, T6 · A3: T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M7:** A1: T3, T4, T5 · A2: T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T3, T4, T6 · A5: T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T3, T4, T6 · A3: T3, T6 · A4: T4 · A5: T3, T5, T6
- **M9:** A1: T3, T4, T6 · A2: T3, T4, T6 · A3: T6 · A4: T3 · A5: T5, T6
- **M10:** A1: T3, T4, T5, T6 · A2: T3, T6 · A3: T3, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T5, T6

### cuidados-idosos (171 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T3, T4, T5, T6 · A2: T3, T4, T5, T6 · A3: T2, T3, T5, T6 · A4: T3, T5, T6 · A5: T3, T4, T5, T6
- **M2:** A1: T2, T5, T6 · A2: T3, T6 · A3: T3, T4, T5, T6 · A4: T3, T6 · A5: T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T6 · A2: T2, T3, T5, T6 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T4, T5, T6
- **M4:** A1: T3, T4, T6 · A2: T3, T4, T5, T6 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T6
- **M5:** A1: T3, T4, T6 · A2: T3, T4, T5, T6 · A3: T3, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T3, T5, T6
- **M6:** A1: T3, T4, T6 · A2: T3, T4, T6 · A3: T3, T5, T6 · A4: T3, T4, T6 · A5: T3, T4, T6
- **M7:** A1: T3, T4, T5, T6 · A2: T3, T4, T5, T6 · A3: T3, T4, T6 · A4: T2, T3, T6 · A5: T3, T4, T5, T6
- **M8:** A1: T4, T6 · A2: T3, T6 · A3: T2, T3, T4, T6 · A4: T2, T3, T6 · A5: T3, T4, T6
- **M9:** A1: T3, T4, T5, T6 · A2: T3, T5, T6 · A3: T3, T4, T6 · A4: T2, T3, T4, T6 · A5: T3, T4, T5, T6
- **M10:** A1: T2, T3, T4, T5, T6 · A2: T3, T6 · A3: T3, T4 · A4: T2, T3, T4, T5, T6 · A5: T3, T5, T6

### consultoria-teologica (156 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T3, T4, T6 · A2: T4, T6 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T6
- **M2:** A1: T3, T5, T6 · A2: T2, T3, T4, T6 · A3: T3, T4, T6 · A4: T3, T5, T6 · A5: T3, T5
- **M3:** A1: T3, T5, T6 · A2: T3, T4, T5, T6 · A3: T3, T5, T6 · A4: T3, T5, T6 · A5: T3, T4
- **M4:** A1: T3, T4, T6 · A2: T2, T3, T4, T5, T6 · A3: T3, T4, T5, T6 · A4: T3, T4, T6 · A5: T3, T4, T5, T6
- **M5:** A1: T3, T5, T6 · A2: T3, T5 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T4, T6
- **M6:** A1: T3, T5, T6 · A2: T3, T4, T5, T6 · A3: T3, T5, T6 · A4: T3, T5, T6 · A5: T3, T5, T6
- **M7:** A1: T3, T4, T5, T6 · A2: T3, T4, T6 · A3: T3, T5, T6 · A4: T3, T4, T6 · A5: T4, T5, T6
- **M8:** A1: T3, T5, T6 · A2: T3, T5, T6 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T3, T5, T6
- **M9:** A1: T3 · A2: T3, T4, T6 · A3: T3, T4, T6 · A4: T3, T4, T5, T6 · A5: T3, T5, T6
- **M10:** A1: T3, T4, T5, T6 · A2: T3, T6 · A3: T3, T6 · A4: T3, T4, T6 · A5: T4, T6

### terapia-trg (270 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### logoterapia (289 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M9:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### hipnoterapia-mentalista (281 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### contacao-terapeutica (291 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### terapia-dialitica (286 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M6:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### terapia-aceitacao-compromisso (297 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### analise-comportamento-aplicada (285 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M6:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### mindfulness-regulacao-emocional (294 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M6:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M8:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### neurociencia-comportamental (285 de 300 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M6:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M7:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M8:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M9:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M10:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### preparatorio-noivos-namorados (143 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### criacao-educacao-filhos (150 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### relacionamento-casais (149 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### sexualidade-conjugal (145 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### novos-relacionamentos (90 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T2, T5 · A2: T2, T5 · A3: T5, T6 · A4: T2, T3, T5 · A5: T2, T3, T4, T5
- **M3:** A1: T2, T3, T5 · A2: T2, T3, T5, T6 · A3: T2, T3 · A4: T2, T3, T5 · A5: T2, T3, T5
- **M4:** A1: T2, T3, T5 · A2: T2, T3, T6 · A3: T2, T3, T5, T6 · A4: T3, T5, T6 · A5: T2, T3, T5, T6
- **M5:** A1: T2, T3, T5, T6 · A2: T2, T3, T5, T6 · A3: T2, T3, T6 · A4: T3, T5 · A5: T2, T3, T5, T6

### falar-em-publico (148 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### financas-familia (144 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### autoestima-autoimagem (132 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T3, T4, T5 · A5: T2, T3, T5, T6
- **M4:** A1: T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### gestao-emocional-estresse (57 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T3, T4, T5, T6 · A3: T2 · A5: T2, T4
- **M2:** A1: T6
- **M4:** A1: T4, T5 · A2: T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5 · A5: T2, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### habitos-produtividade (76 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T3, T4, T5, T6 · A3: T2, T6 · A4: T5 · A5: T3, T4, T5, T6
- **M3:** A1: T2, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6

### comunicacao-assertiva (143 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T1, T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T1, T2, T3, T4, T5, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M4:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M5:** A1: T1, T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### tecnicas-estudo-aprendizagem (122 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5
- **M4:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### sono-qualidade-vida (120 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M3:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T6 · A4: T2, T4, T5, T6 · A5: T3, T4, T5, T6
- **M4:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### lideranca-equipes (76 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5 · A2: T2, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T3, T4, T5, T6
- **M2:** A1: T4, T5, T6 · A2: T2, T3, T4, T6 · A3: T6 · A4: T2, T4, T5, T6 · A5: T2, T4
- **M3:** A1: T6 · A2: T2, T3, T5, T6 · A3: T6 · A4: T3, T6 · A5: T3, T5
- **M4:** A1: T3, T6 · A2: T2 · A3: T3, T4, T6 · A4: T2, T4, T5, T6 · A5: T3, T4, T5, T6
- **M5:** A1: T2, T5 · A2: T2, T5 · A3: T3, T4, T5, T6 · A4: T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6

### criatividade-solucao-problemas (122 de 150 tópicos < 82% na fonte-base)

- **M1:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T6 · A3: T2, T3, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M2:** A1: T1, T2, T3, T6 · A2: T1, T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6
- **M3:** A1: T3, T4, T5, T6 · A2: T1, T3, T4, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M4:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T2, T3, T4, T5, T6
- **M5:** A1: T2, T3, T4, T5, T6 · A2: T2, T3, T4, T5, T6 · A3: T1, T2, T3, T4, T5, T6 · A4: T2, T3, T4, T5, T6 · A5: T1, T2, T3, T4, T5, T6


## Verificação exata no modal (rodada 2 — relato no curso de noivos/namorados)

Ao conferir o relato no curso preparatório de noivos e namorados (M1 A1 T1/T2), a auditoria executou o **pipeline real do modal** (`htmlToPrintableText` → `parseLesson` → `fitTopicToPage`, com o `wrapText` de produção) sobre todas as 1.125 aulas e encontrou três defeitos que a medição anterior (espelho no guard) não via:

1. **Constantes ausentes:** `PDF_BODY_MAX_FONT_SIZE`, `PDF_BODY_MAX_LINE_RATIO` e `PDF_MIN_FILL_RATIO` eram referenciadas no `fitTopicToPage` mas nunca definidas — a exportação lançaria `ReferenceError` em produção. O guard não importa o modal, por isso a suíte passava.
2. **Montagem própria de tópicos:** o modal usava pipeline próprio em vez do parser canônico, deformando o conteúdo — parágrafos fundidos (123 palavras), fragmentos de 6 palavras e o título do tópico 6 da aula dos noivos engolido no corpo do tópico 5.
3. **`stripUnsafePrintCharacters` consumia quebras de parágrafo** antes de linhas iniciadas em maiúscula, fundindo parágrafos.

**Correções:** constantes definidas; tópicos montados com `parseLesson` + `normalizeTopicParagraphs` (mesma estrutura da tela e do guard); regex de limpeza sem consumir `\n`; conteúdo em texto puro segue direto ao parser canônico (o pipeline HTML fica apenas para conteúdo salvo em HTML). O guard ganhou asserções sobre o arquivo do modal (constantes definidas + import do parser canônico) para essa classe de bug não voltar.

**Varredura modal-exata final:** 1.125 aulas, 6.750 tópicos — **0 falhas de estrutura, 0 tópicos abaixo de 90%** (mínimo 90,2%), **0 estouros** (`fits=false`), menor fonte aplicada 10,8pt. Caso relatado (noivos M1 A1): T1 a **95,7%** (12,2pt) e T2 a **95,5%** (13,4pt), ambos com os 6 parágrafos canônicos.

## Rodada 3 — outros capítulos com a mesma característica do caso noivos

Varredura retrospectiva com o **pipeline antigo do modal** (versão pré-#401, a que estava em produção): montagem de tópicos + ajuste de fonte originais, aplicados sobre as 1.125 aulas. Códigos por aula: **T** = tópicos ≠ 6 · **M** = parágrafo fundido (>65 palavras) · **F** = fragmento (<60 palavras) · **G** = título colado ao corpo · **H** = tópico sem título (preâmbulo) · **E** = fonte espremida (<10,8pt) · **O** = estoura a página (página extra) · **S** = página curta na fonte antiga (<90%).

**Resultado: 1119 das 1125 aulas apresentavam a característica** — a deformação atingia todos os 30 cursos. Apenas 5 aulas tinham somente página curta sem deformação e 1 aula estava inteiramente conforme. Contagem por código (aulas afetadas): fonte espremida (<10,8pt): **336** · fragmento (<60 palavras): **695** · título colado ao corpo: **339** · tópico sem título (preâmbulo): **31** · parágrafo fundido (>65 palavras): **1069** · estoura a página (página extra): **46** · página curta (<90%): **1104** · tópicos ≠ 6: **333**.

Exceções (as únicas aulas **sem** a característica):
- cuidados-idosos M2 A5: só página curta no ajuste antigo (fill mínimo 75,8%), estrutura íntegra.
- neurociencia-comportamental M10 A3: só página curta no ajuste antigo (fill mínimo 68,6%), estrutura íntegra.
- sexologia M8 A5: só página curta no ajuste antigo (fill mínimo 75,4%), estrutura íntegra.
- consultoria-teologica M1 A1: só página curta no ajuste antigo (fill mínimo 77,9%), estrutura íntegra.
- habitos-produtividade M3 A1: só página curta no ajuste antigo (fill mínimo 78,2%), estrutura íntegra.
- habitos-produtividade M4 A4: inteiramente conforme já no pipeline antigo.

**46 aulas estouravam página no PDF antigo** (geravam página extra além da 6ª): analise-comportamento-aplicada M2A4, analise-comportamento-aplicada M10A5, terapia-dialitica M3A3, mindfulness-regulacao-emocional M9A1, psicanalise M2A4, psicanalise M4A1, psicanalise M4A5, psicanalise M5A1, psicanalise M5A4, psicanalise M6A5, psicanalise M8A1, psicanalise M10A3, relacionamento-casais M5A3, criatividade-solucao-problemas M4A3, gestao-emocional-estresse M3A1, gestao-emocional-estresse M3A2, gestao-emocional-estresse M3A4, gestao-emocional-estresse M3A5, gestao-emocional-estresse M4A1, lideranca-equipes M1A2, lideranca-equipes M5A2, novos-relacionamentos M1A2, novos-relacionamentos M1A3, novos-relacionamentos M2A1, novos-relacionamentos M2A2, novos-relacionamentos M2A3, novos-relacionamentos M2A4, novos-relacionamentos M2A5, novos-relacionamentos M3A1, novos-relacionamentos M3A2, novos-relacionamentos M3A3, novos-relacionamentos M3A4, novos-relacionamentos M3A5, novos-relacionamentos M4A1, novos-relacionamentos M4A2, novos-relacionamentos M4A3, novos-relacionamentos M4A4, novos-relacionamentos M4A5, novos-relacionamentos M5A1, novos-relacionamentos M5A2, novos-relacionamentos M5A3, novos-relacionamentos M5A4, novos-relacionamentos M5A5, sexualidade-conjugal M1A3, sono-qualidade-vida M5A2, sono-qualidade-vida M5A5.

### Listagem completa por curso (aulas com a característica no pipeline antigo)

#### tcc (50/50 aulas)

- **M1:** A1[MFS] (max 126p, mín 7p) · A2[MFS] (max 127p, mín 21p) · A3[MFS] (max 127p, mín 10p) · A4[MFS] (max 126p, mín 5p) · A5[MS] (max 128p)
- **M2:** A1[MFS] (max 130p, mín 12p) · A2[MFS] (max 127p, mín 14p) · A3[MFS] (max 130p, mín 18p) · A4[MFS] (max 128p, mín 9p) · A5[MFS] (max 128p, mín 31p)
- **M3:** A1[MS] (max 130p) · A2[MS] (max 129p) · A3[MFS] (max 129p, mín 39p) · A4[MFS] (max 130p, mín 9p) · A5[MFS] (max 130p, mín 4p)
- **M4:** A1[MFS] (max 130p, mín 10p) · A2[MFS] (max 130p, mín 33p) · A3[MS] (max 130p) · A4[MFS] (max 130p, mín 6p) · A5[MFS] (max 130p, mín 42p)
- **M5:** A1[MFS] (max 125p, mín 26p) · A2[MFS] (max 74p, mín 3p) · A3[MFS] (max 75p, mín 2p) · A4[FS] (, mín 22p) · A5[MFS] (max 77p, mín 36p)
- **M6:** A1[MFS] (max 127p, mín 7p) · A2[MFS] (max 127p, mín 27p) · A3[MFS] (max 128p, mín 24p) · A4[MFS] (max 126p, mín 18p) · A5[MFS] (max 130p, mín 10p)
- **M7:** A1[MFS] (max 129p, mín 2p) · A2[MFS] (max 130p, mín 16p) · A3[MFS] (max 130p, mín 23p) · A4[MFS] (max 128p, mín 5p) · A5[MFS] (max 127p, mín 15p)
- **M8:** A1[MFS] (max 130p, mín 39p) · A2[MFS] (max 125p, mín 7p) · A3[MFS] (max 127p, mín 38p) · A4[MFS] (max 126p, mín 3p) · A5[MFS] (max 130p, mín 42p)
- **M9:** A1[MFS] (max 128p, mín 10p) · A2[MFS] (max 130p, mín 6p) · A3[MFS] (max 125p, mín 3p) · A4[MFS] (max 127p, mín 27p) · A5[MFS] (max 126p, mín 12p)
- **M10:** A1[MFS] (max 130p, mín 5p) · A2[MFS] (max 125p, mín 20p) · A3[MFS] (max 127p, mín 3p) · A4[MFS] (max 127p, mín 8p) · A5[MFS] (max 122p, mín 18p)

#### analise-comportamento-aplicada (50/50 aulas)

- **M1:** A1[MS] (max 128p) · A2[MS] (max 128p) · A3[MFS] (max 130p, mín 3p) · A4[MS] (max 123p) · A5[MS] (max 127p)
- **M2:** A1[MS] (max 130p) · A2[MS] (max 129p) · A3[MFS] (max 125p, mín 25p) · A4[TMGOES] (max 127p, 4 tópicos, fonte 8,2pt) · A5[MFS] (max 125p, mín 45p)
- **M3:** A1[MS] (max 127p) · A2[MS] (max 129p) · A3[MFS] (max 125p, mín 15p) · A4[MS] (max 129p) · A5[MS] (max 130p)
- **M4:** A1[MS] (max 129p) · A2[MS] (max 125p) · A3[MFS] (max 129p, mín 50p) · A4[MS] (max 130p) · A5[MFS] (max 125p, mín 22p)
- **M5:** A1[MFS] (max 127p, mín 23p) · A2[MS] (max 104p) · A3[MS] (max 127p) · A4[MFS] (max 129p, mín 47p) · A5[MFS] (max 130p, mín 51p)
- **M6:** A1[MS] (max 130p) · A2[TMFGES] (max 129p, mín 22p, 5 tópicos, fonte 8,8pt) · A3[MFS] (max 126p, mín 46p) · A4[MS] (max 129p) · A5[MS] (max 129p)
- **M7:** A1[MFS] (max 123p, mín 23p) · A2[MS] (max 130p) · A3[MS] (max 130p) · A4[MFS] (max 127p, mín 45p) · A5[MS] (max 126p)
- **M8:** A1[MS] (max 129p) · A2[MS] (max 130p) · A3[MS] (max 128p) · A4[MS] (max 125p) · A5[MS] (max 125p)
- **M9:** A1[MS] (max 130p) · A2[MS] (max 126p) · A3[MS] (max 129p) · A4[TMGES] (max 129p, 5 tópicos, fonte 8,4pt) · A5[MFS] (max 129p, mín 23p)
- **M10:** A1[TMGES] (max 129p, 5 tópicos, fonte 8,8pt) · A2[MS] (max 127p) · A3[TMES] (max 126p, 5 tópicos, fonte 8,4pt) · A4[MS] (max 129p) · A5[TMGOES] (max 127p, 4 tópicos, fonte 8,2pt)

#### terapia-aceitacao-compromisso (50/50 aulas)

- **M1:** A1[MGHS] (max 130p) · A2[MS] (max 127p) · A3[TMGES] (max 124p, 5 tópicos, fonte 8,8pt) · A4[TMGES] (max 129p, 5 tópicos, fonte 9pt) · A5[TMFGES] (max 127p, mín 20p, 5 tópicos, fonte 8,6pt)
- **M2:** A1[MS] (max 127p) · A2[MS] (max 128p) · A3[MS] (max 126p) · A4[MS] (max 130p) · A5[MFS] (max 127p, mín 25p)
- **M3:** A1[MS] (max 129p) · A2[MS] (max 129p) · A3[MFS] (max 128p, mín 25p) · A4[TMGES] (max 127p, 5 tópicos, fonte 8,6pt) · A5[MS] (max 126p)
- **M4:** A1[MS] (max 130p) · A2[TMGES] (max 127p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 130p, mín 23p, 5 tópicos, fonte 8,8pt) · A4[MS] (max 127p) · A5[MS] (max 127p)
- **M5:** A1[MS] (max 124p) · A2[MS] (max 127p) · A3[MS] (max 127p) · A4[MFS] (max 129p, mín 28p) · A5[TMGES] (max 127p, 5 tópicos, fonte 8,8pt)
- **M6:** A1[MFS] (max 129p, mín 45p) · A2[MS] (max 127p) · A3[MFS] (max 129p, mín 20p) · A4[MFS] (max 121p, mín 23p) · A5[MS] (max 130p)
- **M7:** A1[TMGES] (max 128p, 5 tópicos, fonte 8,8pt) · A2[TMGES] (max 129p, 5 tópicos, fonte 8,8pt) · A3[MS] (max 129p) · A4[MFS] (max 126p, mín 41p) · A5[MS] (max 130p)
- **M8:** A1[MS] (max 124p) · A2[MS] (max 127p) · A3[MS] (max 127p) · A4[MS] (max 123p) · A5[MS] (max 127p)
- **M9:** A1[MS] (max 129p) · A2[MS] (max 129p) · A3[MGHS] (max 132p) · A4[MFGHS] (max 120p, mín 10p) · A5[MFGHS] (max 125p, mín 5p)
- **M10:** A1[TMES] (max 129p, 5 tópicos, fonte 8,2pt) · A2[MS] (max 120p) · A3[MS] (max 124p) · A4[MS] (max 125p) · A5[TMFGES] (max 129p, mín 34p, 5 tópicos, fonte 8,8pt)

#### contacao-terapeutica (50/50 aulas)

- **M1:** A1[MS] (max 129p) · A2[MS] (max 125p) · A3[TMGES] (max 129p, 5 tópicos, fonte 8,2pt) · A4[MS] (max 124p) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,4pt)
- **M2:** A1[MS] (max 127p) · A2[MS] (max 122p) · A3[MS] (max 128p) · A4[MS] (max 129p) · A5[TMGES] (max 129p, 5 tópicos, fonte 9pt)
- **M3:** A1[MS] (max 129p) · A2[MGHS] (max 126p) · A3[MS] (max 128p) · A4[MS] (max 126p) · A5[MS] (max 129p)
- **M4:** A1[MS] (max 129p) · A2[MFS] (max 130p, mín 15p) · A3[MS] (max 125p) · A4[MS] (max 127p) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,8pt)
- **M5:** A1[MS] (max 125p) · A2[MS] (max 128p) · A3[MFS] (max 128p, mín 23p) · A4[TMGES] (max 127p, 5 tópicos, fonte 9pt) · A5[MS] (max 127p)
- **M6:** A1[TMGES] (max 124p, 5 tópicos, fonte 8,8pt) · A2[MS] (max 125p) · A3[MS] (max 127p) · A4[MS] (max 130p) · A5[MS] (max 129p)
- **M7:** A1[MFS] (max 130p, mín 46p) · A2[MS] (max 125p) · A3[MFS] (max 127p, mín 15p) · A4[MS] (max 129p) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,2pt)
- **M8:** A1[MS] (max 126p) · A2[TMFGES] (max 130p, mín 12p, 5 tópicos, fonte 9pt) · A3[MS] (max 126p) · A4[MS] (max 129p) · A5[MS] (max 128p)
- **M9:** A1[TMGES] (max 123p, 5 tópicos, fonte 9pt) · A2[MS] (max 126p) · A3[MS] (max 130p) · A4[TMGES] (max 127p, 5 tópicos, fonte 8,8pt) · A5[TMGES] (max 129p, 5 tópicos, fonte 8,4pt)
- **M10:** A1[MS] (max 130p) · A2[TMGES] (max 99p, 5 tópicos, fonte 8,2pt) · A3[TMGES] (max 127p, 4 tópicos, fonte 8,6pt) · A4[TMFGES] (max 126p, mín 17p, 5 tópicos, fonte 8,6pt) · A5[MFS] (max 129p, mín 13p)

#### terapia-dialitica (50/50 aulas)

- **M1:** A1[MHS] (max 128p) · A2[MS] (max 129p) · A3[MS] (max 123p) · A4[MFGHS] (max 129p, mín 47p) · A5[MS] (max 129p)
- **M2:** A1[TMES] (max 131p, 5 tópicos, fonte 8,4pt) · A2[MFS] (max 130p, mín 40p) · A3[MS] (max 125p) · A4[MS] (max 126p) · A5[MS] (max 130p)
- **M3:** A1[MFS] (max 126p, mín 36p) · A2[MS] (max 128p) · A3[TMGOES] (max 130p, 4 tópicos, fonte 8,2pt) · A4[MS] (max 122p) · A5[MS] (max 129p)
- **M4:** A1[MS] (max 123p) · A2[MS] (max 125p) · A3[MS] (max 130p) · A4[MFS] (max 127p, mín 38p) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[MS] (max 122p) · A2[TMGES] (max 127p, 5 tópicos, fonte 8,8pt) · A3[MS] (max 129p) · A4[MS] (max 127p) · A5[TMGES] (max 129p, 5 tópicos, fonte 8,6pt)
- **M6:** A1[TMGES] (max 134p, 5 tópicos, fonte 8,2pt) · A2[TMGES] (max 129p, 5 tópicos, fonte 9,2pt) · A3[MS] (max 128p) · A4[TMFGES] (max 130p, mín 47p, 5 tópicos, fonte 9,2pt) · A5[MS] (max 126p)
- **M7:** A1[MS] (max 130p) · A2[TMGES] (max 130p, 5 tópicos, fonte 8,8pt) · A3[TMGES] (max 129p, 5 tópicos, fonte 8,6pt) · A4[MS] (max 128p) · A5[MGHS] (max 130p)
- **M8:** A1[TMGES] (max 127p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 129p, mín 17p, 5 tópicos, fonte 8,8pt) · A3[MFS] (max 129p, mín 24p) · A4[MFGHS] (max 128p, mín 25p) · A5[MS] (max 128p)
- **M9:** A1[TMGHES] (max 134p, 5 tópicos, fonte 9pt) · A2[TMFGES] (max 165p, mín 23p, 5 tópicos, fonte 9pt) · A3[MS] (max 125p) · A4[MFGHS] (max 122p, mín 51p) · A5[MGHS] (max 126p)
- **M10:** A1[TMFES] (max 130p, mín 23p, 5 tópicos, fonte 8,6pt) · A2[TMGES] (max 128p, 5 tópicos, fonte 8,4pt) · A3[MS] (max 128p) · A4[MS] (max 126p) · A5[MFS] (max 130p, mín 39p)

#### aconselhamento-familiar (50/50 aulas)

- **M1:** A1[MFS] (max 127p, mín 27p) · A2[MFS] (max 124p, mín 28p) · A3[MFS] (max 129p, mín 8p) · A4[MFS] (max 127p, mín 31p) · A5[MFS] (max 78p, mín 8p)
- **M2:** A1[MFS] (max 95p, mín 6p) · A2[MFS] (max 124p, mín 41p) · A3[MFS] (max 123p, mín 43p) · A4[MFS] (max 123p, mín 19p) · A5[TMFS] (max 128p, mín 31p, 8 tópicos)
- **M3:** A1[MFS] (max 86p, mín 31p) · A2[MFS] (max 88p, mín 25p) · A3[MFS] (max 128p, mín 36p) · A4[MFS] (max 103p, mín 19p) · A5[MFS] (max 123p, mín 54p)
- **M4:** A1[MFS] (max 124p, mín 31p) · A2[MFS] (max 86p, mín 3p) · A3[FS] (, mín 32p) · A4[MFS] (max 81p, mín 46p) · A5[MFS] (max 124p, mín 29p)
- **M5:** A1[TMFES] (max 126p, mín 4p, 5 tópicos, fonte 8,6pt) · A2[MS] (max 122p) · A3[MFS] (max 97p, mín 27p) · A4[MFS] (max 121p, mín 50p) · A5[MFHS] (max 120p, mín 1p)
- **M6:** A1[TMFS] (max 122p, mín 19p, 7 tópicos) · A2[MFS] (max 79p, mín 10p) · A3[MFS] (max 120p, mín 5p) · A4[MFS] (max 123p, mín 42p) · A5[MFS] (max 120p, mín 48p)
- **M7:** A1[MFS] (max 122p, mín 3p) · A2[FS] (, mín 3p) · A3[MFS] (max 120p, mín 4p) · A4[MFES] (max 128p, mín 2p, fonte 10,6pt) · A5[MFS] (max 68p, mín 4p)
- **M8:** A1[MFS] (max 101p, mín 9p) · A2[MFS] (max 74p, mín 9p) · A3[MFS] (max 75p, mín 1p) · A4[MFS] (max 77p, mín 2p) · A5[FS] (, mín 2p)
- **M9:** A1[MFS] (max 69p, mín 3p) · A2[MFES] (max 122p, mín 2p, fonte 10,6pt) · A3[MFS] (max 81p, mín 1p) · A4[MFS] (max 81p, mín 3p) · A5[MFS] (max 74p, mín 1p)
- **M10:** A1[FS] (, mín 2p) · A2[MFS] (max 79p, mín 3p) · A3[FS] (, mín 5p) · A4[MFS] (max 67p, mín 6p) · A5[MFS] (max 121p, mín 4p)

#### hipnoterapia-mentalista (50/50 aulas)

- **M1:** A1[MFS] (max 152p, mín 17p) · A2[MFS] (max 126p, mín 31p) · A3[MS] (max 130p) · A4[MS] (max 130p) · A5[MS] (max 128p)
- **M2:** A1[MFS] (max 129p, mín 22p) · A2[MS] (max 124p) · A3[MS] (max 129p) · A4[MS] (max 127p) · A5[TMGES] (max 129p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[MS] (max 124p) · A2[MS] (max 130p) · A3[MFS] (max 130p, mín 18p) · A4[MS] (max 130p) · A5[MS] (max 130p)
- **M4:** A1[MS] (max 126p) · A2[MS] (max 130p) · A3[MS] (max 125p) · A4[MS] (max 130p) · A5[MS] (max 126p)
- **M5:** A1[TMGES] (max 128p, 5 tópicos, fonte 8,2pt) · A2[MS] (max 126p) · A3[MS] (max 130p) · A4[TMGES] (max 129p, 5 tópicos, fonte 8,4pt) · A5[MFS] (max 128p, mín 17p)
- **M6:** A1[MS] (max 130p) · A2[MS] (max 128p) · A3[MS] (max 128p) · A4[MFS] (max 126p, mín 59p) · A5[MS] (max 130p)
- **M7:** A1[MS] (max 128p) · A2[MS] (max 130p) · A3[MS] (max 127p) · A4[MS] (max 130p) · A5[MS] (max 128p)
- **M8:** A1[MS] (max 130p) · A2[MS] (max 129p) · A3[MS] (max 125p) · A4[MS] (max 122p) · A5[MS] (max 124p)
- **M9:** A1[TMGES] (max 125p, 5 tópicos, fonte 8,8pt) · A2[MS] (max 126p) · A3[MS] (max 129p) · A4[MS] (max 127p) · A5[MS] (max 125p)
- **M10:** A1[MS] (max 127p) · A2[MS] (max 130p) · A3[MS] (max 129p) · A4[MFS] (max 128p, mín 54p) · A5[MFS] (max 129p, mín 13p)

#### cuidados-idosos (49/50 aulas)

- **M1:** A1[MFS] (max 72p, mín 57p) · A2[MFS] (max 125p, mín 3p) · A3[MFS] (max 121p, mín 8p) · A4[MFS] (max 73p, mín 3p) · A5[MFS] (max 122p, mín 2p)
- **M2:** A1[MFS] (max 79p, mín 3p) · A2[MFS] (max 121p, mín 2p) · A3[FS] (, mín 6p) · A4[FS] (, mín 2p)
- **M3:** A1[MFS] (max 126p, mín 51p) · A2[MFS] (max 125p, mín 3p) · A3[FS] (, mín 5p) · A4[MS] (max 121p) · A5[MFS] (max 127p, mín 2p)
- **M4:** A1[MFS] (max 122p, mín 4p) · A2[MFS] (max 124p, mín 1p) · A3[MFS] (max 121p, mín 5p) · A4[MFS] (max 102p, mín 16p) · A5[MFS] (max 80p, mín 4p)
- **M5:** A1[MFS] (max 68p, mín 5p) · A2[MS] (max 120p) · A3[MFS] (max 66p, mín 3p) · A4[FS] (, mín 9p) · A5[FS] (, mín 19p)
- **M6:** A1[FS] (, mín 11p) · A2[MFS] (max 122p, mín 10p) · A3[FS] (, mín 2p) · A4[MFS] (max 73p, mín 9p) · A5[MS] (max 121p)
- **M7:** A1[MFS] (max 121p, mín 2p) · A2[FS] (, mín 11p) · A3[MFS] (max 127p, mín 3p) · A4[FS] (, mín 20p) · A5[MFES] (max 127p, mín 4p, fonte 10,6pt)
- **M8:** A1[MFS] (max 75p, mín 52p) · A2[FS] (, mín 2p) · A3[MS] (max 124p) · A4[MFS] (max 67p, mín 7p) · A5[MFS] (max 120p, mín 3p)
- **M9:** A1[MFS] (max 121p, mín 1p) · A2[FS] (, mín 15p) · A3[FS] (, mín 15p) · A4[FS] (, mín 9p) · A5[MFS] (max 120p, mín 12p)
- **M10:** A1[MFS] (max 121p, mín 1p) · A2[MFS] (max 70p, mín 1p) · A3[FS] (, mín 10p) · A4[MFS] (max 128p, mín 1p) · A5[MFS] (max 72p, mín 1p)

#### logoterapia (50/50 aulas)

- **M1:** A1[MFS] (max 130p, mín 29p) · A2[MFS] (max 127p, mín 44p) · A3[MS] (max 129p) · A4[MS] (max 130p) · A5[MFS] (max 130p, mín 11p)
- **M2:** A1[MFS] (max 126p, mín 37p) · A2[MS] (max 125p) · A3[MS] (max 130p) · A4[MFS] (max 125p, mín 36p) · A5[MS] (max 128p)
- **M3:** A1[MS] (max 130p) · A2[MS] (max 130p) · A3[MS] (max 126p) · A4[MS] (max 125p) · A5[MS] (max 124p)
- **M4:** A1[MFS] (max 130p, mín 10p) · A2[MFS] (max 124p, mín 2p) · A3[MS] (max 124p) · A4[MS] (max 126p) · A5[MFS] (max 127p, mín 27p)
- **M5:** A1[MS] (max 130p) · A2[MS] (max 127p) · A3[MS] (max 128p) · A4[MFS] (max 128p, mín 56p) · A5[MS] (max 130p)
- **M6:** A1[MFS] (max 126p, mín 48p) · A2[MS] (max 126p) · A3[MS] (max 127p) · A4[MFGS] (max 127p, mín 50p) · A5[MS] (max 126p)
- **M7:** A1[MS] (max 129p) · A2[MS] (max 130p) · A3[MS] (max 126p) · A4[MS] (max 128p) · A5[MS] (max 128p)
- **M8:** A1[MS] (max 127p) · A2[MS] (max 126p) · A3[MS] (max 128p) · A4[MS] (max 130p) · A5[MS] (max 130p)
- **M9:** A1[MFS] (max 126p, mín 32p) · A2[MS] (max 124p) · A3[MS] (max 129p) · A4[MS] (max 130p) · A5[MS] (max 130p)
- **M10:** A1[MS] (max 125p) · A2[MFS] (max 129p, mín 20p) · A3[MS] (max 125p) · A4[MS] (max 130p) · A5[MFS] (max 129p, mín 11p)

#### mindfulness-regulacao-emocional (50/50 aulas)

- **M1:** A1[MFS] (max 130p, mín 14p) · A2[MFS] (max 126p, mín 49p) · A3[MS] (max 129p) · A4[TMFGES] (max 130p, mín 25p, 5 tópicos, fonte 8,2pt) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,4pt)
- **M2:** A1[TMFGES] (max 129p, mín 12p, 5 tópicos, fonte 8,2pt) · A2[MFS] (max 128p, mín 23p) · A3[MS] (max 127p) · A4[MS] (max 129p) · A5[MS] (max 130p)
- **M3:** A1[TMGHES] (max 129p, 5 tópicos, fonte 9pt) · A2[TMGHES] (max 130p, 5 tópicos, fonte 8,6pt) · A3[MS] (max 129p) · A4[MS] (max 128p) · A5[MS] (max 130p)
- **M4:** A1[MS] (max 130p) · A2[MS] (max 129p) · A3[MFS] (max 127p, mín 45p) · A4[MS] (max 130p) · A5[MS] (max 129p)
- **M5:** A1[MS] (max 126p) · A2[MS] (max 127p) · A3[MS] (max 129p) · A4[MS] (max 127p) · A5[MS] (max 126p)
- **M6:** A1[MS] (max 124p) · A2[MS] (max 125p) · A3[MFS] (max 129p, mín 45p) · A4[MS] (max 126p) · A5[MS] (max 127p)
- **M7:** A1[MFS] (max 130p, mín 53p) · A2[MFS] (max 130p, mín 50p) · A3[MS] (max 130p) · A4[MFS] (max 126p, mín 23p) · A5[MS] (max 129p)
- **M8:** A1[MFS] (max 123p, mín 51p) · A2[MFS] (max 126p, mín 23p) · A3[MS] (max 129p) · A4[TMGES] (max 126p, 5 tópicos, fonte 8,4pt) · A5[TMGES] (max 124p, 5 tópicos, fonte 9pt)
- **M9:** A1[TMFGOES] (max 129p, mín 23p, 3 tópicos, fonte 8,2pt) · A2[MS] (max 126p) · A3[MFS] (max 126p, mín 23p) · A4[TMFGES] (max 124p, mín 19p, 5 tópicos, fonte 8,8pt) · A5[MS] (max 130p)
- **M10:** A1[MFS] (max 126p, mín 23p) · A2[TMFES] (max 126p, mín 23p, 5 tópicos, fonte 8,4pt) · A3[MS] (max 127p) · A4[TMGES] (max 126p, 5 tópicos, fonte 8,8pt) · A5[TMFGES] (max 125p, mín 51p, 5 tópicos, fonte 8,2pt)

#### neurociencia-comportamental (49/50 aulas)

- **M1:** A1[TMGES] (max 129p, 5 tópicos, fonte 8,4pt) · A2[MS] (max 126p) · A3[MFS] (max 129p, mín 21p) · A4[MFS] (max 130p, mín 21p) · A5[MS] (max 130p)
- **M2:** A1[MFS] (max 129p, mín 17p) · A2[MS] (max 129p) · A3[MS] (max 130p) · A4[MGHS] (max 129p) · A5[MS] (max 130p)
- **M3:** A1[MFS] (max 127p, mín 17p) · A2[MS] (max 129p) · A3[MFS] (max 129p, mín 20p) · A4[MS] (max 130p) · A5[MFS] (max 129p, mín 23p)
- **M4:** A1[MFS] (max 129p, mín 23p) · A2[TMGES] (max 130p, 5 tópicos, fonte 8,8pt) · A3[TMGES] (max 129p, 5 tópicos, fonte 8,8pt) · A4[MS] (max 125p) · A5[MS] (max 129p)
- **M5:** A1[MFS] (max 130p, mín 22p) · A2[MS] (max 120p) · A3[MFS] (max 129p, mín 21p) · A4[MFS] (max 127p, mín 21p) · A5[MS] (max 130p)
- **M6:** A1[MS] (max 127p) · A2[MS] (max 122p) · A3[MS] (max 129p) · A4[MFS] (max 130p, mín 36p) · A5[MFS] (max 88p, mín 19p)
- **M7:** A1[MS] (max 129p) · A2[MS] (max 127p) · A3[MS] (max 126p) · A4[MS] (max 127p) · A5[MS] (max 126p)
- **M8:** A1[MS] (max 130p) · A2[MS] (max 130p) · A3[MS] (max 125p) · A4[MS] (max 126p) · A5[MFS] (max 122p, mín 50p)
- **M9:** A1[MFS] (max 128p, mín 28p) · A2[MS] (max 129p) · A3[MS] (max 130p) · A4[TMGES] (max 130p, 5 tópicos, fonte 8,8pt) · A5[TMFGES] (max 130p, mín 54p, 5 tópicos, fonte 8,4pt)
- **M10:** A1[MS] (max 130p) · A2[MS] (max 127p) · A4[TMFGES] (max 125p, mín 56p, 5 tópicos, fonte 8,4pt) · A5[TMGES] (max 126p, 5 tópicos, fonte 8,8pt)

#### psicanalise (50/50 aulas)

- **M1:** A1[MFS] (max 130p, mín 41p) · A2[TMGES] (max 130p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 126p, mín 38p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 130p, mín 12p, 5 tópicos, fonte 8,8pt) · A5[MFS] (max 125p, mín 12p)
- **M2:** A1[MFS] (max 129p, mín 32p) · A2[MFS] (max 127p, mín 23p) · A3[MFS] (max 128p, mín 48p) · A4[TMFGHOES] (max 127p, mín 40p, 3 tópicos, fonte 8,2pt) · A5[TMFGES] (max 129p, mín 23p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGES] (max 128p, mín 54p, 5 tópicos, fonte 8,4pt) · A2[MS] (max 126p) · A3[TMFGES] (max 129p, mín 32p, 5 tópicos, fonte 8,8pt) · A4[MFS] (max 126p, mín 3p) · A5[TMFGES] (max 130p, mín 12p, 5 tópicos, fonte 8,4pt)
- **M4:** A1[TMGHOES] (max 127p, 4 tópicos, fonte 8,2pt) · A2[TMFGES] (max 129p, mín 44p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 130p, mín 4p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 128p, mín 6p, 5 tópicos, fonte 8,8pt) · A5[TMFGHOES] (max 129p, mín 41p, 4 tópicos, fonte 8,2pt)
- **M5:** A1[TMGOES] (max 129p, 3 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 2p, 5 tópicos, fonte 8,8pt) · A3[TMGES] (max 130p, 4 tópicos, fonte 8,2pt) · A4[TMFGOES] (max 127p, mín 16p, 3 tópicos, fonte 8,2pt) · A5[TMGES] (max 129p, 5 tópicos, fonte 9pt)
- **M6:** A1[MS] (max 128p) · A2[TMFGES] (max 128p, mín 47p, 5 tópicos, fonte 8,6pt) · A3[TMGES] (max 130p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 130p, mín 7p, 5 tópicos, fonte 9pt) · A5[TMGOES] (max 129p, 4 tópicos, fonte 8,2pt)
- **M7:** A1[TMFGES] (max 124p, mín 36p, 5 tópicos, fonte 8,4pt) · A2[TMFGHES] (max 129p, mín 39p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 129p, mín 22p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 124p, mín 27p, 5 tópicos, fonte 8,6pt) · A5[TMFGHES] (max 125p, mín 29p, 5 tópicos, fonte 9pt)
- **M8:** A1[TMFGOES] (max 127p, mín 30p, 4 tópicos, fonte 8,2pt) · A2[TMGES] (max 129p, 5 tópicos, fonte 8,6pt) · A3[TMGES] (max 130p, 5 tópicos, fonte 8,4pt) · A4[TMFGES] (max 125p, mín 6p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 124p, mín 51p, 5 tópicos, fonte 8,6pt)
- **M9:** A1[TMGES] (max 130p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 129p, mín 35p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 127p, mín 45p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 127p, mín 23p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 127p, mín 47p, 5 tópicos, fonte 8,6pt)
- **M10:** A1[TMFGES] (max 129p, mín 59p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 130p, mín 44p, 5 tópicos, fonte 9pt) · A3[TMFGOES] (max 130p, mín 44p, 4 tópicos, fonte 8,2pt) · A4[TMFGES] (max 128p, mín 53p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 129p, mín 5p, 4 tópicos, fonte 8,2pt)

#### sexologia (49/50 aulas)

- **M1:** A1[MFS] (max 128p, mín 3p) · A2[MFS] (max 123p, mín 9p) · A3[MFS] (max 125p, mín 23p) · A4[MFS] (max 125p, mín 9p) · A5[MFS] (max 129p, mín 27p)
- **M2:** A1[MFS] (max 125p, mín 26p) · A2[MFS] (max 127p, mín 34p) · A3[MFS] (max 130p, mín 55p) · A4[MFS] (max 129p, mín 50p) · A5[MFS] (max 127p, mín 36p)
- **M3:** A1[MS] (max 126p) · A2[MS] (max 128p) · A3[MFS] (max 127p, mín 29p) · A4[MFS] (max 129p, mín 28p) · A5[MFS] (max 124p, mín 37p)
- **M4:** A1[MFS] (max 128p, mín 24p) · A2[MFS] (max 130p, mín 25p) · A3[MS] (max 128p) · A4[MS] (max 127p) · A5[MFS] (max 130p, mín 17p)
- **M5:** A1[MFS] (max 130p, mín 32p) · A2[MFS] (max 123p, mín 30p) · A3[MFS] (max 128p, mín 6p) · A4[TMES] (max 128p, 5 tópicos, fonte 8,8pt) · A5[MFS] (max 125p, mín 41p)
- **M6:** A1[MFS] (max 126p, mín 27p) · A2[MFS] (max 126p, mín 44p) · A3[MS] (max 126p) · A4[MS] (max 124p) · A5[MFS] (max 129p, mín 59p)
- **M7:** A1[MFS] (max 88p, mín 1p) · A2[MFS] (max 129p, mín 27p) · A3[MFS] (max 126p, mín 52p) · A4[MFS] (max 127p, mín 35p) · A5[MFS] (max 95p, mín 33p)
- **M8:** A1[TMFES] (max 122p, mín 19p, 5 tópicos, fonte 8,2pt) · A2[MFS] (max 121p, mín 6p) · A3[MFS] (max 120p, mín 4p) · A4[MFS] (max 81p, mín 43p)
- **M9:** A1[MFS] (max 124p, mín 29p) · A2[MFS] (max 123p, mín 35p) · A3[MFS] (max 92p, mín 18p) · A4[MFS] (max 128p, mín 26p) · A5[MFS] (max 88p, mín 25p)
- **M10:** A1[MFS] (max 83p, mín 28p) · A2[MFS] (max 125p, mín 35p) · A3[MFS] (max 124p, mín 20p) · A4[MFS] (max 127p, mín 16p) · A5[MFS] (max 122p, mín 36p)

#### consultoria-teologica (49/50 aulas)

- **M1:** A2[MFS] (max 68p, mín 3p) · A3[FS] (, mín 3p) · A4[FS] (, mín 1p) · A5[MFS] (max 66p, mín 14p)
- **M2:** A1[MFS] (max 83p, mín 2p) · A2[MFS] (max 67p, mín 1p) · A3[MFS] (max 121p, mín 3p) · A4[MFS] (max 66p, mín 3p) · A5[MFS] (max 73p, mín 3p)
- **M3:** A1[MFS] (max 120p, mín 6p) · A2[FS] (, mín 2p) · A3[MFS] (max 79p, mín 3p) · A4[MFS] (max 71p, mín 3p) · A5[FS] (, mín 2p)
- **M4:** A1[MFS] (max 125p, mín 10p) · A2[FS] (, mín 2p) · A3[MFS] (max 119p, mín 1p) · A4[FS] (, mín 2p) · A5[MFS] (max 70p, mín 2p)
- **M5:** A1[MFS] (max 125p, mín 2p) · A2[MFS] (max 121p, mín 4p) · A3[FS] (, mín 3p) · A4[MFS] (max 124p, mín 4p) · A5[FS] (, mín 18p)
- **M6:** A1[MFS] (max 121p, mín 4p) · A2[FS] (, mín 5p) · A3[MFS] (max 122p, mín 16p) · A4[FS] (, mín 16p) · A5[MFS] (max 125p, mín 3p)
- **M7:** A1[MFS] (max 74p, mín 5p) · A2[MFS] (max 120p, mín 4p) · A3[MFS] (max 130p, mín 2p) · A4[FS] (, mín 22p) · A5[MFS] (max 123p, mín 14p)
- **M8:** A1[MFS] (max 79p, mín 2p) · A2[FES] (, mín 5p, fonte 10,4pt) · A3[FS] (, mín 4p) · A4[FS] (, mín 3p) · A5[MS] (max 122p)
- **M9:** A1[MFS] (max 67p, mín 8p) · A2[MFS] (max 125p, mín 2p) · A3[FS] (, mín 1p) · A4[MFES] (max 72p, mín 5p, fonte 10,6pt) · A5[MFS] (max 124p, mín 6p)
- **M10:** A1[MFS] (max 77p, mín 8p) · A2[FS] (, mín 5p) · A3[MFS] (max 82p, mín 3p) · A4[MFS] (max 82p, mín 1p) · A5[MFS] (max 67p, mín 3p)

#### terapia-trg (50/50 aulas)

- **M1:** A1[MFS] (max 127p, mín 36p) · A2[MFS] (max 124p, mín 27p) · A3[MFS] (max 124p, mín 44p) · A4[MFS] (max 127p, mín 17p) · A5[MFS] (max 129p, mín 12p)
- **M2:** A1[MFS] (max 128p, mín 7p) · A2[TMFGES] (max 124p, mín 43p, 5 tópicos, fonte 8,2pt) · A3[MS] (max 128p) · A4[MS] (max 126p) · A5[MFS] (max 127p, mín 52p)
- **M3:** A1[MS] (max 127p) · A2[MS] (max 130p) · A3[MFS] (max 122p, mín 6p) · A4[MFS] (max 122p, mín 23p) · A5[MFS] (max 129p, mín 42p)
- **M4:** A1[MFS] (max 124p, mín 9p) · A2[MS] (max 130p) · A3[MFS] (max 127p, mín 33p) · A4[MS] (max 129p) · A5[MFS] (max 130p, mín 4p)
- **M5:** A1[MFS] (max 130p, mín 11p) · A2[MFS] (max 129p, mín 11p) · A3[MFS] (max 126p, mín 42p) · A4[MFS] (max 126p, mín 18p) · A5[MFS] (max 127p, mín 10p)
- **M6:** A1[MFS] (max 126p, mín 13p) · A2[MFS] (max 129p, mín 26p) · A3[MFS] (max 127p, mín 36p) · A4[MFS] (max 129p, mín 47p) · A5[MS] (max 129p)
- **M7:** A1[MFS] (max 121p, mín 50p) · A2[MFS] (max 129p, mín 41p) · A3[TMFES] (max 126p, mín 16p, 5 tópicos, fonte 8,4pt) · A4[MFS] (max 129p, mín 34p) · A5[MFS] (max 126p, mín 22p)
- **M8:** A1[MFS] (max 127p, mín 38p) · A2[MFS] (max 129p, mín 13p) · A3[MFS] (max 122p, mín 25p) · A4[MFS] (max 127p, mín 13p) · A5[MFS] (max 125p, mín 4p)
- **M9:** A1[MFS] (max 130p, mín 23p) · A2[MFS] (max 129p, mín 34p) · A3[MFS] (max 84p, mín 5p) · A4[MFS] (max 127p, mín 8p) · A5[MFS] (max 127p, mín 19p)
- **M10:** A1[MFS] (max 127p, mín 11p) · A2[MFS] (max 128p, mín 26p) · A3[MFS] (max 120p, mín 20p) · A4[MFS] (max 127p, mín 28p) · A5[MFS] (max 128p, mín 16p)

#### autoestima-autoimagem (25/25 aulas)

- **M1:** A1[TMGES] (max 125p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 128p, mín 45p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 125p, mín 5p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 129p, mín 37p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 127p, mín 34p, 5 tópicos, fonte 8,6pt)
- **M2:** A1[TMFGES] (max 125p, mín 41p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 126p, mín 9p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 126p, mín 31p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 130p, mín 39p, 5 tópicos, fonte 8,4pt) · A5[TMGES] (max 127p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGES] (max 126p, mín 34p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 125p, mín 29p, 5 tópicos, fonte 8,2pt) · A3[TMGES] (max 127p, 5 tópicos, fonte 8,4pt) · A4[TMGES] (max 127p, 5 tópicos, fonte 8,4pt) · A5[TMGES] (max 130p, 5 tópicos, fonte 8,2pt)
- **M4:** A1[TMGES] (max 128p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 37p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 126p, mín 32p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 125p, mín 34p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 125p, mín 51p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[TMFGES] (max 128p, mín 10p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 41p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 97p, mín 20p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 83p, mín 41p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 125p, mín 18p, 5 tópicos, fonte 8,2pt)

#### relacionamento-casais (25/25 aulas)

- **M1:** A1[TMFGES] (max 127p, mín 9p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 126p, mín 5p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 126p, mín 9p, 5 tópicos, fonte 8,4pt) · A4[TMFGES] (max 125p, mín 27p, 5 tópicos, fonte 9pt) · A5[TMFGES] (max 130p, mín 3p, 5 tópicos, fonte 8,6pt)
- **M2:** A1[TMFGES] (max 127p, mín 10p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 127p, mín 4p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 127p, mín 12p, 5 tópicos, fonte 8,4pt) · A4[TMFGES] (max 127p, mín 3p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 127p, mín 6p, 5 tópicos, fonte 8,4pt)
- **M3:** A1[TMFGES] (max 127p, mín 3p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 127p, mín 3p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 127p, mín 4p, 5 tópicos, fonte 8,4pt) · A4[TMFGES] (max 124p, mín 9p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 127p, mín 7p, 5 tópicos, fonte 8,2pt)
- **M4:** A1[TMFGES] (max 129p, mín 6p, 5 tópicos, fonte 9pt) · A2[TMFGES] (max 126p, mín 4p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 127p, mín 11p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 128p, mín 9p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 127p, mín 10p, 4 tópicos, fonte 8,6pt)
- **M5:** A1[TMFGES] (max 130p, mín 1p, 5 tópicos, fonte 9pt) · A2[TMFGES] (max 127p, mín 19p, 5 tópicos, fonte 8,6pt) · A3[TMFGOES] (max 127p, mín 2p, 4 tópicos, fonte 8,2pt) · A4[TMFGES] (max 129p, mín 11p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 130p, mín 6p, 5 tópicos, fonte 9pt)

#### comunicacao-assertiva (25/25 aulas)

- **M1:** A1[MFS] (max 127p, mín 8p) · A2[MFS] (max 125p, mín 17p) · A3[MFS] (max 128p, mín 10p) · A4[MFS] (max 125p, mín 10p) · A5[MFS] (max 125p, mín 16p)
- **M2:** A1[MFS] (max 127p, mín 14p) · A2[MFS] (max 127p, mín 10p) · A3[MFS] (max 127p, mín 15p) · A4[MFS] (max 128p, mín 5p) · A5[MFS] (max 127p, mín 6p)
- **M3:** A1[MFS] (max 126p, mín 5p) · A2[MFS] (max 126p, mín 4p) · A3[MFS] (max 128p, mín 13p) · A4[MFS] (max 130p, mín 17p) · A5[MFS] (max 130p, mín 2p)
- **M4:** A1[FS] (, mín 6p) · A2[MFS] (max 123p, mín 13p) · A3[FS] (, mín 6p) · A4[MFS] (max 125p, mín 24p) · A5[MFS] (max 127p, mín 13p)
- **M5:** A1[MFS] (max 127p, mín 22p) · A2[MFS] (max 127p, mín 26p) · A3[MFS] (max 128p, mín 20p) · A4[MFS] (max 127p, mín 15p) · A5[MFS] (max 129p, mín 1p)

#### criatividade-solucao-problemas (25/25 aulas)

- **M1:** A1[MS] (max 130p) · A2[MS] (max 126p) · A3[MS] (max 129p) · A4[MS] (max 127p) · A5[MS] (max 125p)
- **M2:** A1[MS] (max 127p) · A2[MS] (max 127p) · A3[MS] (max 127p) · A4[MS] (max 126p) · A5[MS] (max 130p)
- **M3:** A1[MS] (max 130p) · A2[TMGES] (max 126p, 5 tópicos, fonte 8,4pt) · A3[MS] (max 126p) · A4[MS] (max 129p) · A5[TMGES] (max 128p, 5 tópicos, fonte 8,2pt)
- **M4:** A1[MGHS] (max 127p) · A2[MGHS] (max 129p) · A3[TMGHOES] (max 125p, 4 tópicos, fonte 8,2pt) · A4[MS] (max 127p) · A5[MS] (max 130p)
- **M5:** A1[MFS] (max 127p, mín 48p) · A2[MS] (max 130p) · A3[MS] (max 127p) · A4[MS] (max 188p) · A5[MS] (max 130p)

#### falar-em-publico (25/25 aulas)

- **M1:** A1[MFS] (max 126p, mín 22p) · A2[MFS] (max 127p, mín 10p) · A3[MFS] (max 127p, mín 16p) · A4[MFS] (max 124p, mín 32p) · A5[MFS] (max 126p, mín 47p)
- **M2:** A1[MFS] (max 129p, mín 17p) · A2[MS] (max 123p) · A3[MFS] (max 128p, mín 47p) · A4[MS] (max 127p) · A5[MS] (max 128p)
- **M3:** A1[MFS] (max 128p, mín 8p) · A2[MFS] (max 128p, mín 22p) · A3[MFS] (max 130p, mín 39p) · A4[MFS] (max 126p, mín 17p) · A5[MS] (max 127p)
- **M4:** A1[MS] (max 130p) · A2[MFS] (max 129p, mín 17p) · A3[MFS] (max 130p, mín 19p) · A4[MFS] (max 124p, mín 7p) · A5[MS] (max 127p)
- **M5:** A1[MFS] (max 128p, mín 36p) · A2[MS] (max 129p) · A3[MS] (max 127p) · A4[MFS] (max 127p, mín 37p) · A5[MS] (max 122p)

#### criacao-educacao-filhos (25/25 aulas)

- **M1:** A1[TMFGES] (max 129p, mín 4p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 5p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 130p, mín 8p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 127p, mín 3p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 128p, mín 20p, 5 tópicos, fonte 9pt)
- **M2:** A1[TMFGES] (max 128p, mín 7p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 127p, mín 6p, 5 tópicos, fonte 9pt) · A3[TMFGES] (max 129p, mín 7p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 129p, mín 23p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 130p, mín 3p, 5 tópicos, fonte 8,4pt)
- **M3:** A1[TMFGES] (max 126p, mín 14p, 5 tópicos, fonte 9pt) · A2[TMFGES] (max 127p, mín 12p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 129p, mín 11p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 125p, mín 5p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 127p, mín 4p, 5 tópicos, fonte 9pt)
- **M4:** A1[TMFGES] (max 132p, mín 22p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 122p, mín 13p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 129p, mín 5p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 127p, mín 15p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 127p, mín 2p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[TMFGES] (max 123p, mín 5p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 123p, mín 18p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 126p, mín 2p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 125p, mín 10p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 125p, mín 24p, 5 tópicos, fonte 8,6pt)

#### financas-familia (25/25 aulas)

- **M1:** A1[MFS] (max 126p, mín 22p) · A2[MS] (max 127p) · A3[MFS] (max 129p, mín 56p) · A4[MS] (max 126p) · A5[MFS] (max 130p, mín 19p)
- **M2:** A1[MS] (max 126p) · A2[MFS] (max 129p, mín 18p) · A3[MS] (max 129p) · A4[MFS] (max 125p, mín 14p) · A5[MS] (max 128p)
- **M3:** A1[TMFGES] (max 127p, mín 37p, 5 tópicos, fonte 8,6pt) · A2[TMGES] (max 124p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 130p, mín 43p, 5 tópicos, fonte 8,6pt) · A4[TMGES] (max 127p, 5 tópicos, fonte 8,6pt) · A5[TMGES] (max 127p, 5 tópicos, fonte 9pt)
- **M4:** A1[TMFGES] (max 126p, mín 38p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 129p, mín 11p, 5 tópicos, fonte 8,6pt) · A3[TMGES] (max 128p, 5 tópicos, fonte 8,6pt) · A4[TMGES] (max 130p, 4 tópicos, fonte 8,4pt) · A5[TMFGES] (max 128p, mín 5p, 5 tópicos, fonte 8,6pt)
- **M5:** A1[TMGES] (max 128p, 5 tópicos, fonte 9pt) · A2[TMFGES] (max 124p, mín 11p, 4 tópicos, fonte 8,4pt) · A3[TMGES] (max 128p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 129p, mín 18p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 125p, mín 21p, 5 tópicos, fonte 8,2pt)

#### gestao-emocional-estresse (25/25 aulas)

- **M1:** A1[TMFGES] (max 122p, mín 31p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 123p, mín 29p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 122p, mín 29p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 120p, mín 29p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 108p, mín 1p, 5 tópicos, fonte 8,2pt)
- **M2:** A1[TMFGES] (max 122p, mín 36p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 95p, mín 32p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 127p, mín 15p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 123p, mín 29p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 124p, mín 20p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGOES] (max 120p, mín 16p, 5 tópicos, fonte 8,2pt) · A2[TMFGOE] (max 98p, mín 18p, 4 tópicos, fonte 8,2pt) · A3[TMFGE] (max 121p, mín 32p, 5 tópicos, fonte 8,2pt) · A4[TMFGOE] (max 88p, mín 36p, 5 tópicos, fonte 8,2pt) · A5[TMFGOE] (max 78p, mín 42p, 5 tópicos, fonte 8,2pt)
- **M4:** A1[TMFGOES] (max 95p, mín 34p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 86p, mín 34p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 87p, mín 34p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 125p, mín 34p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 88p, mín 34p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[TMFGES] (max 129p, mín 5p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 127p, mín 4p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 132p, mín 20p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 126p, mín 3p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 124p, mín 19p, 5 tópicos, fonte 8,4pt)

#### habitos-produtividade (23/25 aulas)

- **M1:** A1[TMFGES] (max 128p, mín 16p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 128p, mín 36p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 128p, mín 39p, 5 tópicos, fonte 8,4pt) · A4[TMGES] (max 126p, 5 tópicos, fonte 8,4pt) · A5[TMGES] (max 126p, 5 tópicos, fonte 8,2pt)
- **M2:** A1[TMFGES] (max 129p, mín 35p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 129p, mín 23p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 127p, mín 40p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 95p, mín 14p, 5 tópicos, fonte 8,2pt) · A5[MFS] (max 123p, mín 11p)
- **M3:** A2[MFS] (max 80p, mín 40p) · A3[MFS] (max 85p, mín 26p) · A4[MF] (max 88p, mín 16p) · A5[MF] (max 123p, mín 35p)
- **M4:** A1[MF] (max 88p, mín 34p) · A2[MF] (max 88p, mín 34p) · A3[MF] (max 120p, mín 7p) · A5[MF] (max 91p, mín 8p)
- **M5:** A1[MFS] (max 124p, mín 1p) · A2[FS] (, mín 3p) · A3[MFS] (max 128p, mín 8p) · A4[MFS] (max 129p, mín 2p) · A5[MFS] (max 127p, mín 5p)

#### lideranca-equipes (25/25 aulas)

- **M1:** A1[MGHS] (max 128p) · A2[TMGOES] (max 127p, 5 tópicos, fonte 8,2pt) · A3[TMGES] (max 129p, 4 tópicos, fonte 8,2pt) · A4[TMGES] (max 130p, 5 tópicos, fonte 8,2pt) · A5[MS] (max 125p)
- **M2:** A1[MS] (max 128p) · A2[TMFGES] (max 127p, mín 18p, 5 tópicos, fonte 8,2pt) · A3[MS] (max 127p) · A4[MS] (max 130p) · A5[MFS] (max 128p, mín 29p)
- **M3:** A1[MGHS] (max 127p) · A2[MS] (max 129p) · A3[TMFGHES] (max 128p, mín 47p, 5 tópicos, fonte 8,2pt) · A4[MS] (max 124p) · A5[MS] (max 129p)
- **M4:** A1[MS] (max 182p) · A2[MS] (max 130p) · A3[MS] (max 127p) · A4[MS] (max 126p) · A5[TMGES] (max 129p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[MFS] (max 130p, mín 53p) · A2[TMGOES] (max 127p, 5 tópicos, fonte 8,2pt) · A3[MS] (max 129p) · A4[MS] (max 130p) · A5[MS] (max 129p)

#### preparatorio-noivos-namorados (25/25 aulas)

- **M1:** A1[TMFGES] (max 124p, mín 6p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 126p, mín 11p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 127p, mín 1p, 5 tópicos, fonte 9,4pt) · A4[TMFGES] (max 130p, mín 15p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 126p, mín 10p, 5 tópicos, fonte 8,8pt)
- **M2:** A1[TMFGES] (max 126p, mín 7p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 130p, mín 2p, 5 tópicos, fonte 9pt) · A3[TMFGES] (max 129p, mín 4p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 128p, mín 4p, 5 tópicos, fonte 9pt) · A5[TMFGES] (max 125p, mín 10p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGES] (max 126p, mín 13p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 130p, mín 17p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 126p, mín 12p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 130p, mín 34p, 5 tópicos, fonte 9pt) · A5[TMFGES] (max 130p, mín 11p, 5 tópicos, fonte 8,6pt)
- **M4:** A1[TMFGES] (max 126p, mín 10p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 21p, 5 tópicos, fonte 8,6pt) · A3[TMFGES] (max 130p, mín 15p, 5 tópicos, fonte 9pt) · A4[TMFGES] (max 128p, mín 2p, 5 tópicos, fonte 8,6pt) · A5[TMFGES] (max 130p, mín 4p, 5 tópicos, fonte 8,4pt)
- **M5:** A1[TMFGES] (max 129p, mín 3p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 126p, mín 2p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 130p, mín 17p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 126p, mín 11p, 5 tópicos, fonte 9pt) · A5[TMFGES] (max 130p, mín 17p, 5 tópicos, fonte 8,8pt)

#### novos-relacionamentos (25/25 aulas)

- **M1:** A1[TMFGES] (max 130p, mín 5p, 5 tópicos, fonte 8,2pt) · A2[TMFGOES] (max 124p, mín 4p, 4 tópicos, fonte 8,2pt) · A3[TMFGOES] (max 125p, mín 2p, 4 tópicos, fonte 8,2pt) · A4[TMFGES] (max 131p, mín 4p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 126p, mín 18p, 5 tópicos, fonte 8,4pt)
- **M2:** A1[TMFGOE] (max 66p, mín 12p, 5 tópicos, fonte 8,2pt) · A2[TMFGOE] (max 120p, mín 6p, 5 tópicos, fonte 8,2pt) · A3[TFGOE] (, mín 4p, 5 tópicos, fonte 8,2pt) · A4[TMFGOES] (max 123p, mín 17p, 5 tópicos, fonte 8,2pt) · A5[TMFGOES] (max 74p, mín 17p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGOES] (max 122p, mín 3p, 5 tópicos, fonte 8,2pt) · A2[TFGOES] (, mín 3p, 5 tópicos, fonte 8,2pt) · A3[TMFGOES] (max 122p, mín 6p, 5 tópicos, fonte 8,2pt) · A4[TFGOES] (, mín 6p, 5 tópicos, fonte 8,2pt) · A5[TMFGOES] (max 72p, mín 6p, 5 tópicos, fonte 8,2pt)
- **M4:** A1[TMFGOES] (max 120p, mín 7p, 5 tópicos, fonte 8,2pt) · A2[TFGOES] (, mín 4p, 5 tópicos, fonte 8,2pt) · A3[TFGOES] (, mín 2p, 5 tópicos, fonte 8,2pt) · A4[TFGOES] (, mín 4p, 5 tópicos, fonte 8,2pt) · A5[TFGOES] (, mín 11p, 5 tópicos, fonte 8,2pt)
- **M5:** A1[TMFGOES] (max 71p, mín 2p, 5 tópicos, fonte 8,2pt) · A2[TMFGOES] (max 69p, mín 8p, 5 tópicos, fonte 8,2pt) · A3[TFGOE] (, mín 1p, 5 tópicos, fonte 8,2pt) · A4[TFGOES] (, mín 6p, 5 tópicos, fonte 8,2pt) · A5[TMFGOE] (max 84p, mín 14p, 5 tópicos, fonte 8,2pt)

#### sexualidade-conjugal (25/25 aulas)

- **M1:** A1[TMFGES] (max 126p, mín 7p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 127p, mín 2p, 5 tópicos, fonte 8,4pt) · A3[TMFGOES] (max 130p, mín 7p, 4 tópicos, fonte 8,2pt) · A4[TMFGES] (max 126p, mín 11p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 130p, mín 10p, 5 tópicos, fonte 8,8pt)
- **M2:** A1[TMFGES] (max 129p, mín 2p, 5 tópicos, fonte 8,8pt) · A2[TMFGES] (max 129p, mín 5p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 130p, mín 19p, 5 tópicos, fonte 8,8pt) · A4[TMFGES] (max 125p, mín 29p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 132p, mín 2p, 5 tópicos, fonte 8,2pt)
- **M3:** A1[TMFGES] (max 127p, mín 23p, 5 tópicos, fonte 8,6pt) · A2[TMFGES] (max 130p, mín 13p, 5 tópicos, fonte 8,8pt) · A3[TMFGES] (max 127p, mín 6p, 5 tópicos, fonte 8,2pt) · A4[TMFGES] (max 128p, mín 9p, 4 tópicos, fonte 8,2pt) · A5[TMFGES] (max 127p, mín 11p, 5 tópicos, fonte 8,4pt)
- **M4:** A1[TMFGES] (max 129p, mín 2p, 5 tópicos, fonte 8,4pt) · A2[TMFGES] (max 126p, mín 12p, 5 tópicos, fonte 8,4pt) · A3[TMFGES] (max 128p, mín 14p, 5 tópicos, fonte 8,4pt) · A4[TMFGES] (max 126p, mín 3p, 5 tópicos, fonte 8,2pt) · A5[TMFGES] (max 129p, mín 20p, 5 tópicos, fonte 8,8pt)
- **M5:** A1[TMFGES] (max 124p, mín 2p, 5 tópicos, fonte 8,2pt) · A2[TMFGES] (max 128p, mín 3p, 5 tópicos, fonte 8,2pt) · A3[TMFGES] (max 127p, mín 6p, 5 tópicos, fonte 8,6pt) · A4[TMFGES] (max 127p, mín 11p, 5 tópicos, fonte 8,4pt) · A5[TMFGES] (max 129p, mín 15p, 5 tópicos, fonte 8,8pt)

#### sono-qualidade-vida (25/25 aulas)

- **M1:** A1[MFS] (max 122p, mín 4p) · A2[MFS] (max 130p, mín 23p) · A3[MFS] (max 123p, mín 37p) · A4[MFS] (max 122p, mín 11p) · A5[MFHS] (max 127p, mín 39p)
- **M2:** A1[MFS] (max 123p, mín 12p) · A2[MFS] (max 126p, mín 36p) · A3[MFS] (max 125p, mín 34p) · A4[MFS] (max 125p, mín 34p) · A5[MFS] (max 123p, mín 33p)
- **M3:** A1[MFS] (max 92p, mín 12p) · A2[MFS] (max 125p, mín 35p) · A3[MFS] (max 126p, mín 10p) · A4[MS] (max 124p) · A5[MS] (max 127p)
- **M4:** A1[MS] (max 127p) · A2[MS] (max 127p) · A3[MS] (max 126p) · A4[MGHS] (max 131p) · A5[MS] (max 129p)
- **M5:** A1[TMGES] (max 126p, 5 tópicos, fonte 8,6pt) · A2[TMGOES] (max 125p, 4 tópicos, fonte 8,2pt) · A3[TMGES] (max 126p, 5 tópicos, fonte 8,4pt) · A4[TMGHES] (max 127p, 5 tópicos, fonte 8,2pt) · A5[TMGHOES] (max 124p, 4 tópicos, fonte 8,2pt)

#### tecnicas-estudo-aprendizagem (25/25 aulas)

- **M1:** A1[MFS] (max 126p, mín 20p) · A2[MFS] (max 130p, mín 8p) · A3[MFS] (max 122p, mín 16p) · A4[MFS] (max 127p, mín 17p) · A5[MFS] (max 122p, mín 15p)
- **M2:** A1[MFS] (max 126p, mín 17p) · A2[MFS] (max 124p, mín 14p) · A3[FS] (, mín 16p) · A4[MS] (max 130p) · A5[FS] (, mín 18p)
- **M3:** A1[MS] (max 125p) · A2[MFS] (max 124p, mín 46p) · A3[MS] (max 122p) · A4[MS] (max 124p) · A5[MFS] (max 125p, mín 44p)
- **M4:** A1[MFS] (max 84p, mín 41p) · A2[MFS] (max 125p, mín 42p) · A3[MFS] (max 85p, mín 40p) · A4[MFS] (max 120p, mín 39p) · A5[MFS] (max 123p, mín 40p)
- **M5:** A1[MFS] (max 124p, mín 39p) · A2[MFS] (max 86p, mín 22p) · A3[MFS] (max 83p, mín 42p) · A4[MFS] (max 87p, mín 21p) · A5[MFS] (max 121p, mín 22p)

### Situação atual (pipeline corrigido, PR #402)

A mesma varredura com o pipeline atual sobre as 1.125 aulas: **0 falhas de estrutura** — todas as aulas listadas acima agora montam 6 tópicos × 6 parágrafos canônicos; preenchimento mínimo de 90,2% em todos os 6.750 tópicos, sem estouros e sem fontes espremidas (menor fonte 10,8pt), conforme a varredura modal-exata da rodada 2. Nenhum capítulo ficou para trás.

