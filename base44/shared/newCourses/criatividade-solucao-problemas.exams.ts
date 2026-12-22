// Provas dos módulos — criatividade-solucao-problemas (19 novos cursos, lote 8, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'O padrão de beleza vendido pela sociedade é:', o: ['Um negócio que cria insatisfação', 'Uma verdade absoluta', 'Um retrato da realidade', 'Uma regra natural'], c: 0 },
      { q: 'Suas características únicas são:', o: ['Sua assinatura no mundo, digna de orgulho', 'Defeitos a esconder', 'Indiferentes', 'Iguais às dos outros'], c: 0 },
      { q: 'A autoimagem pode diferir da realidade porque:', o: ['Costumamos ser nossos piores críticos', 'Nós nos vemos com perfeição', 'A realidade não importa', 'Não há diferença'], c: 0 },
      { q: 'A beleza em todas as idades:', o: ['Se transforma e ganha profundidade', 'Tem prazo de validade', 'Só existe na juventude', 'Depende de cosméticos'], c: 0 },
      { q: 'Começar a beleza por dentro significa:', o: ['Cuidar da autoestima, saúde e pensamentos gentis', 'Usar mais cosméticos', 'Seguir padrões', 'Evitar espelhos'], c: 0 },
    ],
    text: [
      { q: 'Analise de onde vêm as ideias de beleza que você absorveu.' },
      { q: 'Liste dez características suas únicas e o que elas contam.' },
      { q: 'Compare sua autodescrição com a visão de pessoas de confiança.' },
      { q: 'Escreva o que cada fase da sua vida trouxe de beleza.' },
      { q: 'Monte práticas diárias para cuidar da beleza de dentro para fora.' },
    ],
  },
  {
    choice: [
      { q: 'Olhar no espelho com gentileza ajuda a:', o: ['Transformar a autoimagem e a relação consigo', 'Aumentar a autocrítica', 'Ignorar a aparência', 'Criar ansiedade'], c: 0 },
      { q: 'Em fotos e redes sociais, é importante lembrar que:', o: ['Cada pessoa mostra um recorte e há filtros', 'Tudo é real', 'Comparar-se é saudável', 'A imagem é a vida inteira'], c: 0 },
      { q: 'Roupas que são suas são aquelas que:', o: ['Expressam sua personalidade e fazem bem', 'Estão na moda', 'Custam caro', 'Outros aprovam'], c: 0 },
      { q: 'Descobrir cores e estilos que combinam:', o: ['Facilita escolhas e realça a beleza natural', 'Não faz diferença', 'Limita a criatividade', 'É desperdício de tempo'], c: 0 },
      { q: 'Perceber o que faz bem a você é:', o: ['Um caminho para autoconfiança', 'Um capricho', 'Indiferente', 'Uma imposição social'], c: 0 },
    ],
    text: [
      { q: 'Escreva uma frase gentil para praticar diante do espelho por uma semana.' },
      { q: 'Analise seu uso de redes sociais e escreva ajustes saudáveis.' },
      { q: 'Monte três looks que expressam sua personalidade.' },
      { q: 'Escreva sua paleta pessoal de cores que mais te valorizam.' },
      { q: 'Liste o que faz bem e o que quer mudar em sua imagem.' },
    ],
  },
  {
    choice: [
      { q: 'Rotinas simples de cuidado funcionam melhor quando são:', o: ['Possíveis, constantes e agradáveis', 'Complexas e rápidas', 'Ocasionais e perfeitas', 'Idênticas às dos outros'], c: 0 },
      { q: 'Cuidar de pele, cabelo e saúde inclui:', o: ['Limpeza, hidratação, proteção e consultas de rotina', 'Apenas produtos caros', 'Só dieta', 'Nenhum cuidado'], c: 0 },
      { q: 'O equilíbrio entre descanso e movimento:', o: ['Traz energia, humor e qualidade de vida', 'Não é necessário', 'Depende só do movimento', 'Depende só do descanso'], c: 0 },
      { q: 'Cuidar sem exageros significa:', o: ['Manter o bom senso e o prazer no cuidado', 'Cuidar o máximo possível', 'Evitar cuidados', 'Gastar sem limites'], c: 0 },
      { q: 'O cuidado como respeito próprio nasce:', o: ['Do amor por si, não da insegurança', 'Da pressão social', 'Da comparação', 'Da obrigação'], c: 0 },
    ],
    text: [
      { q: 'Monte uma rotina matinal e noturna de cuidados simples.' },
      { q: 'Escreva três melhorias para seus hábitos de pele, cabelo e saúde.' },
      { q: 'Analise sua rotina e proponha ajustes de descanso e movimento.' },
      { q: 'Defina limites saudáveis de tempo e gastos com cuidados.' },
      { q: 'Escreva uma declaração de respeito próprio para si.' },
    ],
  },
  {
    choice: [
      { q: 'Postura e olhar de segurança se constroem com:', o: ['Prática diária e atenção ao corpo', 'Dom nato', 'Roupas caras', 'Silêncio'], c: 0 },
      { q: 'Voz e sorriso ajudam a criar uma presença:', o: ['Acolhedora e marcante', 'Distante e fria', 'Indiferente', 'Agressiva'], c: 0 },
      { q: 'Reduzir comparações no dia a dia:', o: ['Libera energia para viver a própria jornada', 'Induz à apatia', 'É impossível', 'Evita novas amizades'], c: 0 },
      { q: 'Diante de elogios e críticas, é saudável:', o: ['Receber com equilíbrio, sem definir seu valor por eles', 'Levar tudo ao pé da letra', 'Ignorar tudo sempre', 'Desistir diante de críticas'], c: 0 },
      { q: 'Sua beleza em movimento se expressa quando:', o: ['Você vive com autenticidade e prazer', 'Segue padrões rigorosos', 'Evita atividades', 'Fica parada'], c: 0 },
    ],
    text: [
      { q: 'Pratique postura e olhar de segurança e relate como se sentiu.' },
      { q: 'Grave-se falando e escreva ajustes de voz e sorriso.' },
      { q: 'Escreva três pensamentos gentis para substituir comparações.' },
      { q: 'Monte respostas possíveis para elogios e críticas.' },
      { q: 'Liste atividades que fazem você se sentir belo e vivo.' },
    ],
  },
  {
    choice: [
      { q: 'Levar sua beleza para o trabalho é:', o: ['Combinar profissionalismo e autenticidade', 'Ignorar a ocasião', 'Copiar os colegas', 'Não se importar'], c: 0 },
      { q: 'Em fotos e ocasiões especiais, o mais bonito é:', o: ['A alegria de viver o presente', 'A perfeição da pose', 'A roupa cara', 'O filtro usado'], c: 0 },
      { q: 'Envelhecer com beleza é:', o: ['Aceitar mudanças com gratidão e cuidado', 'Lutar contra o tempo', 'Esconder a idade', 'Desistir de si'], c: 0 },
      { q: 'Inspirar outras pessoas com autenticidade é:', o: ['Ser verdadeiro e cuidar de si com amor', 'Ser perfeito', 'Dar ordens', 'Chamar atenção'], c: 0 },
      { q: 'Celebrar a beleza de ser você é:', o: ['Reconhecer sua singularidade e se cuidar com amor', 'Competir com os outros', 'Seguir padrões', 'Evitar espelhos'], c: 0 },
    ],
    text: [
      { q: 'Escreva como expressar autenticidade no ambiente de trabalho.' },
      { q: 'Descreva um preparativo gostoso para uma ocasião especial.' },
      { q: 'Escreva o que quer viver daqui para frente envelhecendo com beleza.' },
      { q: 'Analise quem você inspira e como ser exemplo de autoaceitação.' },
      { q: 'Monte uma lista de celebração da beleza de ser quem você é.' },
    ],
  },
];
