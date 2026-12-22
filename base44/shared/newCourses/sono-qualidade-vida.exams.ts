// Provas dos módulos — sono-qualidade-vida (19 novos cursos, lote 8, educacional).
// Cada módulo tem 5 questões de múltipla escolha (4 alternativas) e 5 discursivas.
// Registro educacional: linguagem simples que constrói autonomia.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  {
    choice: [
      { q: 'As mudanças do corpo com o tempo são:', o: ['Naturais e fazem parte da vida', 'Sinais de fracasso', 'Para serem escondidas', 'Evitáveis com força de vontade'], c: 0 },
      { q: 'A idade traz de bom:', o: ['Sabedoria, experiência e tempo para o que importa', 'Apenas perdas', 'Nada relevante', 'Somente doenças'], c: 0 },
      { q: 'Um mito sobre envelhecer é:', o: ['Que não se aprende mais com a idade', 'Que a experiência vale muito', 'Que cada fase tem sua beleza', 'Que amizades importam'], c: 0 },
      { q: 'Suas histórias de vida são valiosas porque:', o: ['São um legado que conecta gerações', 'Não interessam a ninguém', 'Só servem para recordar', 'Devem ser guardadas em silêncio'], c: 0 },
      { q: 'Comparar-se menos ajuda a:', o: ['Viver com mais alegria e paz', 'Ficar indiferente', 'Evitar relacionamentos', 'Competir mais'], c: 0 },
    ],
    text: [
      { q: 'Descreva as mudanças que percebe no seu corpo e como cuida delas.' },
      { q: 'Liste dez coisas boas que a idade trouxe para a sua vida.' },
      { q: 'Desmonte dois mitos sobre envelhecer com exemplos reais.' },
      { q: 'Conte três histórias suas que merecem ser registradas como legado.' },
      { q: 'Escreva pensamentos gentis para substituir o hábito de se comparar.' },
    ],
  },
  {
    choice: [
      { q: 'Nomear os sentimentos que sentimos:', o: ['Ajuda a aliviar o peso deles', 'Deixa tudo pior', 'Não faz diferença', 'É sinal de fraqueza'], c: 0 },
      { q: 'Um medo comum desta fase da vida é:', o: ['A solidão e a perda de independência', 'A falta de moda', 'O excesso de elogios', 'A viagem para o exterior'], c: 0 },
      { q: 'Seu valor como pessoa:', o: ['Não tem prazo de validade', 'Depende da produtividade', 'Diminui com a idade', 'Depende da opinião alheia'], c: 0 },
      { q: 'Acolher os lutos de cada fase significa:', o: ['Sentir com respeito e dar tempo à cura', 'Nunca superar', 'Esquecer o que passou', 'Evitar falar do assunto'], c: 0 },
      { q: 'Pedir ajuda nesta fase da vida é:', o: ['Um ato de sabedoria e maturidade', 'Um sinal de fraqueza', 'Desnecessário', 'Motivo de vergonha'], c: 0 },
    ],
    text: [
      { q: 'Escreva sobre tristeza, saudade e mudanças que sente nesta fase.' },
      { q: 'Reconheça seus medos e escreva uma atitude prática para cada um.' },
      { q: 'Liste cinco qualidades suas que o tempo fez crescer.' },
      { q: 'Escreva uma despedida simbólica para um luto que ainda pesa.' },
      { q: 'Descreva como pode pedir ajuda com naturalidade quando precisar.' },
    ],
  },
  {
    choice: [
      { q: 'O movimento nesta fase da vida deve ser:', o: ['Com prazer e adequado às possibilidades', 'Extremo e cansativo', 'Evitado completamente', 'Igual ao de jovens'], c: 0 },
      { q: 'Para dormir e comer melhor, é útil:', o: ['Horários regulares e refeições equilibradas', 'Dietas radicais', 'Pular refeições', 'Dormir em horários aleatórios'], c: 0 },
      { q: 'Check-ups e cuidados preventivos são importantes porque:', o: ['Protegem a saúde e a independência', 'São apenas burocracia', 'Substituem hábitos saudáveis', 'Só servem quando se está doente'], c: 0 },
      { q: 'Sobre afeto e sexualidade nesta fase, vale considerar que:', o: ['Fazem parte da vida inteira com naturalidade', 'Têm prazo de validade', 'Devem ser evitados', 'Só importam na juventude'], c: 0 },
      { q: 'Respeitar limites e possibilidades é:', o: ['Cuidar com sabedoria, sem culpa', 'Desistir de viver', 'Sinal de fragilidade', 'Evitar novas experiências'], c: 0 },
    ],
    text: [
      { q: 'Monte uma rotina de movimento prazerosa e adequada para você.' },
      { q: 'Escreva três ajustes para dormir e comer melhor nesta fase.' },
      { q: 'Monte sua agenda de check-ups e perguntas para as consultas.' },
      { q: 'Escreva como conversar sobre afeto e sexualidade com naturalidade.' },
      { q: 'Liste seus limites e possibilidades atuais com honestidade.' },
    ],
  },
  {
    choice: [
      { q: 'Com filhos adultos, é saudável:', o: ['Respeitar escolhas e dar conselhos sem impor', 'Controlar decisões', 'Cobrar todos os dias', 'Evitar o contato'], c: 0 },
      { q: 'Amizades que nutrem são importantes porque:', o: ['São remédio para a alma e trazem companhia', 'Não fazem diferença', 'Substituem a família', 'Só importam na juventude'], c: 0 },
      { q: 'A solidão que machuca pode ser transformada com:', o: ['Companhias saudáveis e atividades com sentido', 'Silêncio permanente', 'Isolamento voluntário', 'Trabalho sem descanso'], c: 0 },
      { q: 'Ser avô ou avó é um papel de:', o: ['Transmitir histórias, valores e afeto', 'Substituir os pais', 'Controlar a família', 'Apenas presentear'], c: 0 },
      { q: 'Experimentar novos papéis sociais nesta fase:', o: ['Renova o sentido da vida', 'É tarde demais', 'É arriscado demais', 'Não traz benefícios'], c: 0 },
    ],
    text: [
      { q: 'Escreva como renovar sua relação com filhos adultos.' },
      { q: 'Liste suas amizades queridas e como nutri-las melhor.' },
      { q: 'Analise sua relação com a solidão e formas de transformá-la.' },
      { q: 'Descreva como vive (ou quer viver) o papel de avô ou avó.' },
      { q: 'Escolha um novo papel social para experimentar e planeje o primeiro passo.' },
    ],
  },
  {
    choice: [
      { q: 'Traçar planos e sonhos possíveis nesta fase:', o: ['Traz esperança e direção para a vida', 'É perda de tempo', 'Só causa frustração', 'Deve ser evitado'], c: 0 },
      { q: 'Continuar trabalhando, estudando e criando:', o: ['Fortalece a autoestima e a saúde mental', 'Cansa demais', 'Não tem valor', 'É obrigatório'], c: 0 },
      { q: 'Propósito e paz interior se cultivam com:', o: ['Valores, gratidão, convívio e serviço aos outros', 'Isolamento total', 'Apenas trabalho', 'Consumo e compras'], c: 0 },
      { q: 'O legado que se deixa é principalmente:', o: ['A marca de amor e exemplo nos corações', 'Apenas bens materiais', 'O cargo ocupado', 'A quantidade de títulos'], c: 0 },
      { q: 'Viver o presente significa:', o: ['Saborear as pequenas coisas com gratidão', 'Viver de memórias', 'Só planejar o futuro', 'Ignorar o passado'], c: 0 },
    ],
    text: [
      { q: 'Escreva um plano realista para realizar um sonho desta fase.' },
      { q: 'Analise o que gostaria de continuar aprendendo ou criando.' },
      { q: 'Monte uma rotina de conexão com seu propósito e paz interior.' },
      { q: 'Escreva o legado que deseja deixar e como registrá-lo.' },
      { q: 'Registre por uma semana três momentos bons de cada dia.' },
    ],
  },
];
