// Provas dos módulos — lideranca-equipes (19 novos cursos, lote 8, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'Liderar é, antes de tudo,', o: ['Servir, apoiar e inspirar as pessoas', 'Mandar e controlar', 'Aparecer e ser notado', 'Evitar responsabilidades'], c: 0 },
      { q: 'Os estilos de liderança devem:', o: ['Ser sempre iguais', 'Ser combinados conforme a necessidade', 'Evitar a participação da equipe', 'Ser escolhidos por moda'], c: 1 },
      { q: 'Liderar a si mesmo inclui:', o: ['Ignorar regras', 'Delegar tudo', 'Disciplina, coerência e controle emocional', 'Evitar decisões'], c: 2 },
      { q: 'Propósito e valores na liderança servem para:', o: ['Decorar discursos', 'Impor opiniões', 'Criar burocracia', 'Guiar decisões e transmitir segurança'], c: 3 },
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
      { q: 'A comunicação de líderes deve ser:', o: ['Confusa e técnica', 'Clara, transparente e coerente com as ações', 'Rara e misteriosa', 'Apenas por e-mail'], c: 1 },
      { q: 'Reuniões que valem a pena têm:', o: ['Sempre muitas horas', 'Sem pauta definida', 'Objetivo claro, pauta e acordos ao final', 'Apenas monólogos'], c: 2 },
      { q: 'Feedback que desenvolve é:', o: ['Genérico e vago', 'Focado na pessoa', 'Apenas críticas', 'Específico, focado no comportamento e com acompanhamento'], c: 3 },
      { q: 'A escuta ativa em liderança significa:', o: ['Ouvir com atenção, perguntar e confirmar o entendido', 'Ouvir para responder rápido', 'Concordar sempre', 'Evitar conversas'], c: 0 },
      { q: 'Ao comunicar decisões difíceis, é importante:', o: ['Esconder o contexto', 'Ser claro, honesto e humano', 'Comunicar por mensagem genérica', 'Ignorar as reações'], c: 1 },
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
      { q: 'Um time que funciona tem:', o: ['Apenas metas individuais', 'Silêncio obrigatório', 'Objetivos comuns, respeito e comunicação aberta', 'Competição interna'], c: 2 },
      { q: 'Distribuir papéis com complementaridade é:', o: ['Dar tudo a um só', 'Ignorar perfis', 'Sortear tarefas', 'Reconhecer talentos e evitar sobrecargas'], c: 3 },
      { q: 'Colaboração real significa:', o: ['Ajudar, dividir informações e celebrar juntos', 'Trabalhar sozinho', 'Competir com o colega', 'Guardar informações'], c: 0 },
      { q: 'Conflitos em equipes devem ser:', o: ['Ignorados', 'Conduzidos cedo, com foco no problema', 'Encerrados com gritos', 'Transferidos sempre'], c: 1 },
      { q: 'Liderar no remoto, híbrido e presencial exige:', o: ['Controle rígido', 'Menos comunicação', 'Presença, clareza e cuidado em qualquer modelo', 'Regras iguais sem adaptação'], c: 2 },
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
      { q: 'Delegar com confiança é:', o: ['Fazer tudo sozinho', 'Abandonar a tarefa', 'Controlar cada passo', 'Explicar o objetivo, dar autonomia e acompanhar'], c: 3 },
      { q: 'Mentorar e desenvolver pessoas inclui:', o: ['Acompanhar crescimento e abrir portas', 'Competir com a equipe', 'Evitar feedbacks', 'Trabalhar sozinho'], c: 0 },
      { q: 'Reconhecer e valorizar conquistas:', o: ['Não faz diferença', 'Motiva e fortalece a equipe', 'Cria vaidade', 'Deve ser evitado'], c: 1 },
      { q: 'Diversidade e inclusão tornam a equipe:', o: ['Mais confusa', 'Mais lenta', 'Mais criativa, forte e justa', 'Indiferente'], c: 2 },
      { q: 'Para lidar com pessoas difíceis, é útil:', o: ['Gritos', 'Ignorar o problema', 'Culpar publicamente', 'Calma, feedbacks claros e limites respeitosos'], c: 3 },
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
      { q: 'Resultados com saúde são conquistados com:', o: ['Cobrança sem limites', 'Metas realistas e ritmos sustentáveis', 'Horas extras sem fim', 'Pressão constante'], c: 1 },
      { q: 'Em mudanças e incerteza, o líder deve:', o: ['Esconder informações', 'Fugir das decisões', 'Comunicar com transparência e manter a calma', 'Aumentar a pressão'], c: 2 },
      { q: 'Liderar para cima e para fora é:', o: ['Ignorar outras áreas', 'Evitar negociações', 'Competir com o chefe', 'Construir confiança com superiores e parceiros'], c: 3 },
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
