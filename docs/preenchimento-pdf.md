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
