// Provas dos módulos — lideranca-equipes (19 novos cursos, lote 8, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'Liderar é, antes de tudo,', o: ['Servir, apoiar e inspirar as pessoas', 'Mandar e controlar', 'Aparecer e ser notado', 'Evitar responsabilidades'], c: 0 },
      { q: 'Os estilos de liderança devem:', o: ['Ser combinados conforme a necessidade', 'Ser sempre iguais', 'Evitar a participação da equipe', 'Ser escolhidos por moda'], c: 0 },
      { q: 'Liderar a si mesmo inclui:', o: ['Disciplina, coerência e controle emocional', 'Ignorar regras', 'Delegar tudo', 'Evitar decisões'], c: 0 },
      { q: 'Propósito e valores na liderança servem para:', o: ['Guiar decisões e transmitir segurança', 'Decorar discursos', 'Impor opiniões', 'Criar burocracia'], c: 0 },
      { q: 'A confiança da equipe se constrói com:', o: ['Coerência, transparência e cumprimento de promessas', 'Promessas exageradas', 'Silêncio sobre problemas', 'Pressão constante'], c: 0 },
    ],
    text: [
      { q: 'Explique com suas palavras o que é liderança e o que ela não é.' },
      { q: 'Analise seu estilo de liderança e quando você o adapta.' },
      { q: 'Escreva três melhorias para sua autoliderança.' },
      { q: 'Monte um cartão de princípios com seus valores como líder.' },
      { q: 'Liste cinco atitudes para fortalecer a confiança da sua equipe.' },
    ],
  },
  {
    choice: [
      { q: 'A comunicação de líderes deve ser:', o: ['Clara, transparente e coerente com as ações', 'Confusa e técnica', 'Rara e misteriosa', 'Apenas por e-mail'], c: 0 },
      { q: 'Reuniões que valem a pena têm:', o: ['Objetivo claro, pauta e acordos ao final', 'Sempre muitas horas', 'Sem pauta definida', 'Apenas monólogos'], c: 0 },
      { q: 'Feedback que desenvolve é:', o: ['Específico, focado no comportamento e com acompanhamento', 'Genérico e vago', 'Focado na pessoa', 'Apenas críticas'], c: 0 },
      { q: 'A escuta ativa em liderança significa:', o: ['Ouvir com atenção, perguntar e confirmar o entendido', 'Ouvir para responder rápido', 'Concordar sempre', 'Evitar conversas'], c: 0 },
      { q: 'Ao comunicar decisões difíceis, é importante:', o: ['Ser claro, honesto e humano', 'Esconder o contexto', 'Comunicar por mensagem genérica', 'Ignorar as reações'], c: 0 },
    ],
    text: [
      { q: 'Escreva duas mensagens-chave para comunicar metas e mudanças.' },
      { q: 'Monte um modelo de pauta para reuniões produtivas.' },
      { q: 'Escreva três feedbacks reais: elogio, melhoria e correção.' },
      { q: 'Descreva uma experiência de escuta ativa e o que aprendeu.' },
      { q: 'Monte um roteiro para comunicar uma decisão difícil com respeito.' },
    ],
  },
  {
    choice: [
      { q: 'Um time que funciona tem:', o: ['Objetivos comuns, respeito e comunicação aberta', 'Apenas metas individuais', 'Silêncio obrigatório', 'Competição interna'], c: 0 },
      { q: 'Distribuir papéis com complementaridade é:', o: ['Reconhecer talentos e evitar sobrecargas', 'Dar tudo a um só', 'Ignorar perfis', 'Sortear tarefas'], c: 0 },
      { q: 'Colaboração real significa:', o: ['Ajudar, dividir informações e celebrar juntos', 'Trabalhar sozinho', 'Competir com o colega', 'Guardar informações'], c: 0 },
      { q: 'Conflitos em equipes devem ser:', o: ['Conduzidos cedo, com foco no problema', 'Ignorados', 'Encerrados com gritos', 'Transferidos sempre'], c: 0 },
      { q: 'Liderar no remoto, híbrido e presencial exige:', o: ['Presença, clareza e cuidado em qualquer modelo', 'Controle rígido', 'Menos comunicação', 'Regras iguais sem adaptação'], c: 0 },
    ],
    text: [
      { q: 'Escreva um guia de boas-vindas para novos membros da equipe.' },
      { q: 'Analise os papéis da sua equipe e proponha ajustes.' },
      { q: 'Liste três atitudes para fortalecer a colaboração real.' },
      { q: 'Descreva como conduziria um conflito em equipe do início ao fim.' },
      { q: 'Escreva adaptações de liderança para cada modelo de trabalho.' },
    ],
  },
  {
    choice: [
      { q: 'Delegar com confiança é:', o: ['Explicar o objetivo, dar autonomia e acompanhar', 'Fazer tudo sozinho', 'Abandonar a tarefa', 'Controlar cada passo'], c: 0 },
      { q: 'Mentorar e desenvolver pessoas inclui:', o: ['Acompanhar crescimento e abrir portas', 'Competir com a equipe', 'Evitar feedbacks', 'Trabalhar sozinho'], c: 0 },
      { q: 'Reconhecer e valorizar conquistas:', o: ['Motiva e fortalece a equipe', 'Não faz diferença', 'Cria vaidade', 'Deve ser evitado'], c: 0 },
      { q: 'Diversidade e inclusão tornam a equipe:', o: ['Mais criativa, forte e justa', 'Mais confusa', 'Mais lenta', 'Indiferente'], c: 0 },
      { q: 'Para lidar com pessoas difíceis, é útil:', o: ['Calma, feedbacks claros e limites respeitosos', 'Gritos', 'Ignorar o problema', 'Culpar publicamente'], c: 0 },
    ],
    text: [
      { q: 'Monte um plano de delegação para as próximas semanas.' },
      { q: 'Escreva um plano de mentoria para alguém da sua equipe.' },
      { q: 'Liste formas de reconhecer conquistas (públicas e privadas).' },
      { q: 'Proponha ações para fortalecer a diversidade e inclusão.' },
      { q: 'Descreva como agiria em uma situação com uma pessoa difícil.' },
    ],
  },
  {
    choice: [
      { q: 'Sinais de alerta de esgotamento incluem:', o: ['Cansaço extremo, irritação e desânimo', 'Alegria constante', 'Energia renovada', 'Sono tranquilo'], c: 0 },
      { q: 'Resultados com saúde são conquistados com:', o: ['Metas realistas e ritmos sustentáveis', 'Cobrança sem limites', 'Horas extras sem fim', 'Pressão constante'], c: 0 },
      { q: 'Em mudanças e incerteza, o líder deve:', o: ['Comunicar com transparência e manter a calma', 'Esconder informações', 'Fugir das decisões', 'Aumentar a pressão'], c: 0 },
      { q: 'Liderar para cima e para fora é:', o: ['Construir confiança com superiores e parceiros', 'Ignorar outras áreas', 'Evitar negociações', 'Competir com o chefe'], c: 0 },
      { q: 'Um plano de liderança inclui:', o: ['Valores, metas de desenvolvimento e revisões periódicas', 'Apenas metas financeiras', 'Somente autocrítica', 'Nenhum acompanhamento'], c: 0 },
    ],
    text: [
      { q: 'Monte um plano de proteção contra o esgotamento para sua equipe.' },
      { q: 'Inclua indicadores de bem-estar nas suas metas de resultados.' },
      { q: 'Escreva um plano de comunicação para momentos de mudança.' },
      { q: 'Analise suas relações profissionais e proponha melhorias.' },
      { q: 'Escreva seu plano pessoal de liderança para os próximos meses.' },
    ],
  },
];
