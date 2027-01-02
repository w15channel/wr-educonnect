# Pedidos reutilizáveis de auditoria de cursos — P1 e P2

Registra os dois pedidos-padrão definidos pelo solicitante para aplicar,
sucessivamente, aos cursos profissionalizantes e educacionais. O TCC fica
fora do escopo de P1 (já passou por reescrita temática completa).

## Estrutura-alvo de referência (declaração do solicitante)

Cada módulo contém capítulos (aulas); cada capítulo é composto por
**6 tópicos**; os 6 tópicos ocupam **6 páginas completas de PDF — 1 página
inteira por tópico**. No critério operacional do gerador
(`src/lib/apostilaStructure.js` + `ApostilaPrintModal.jsx`), 1 página por
tópico = 6 parágrafos de 60–65 palavras por tópico (360–390 palavras/tópico),
com o tópico cabendo em exatamente 1 página A4 na fonte-base.

> Observação de compatibilidade: os cursos atuais têm **5 aulas por módulo**
> (10 módulos nos profissionalizantes e no TCC; 5 módulos nos educacionais),
> mapeados 1:1 às tarefas no banco. A otimização (P2) **mantém** o número de
> aulas/tópicos existente em cada curso — ela corrige o conteúdo dentro da
> estrutura entregue, sem alterar o mapeamento aula↔tarefa.

## P1 — Verificação integral (leitura completa com relatório)

Ler o curso **inteiro** (todos os módulos, aulas, tópicos e parágrafos) e
relatar observações de consistência e lógica, sem corrigir nada:

- a arquitetura pedagógica é lógica de ponta a ponta? (progressão entre
  módulos, pré-requisitos respeitados, retomadas anunciadas)
- as referências cruzadas entre aulas são reais (o que uma aula promete, a
  outra entrega)?
- há contradições entre aulas/tópicos?
- as atividades (tópico 6) estão no tema da aula?
- defeitos localizados de acabamento, com exemplos concretos
  (módulo/aula/tópico/parágrafo), classificados por tipo:

  1. **frases-molde repetidas** nos fechamentos (P5–P6) de muitos tópicos —
     em geral ~1/3 das palavras do tópico;
  2. **títulos truncados** emendados em frases-molde (ex.: "em neurociência
     da hipnose: o", "aprofundamento e manutenção do");
  3. **fragmentos transplantados** de outras aulas no meio do texto;
  4. **artefatos de quebra de parágrafo** (conectivos soltos no fim do
     parágrafo — "Em seguida.", "Dessa forma." —, minúscula depois de ponto);
  5. **typos e acentos faltantes**.

Entregável de P1: relatório de observações ao solicitante (sem edição de
arquivos). Se a arquitetura estiver íntegra e os defeitos forem apenas de
acabamento, o parecer deve dizê-lo explicitamente.

## P2 — Otimização do conteúdo nos pontos de P1

Trabalhar cada ponto defeituoso levantado em P1, **preservando todo o
conteúdo correto** (nunca reescrever o que está bom):

1. substituir as frases-molde de fechamento por frases autorais variadas,
   ancoradas no tema do tópico (título completo/segmento pré-dois-pontos,
   nunca truncado no meio da frase), sem repetir a mesma frase no mesmo
   tópico nem concentrá-la ao longo do curso;
2. corrigir os títulos truncados (usar o título inteiro ou o segmento
   antes dos dois-pontos; respeitar artigos/contrações: "de {tema}" não
   pode gerar "em do …", "domínio de o que …" etc. — títulos-oração ou com
   verbo no início recebem apenas molduras compatíveis);
3. substituir cada fragmento transplantado por frase sobre o tema local;
4. sanar os artefatos de quebra (conectivos soltos incorporados à frase
   seguinte; ". minúscula" → vírgula — no formato chunk do sistema, a
   fronteira entre parágrafos no meio de uma frase é o formato canônico de
   `normalizeTopicParagraphs`, não um defeito a perseguir);
5. corrigir typos/acentos pontuais.

Restrições ao aplicar P2:

- parágrafos de 60–65 palavras; 6 parágrafos por tópico; 6 tópicos por aula;
- unicidade de parágrafos no curso (deduplicar trocando a frase de um dos
  lados, nunca o texto autoral);
- passar na guarda existente (`generatorCriteria.test.js`: TTR ≥ 0,44,
  palavra de conteúdo mais frequente ≤ 9/parágrafo, "qualquer" < 10%) e na
  suíte completa + build;
- **leitura amostral pós-correção** obrigatória (métricas zeradas não
  garantem sentido — lição das auditorias anteriores);
- se P2 for aplicado a outro curso, auditorar primeiro com P1 e só então P2.

## Registro de aplicações

### Hipnoterapia Mentalista — P1+P2 (2026-12-15)

- **P1**: leitura integral dos 10 módulos × 5 aulas (50 aulas). Arquitetura
  aprovada (fundamentos → estados/atenção → técnica → aplicações →
  mentalismo → ética/lei → aprendizagem → casos → evidência → supervisão),
  referências cruzadas reais, sem contradições e sem aulas fora do tema.
  Defeitos apenas de acabamento, nas 5 classes acima.
- **P2**: 1.089 frases-molde substituídas (300 tópicos); 7 transplantes
  corrigidos (M1A5T1 efeito de palco, M2A4T1 leitura crítica, M3A5T1 rotina
  de atualização, M4A3T1 acumular certificados, M6A5T1 espinha de protocolo
  de hábitos, M8A4T1 instrumentos de avaliação, M1A1T1 flexibilidade);
  376 quebras ". minúscula" saneadas; 11 conectivos soltos removidos;
  typos corrigidos (rituar, rumivos, "a assentimento", duplicação
  "ao longo do tempo ao longo do tempo", "entretém" com acento combinante,
  necessario/construcao/trajetoria/atencao/seguranca residuais).
- Verificação final: 0 núcleos-molde restantes; 0 parágrafos duplicados;
  0 parágrafos fora de 60–65 palavras; suíte **370/370**; build OK;
  leitura amostral de aulas completas (M1A5, M6A5) aprovada.
