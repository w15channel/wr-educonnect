import ED_NOIVOS_MOD1 from '@/lib/apostila/educacionais/noivos/mod1';
import ED_NOIVOS_MOD2 from '@/lib/apostila/educacionais/noivos/mod2';
import ED_NOIVOS_MOD3 from '@/lib/apostila/educacionais/noivos/mod3';
import ED_NOIVOS_MOD4 from '@/lib/apostila/educacionais/noivos/mod4';
import ED_NOIVOS_MOD5 from '@/lib/apostila/educacionais/noivos/mod5';
import ED_FILHOS_MOD1 from '@/lib/apostila/educacionais/filhos/mod1';
import ED_FILHOS_MOD2 from '@/lib/apostila/educacionais/filhos/mod2';
import ED_FILHOS_MOD3 from '@/lib/apostila/educacionais/filhos/mod3';
import ED_FILHOS_MOD4 from '@/lib/apostila/educacionais/filhos/mod4';
import ED_FILHOS_MOD5 from '@/lib/apostila/educacionais/filhos/mod5';
import ED_CASAIS_MOD1 from '@/lib/apostila/educacionais/casais/mod1';
import ED_CASAIS_MOD2 from '@/lib/apostila/educacionais/casais/mod2';
import ED_CASAIS_MOD3 from '@/lib/apostila/educacionais/casais/mod3';
import ED_CASAIS_MOD4 from '@/lib/apostila/educacionais/casais/mod4';
import ED_CASAIS_MOD5 from '@/lib/apostila/educacionais/casais/mod5';
import ED_SEXUALIDADE_MOD1 from '@/lib/apostila/educacionais/sexualidade/mod1';
import ED_SEXUALIDADE_MOD2 from '@/lib/apostila/educacionais/sexualidade/mod2';
import ED_SEXUALIDADE_MOD3 from '@/lib/apostila/educacionais/sexualidade/mod3';
import ED_SEXUALIDADE_MOD4 from '@/lib/apostila/educacionais/sexualidade/mod4';
import ED_SEXUALIDADE_MOD5 from '@/lib/apostila/educacionais/sexualidade/mod5';
import ED_NOVOS_MOD1 from '@/lib/apostila/educacionais/novos/mod1';
import ED_NOVOS_MOD2 from '@/lib/apostila/educacionais/novos/mod2';
import ED_NOVOS_MOD3 from '@/lib/apostila/educacionais/novos/mod3';
import ED_NOVOS_MOD4 from '@/lib/apostila/educacionais/novos/mod4';
import ED_NOVOS_MOD5 from '@/lib/apostila/educacionais/novos/mod5';

const educationalCurricula = {
  'preparatorio-noivos-namorados': [
    ['O Início de uma História a Dois', [
      ['O significado de construir uma vida a dois', ED_NOIVOS_MOD1[0]], ['Autoconhecimento antes do compromisso', ED_NOIVOS_MOD1[1]], ['Expectativas, sonhos e projetos individuais', ED_NOIVOS_MOD1[2]], ['A influência das experiências anteriores', ED_NOIVOS_MOD1[3]], ['Escolhendo construir um futuro em conjunto', ED_NOIVOS_MOD1[4]],
    ]],
    ['Conhecendo um ao Outro em Profundidade', [
      ['Personalidades, valores e princípios individuais', ED_NOIVOS_MOD2[0]], ['Crenças religiosas, convicções filosóficas e diferenças de pensamento', ED_NOIVOS_MOD2[1]], ['Cultura familiar, costumes, tradições e diferenças culturais', ED_NOIVOS_MOD2[2]], ['Comunicação, transparência e assuntos difíceis', ED_NOIVOS_MOD2[3]], ['Expectativas sobre fidelidade, compromisso e responsabilidades', ED_NOIVOS_MOD2[4]],
    ]],
    ['Sexualidade, Saúde e Transparência no Casamento', [
      ['Sexualidade, desejos, expectativas e compatibilidade conjugal', ED_NOIVOS_MOD3[0]], ['Diferenças de libido, preferências, limites e consentimento', ED_NOIVOS_MOD3[1]], ['Saúde sexual, prevenção, exames e cuidados médicos', ED_NOIVOS_MOD3[2]], ['Doenças crônicas, condições de saúde e ocorrências médicas relevantes para a vida conjugal', ED_NOIVOS_MOD3[3]], ['Transparência, privacidade, confiança e decisões compartilhadas sobre saúde', ED_NOIVOS_MOD3[4]],
    ]],
    ['Finanças, Autonomia e Responsabilidades', [
      ['Educação financeira e organização do orçamento familiar', ED_NOIVOS_MOD4[0]], ['Dívidas, patrimônio, renda e planejamento financeiro antes do casamento', ED_NOIVOS_MOD4[1]], ['Independência financeira, autonomia e responsabilidades individuais', ED_NOIVOS_MOD4[2]], ['Divisão de tarefas domésticas e responsabilidades cotidianas', ED_NOIVOS_MOD4[3]], ['Família de origem, parentes, interferências externas e estabelecimento de limites', ED_NOIVOS_MOD4[4]],
    ]],
    ['Preparando a Construção de uma Vida em Comum', [
      ['O casamento como compromisso e construção cotidiana', ED_NOIVOS_MOD5[0]], ['Filhos, planejamento familiar e projetos de parentalidade', ED_NOIVOS_MOD5[1]], ['Administração de conflitos e tomada de decisões', ED_NOIVOS_MOD5[2]], ['Objetivos de vida, carreira, moradia e desenvolvimento pessoal', ED_NOIVOS_MOD5[3]], ['Construindo um projeto de vida conjugal saudável e duradouro', ED_NOIVOS_MOD5[4]],
    ]],
  ],
  'criacao-educacao-filhos': [
    ['Compreendendo a Infância e o Desenvolvimento', [
      ['As etapas do desenvolvimento infantil', ED_FILHOS_MOD1[0]], ['Necessidades emocionais e afetivas da criança', ED_FILHOS_MOD1[1]], ['Formação da identidade e personalidade', ED_FILHOS_MOD1[2]], ['A importância dos primeiros vínculos', ED_FILHOS_MOD1[3]], ['O papel da família no desenvolvimento humano', ED_FILHOS_MOD1[4]],
    ]],
    ['Educação, Limites e Disciplina', [
      ['Educação familiar e responsabilidade dos pais', ED_FILHOS_MOD2[0]], ['A importância dos limites na infância', ED_FILHOS_MOD2[1]], ['Disciplina positiva e orientação comportamental', ED_FILHOS_MOD2[2]], ['Regras, consequências e coerência educativa', ED_FILHOS_MOD2[3]], ['Como educar sem recorrer à violência', ED_FILHOS_MOD2[4]],
    ]],
    ['Inteligência Emocional e Comportamento', [
      ['Compreendendo as emoções infantis', ED_FILHOS_MOD3[0]], ['Como ensinar a criança a lidar com frustrações', ED_FILHOS_MOD3[1]], ['Birras, conflitos e comportamentos desafiadores', ED_FILHOS_MOD3[2]], ['Autoestima, segurança e autonomia', ED_FILHOS_MOD3[3]], ['Desenvolvendo empatia e responsabilidade', ED_FILHOS_MOD3[4]],
    ]],
    ['Família, Sociedade e Formação de Valores', [
      ['A influência dos pais na formação dos filhos', ED_FILHOS_MOD4[0]], ['Valores, ética e responsabilidade social', ED_FILHOS_MOD4[1]], ['Influência das amizades e dos ambientes sociais', ED_FILHOS_MOD4[2]], ['Tecnologia, internet e educação digital', ED_FILHOS_MOD4[3]], ['Proteção infantil e prevenção de situações de risco', ED_FILHOS_MOD4[4]],
    ]],
    ['Preparando as Próximas Gerações', [
      ['Educação para a autonomia e independência', ED_FILHOS_MOD5[0]], ['Desenvolvimento de habilidades para a vida', ED_FILHOS_MOD5[1]], ['Preparação para adolescência e juventude', ED_FILHOS_MOD5[2]], ['Construindo vínculos familiares duradouros', ED_FILHOS_MOD5[3]], ['O legado familiar e a transformação das próximas gerações', ED_FILHOS_MOD5[4]],
    ]],
  ],
  'relacionamento-casais': [
    ['A Dinâmica do Relacionamento', [
      ['A construção da identidade conjugal', ED_CASAIS_MOD1[0]], ['Diferenças individuais e convivência', ED_CASAIS_MOD1[1]], ['Expectativas e realidade da vida a dois', ED_CASAIS_MOD1[2]], ['Necessidades afetivas e emocionais', ED_CASAIS_MOD1[3]], ['O compromisso como escolha cotidiana', ED_CASAIS_MOD1[4]],
    ]],
    ['Comunicação e Conexão', [
      ['A importância da comunicação no casal', ED_CASAIS_MOD2[0]], ['Escuta ativa e compreensão mútua', ED_CASAIS_MOD2[1]], ['Diálogo em situações de conflito', ED_CASAIS_MOD2[2]], ['Expressão de sentimentos e necessidades', ED_CASAIS_MOD2[3]], ['Reconstruindo a proximidade emocional', ED_CASAIS_MOD2[4]],
    ]],
    ['Conflitos e Desafios Conjugais', [
      ['Principais causas dos conflitos conjugais', ED_CASAIS_MOD3[0]], ['Ciúmes, insegurança e desconfiança', ED_CASAIS_MOD3[1]], ['Mágoas, ressentimentos e perdão', ED_CASAIS_MOD3[2]], ['Infidelidade e reconstrução da confiança', ED_CASAIS_MOD3[3]], ['Como enfrentar crises sem perder a parceria', ED_CASAIS_MOD3[4]],
    ]],
    ['Intimidade e Vida Compartilhada', [
      ['Afetividade e intimidade no relacionamento', ED_CASAIS_MOD4[0]], ['Sexualidade e satisfação conjugal', ED_CASAIS_MOD4[1]], ['Finanças e decisões compartilhadas', ED_CASAIS_MOD4[2]], ['Família, filhos e responsabilidades', ED_CASAIS_MOD4[3]], ['Individualidade e espaço pessoal na relação', ED_CASAIS_MOD4[4]],
    ]],
    ['Construindo um Relacionamento Duradouro', [
      ['Amor, compromisso e maturidade', ED_CASAIS_MOD5[0]], ['Como manter a admiração pelo parceiro', ED_CASAIS_MOD5[1]], ['Renovação da conexão e da cumplicidade', ED_CASAIS_MOD5[2]], ['Projetos, sonhos e objetivos em comum', ED_CASAIS_MOD5[3]], ['Construindo uma história de parceria e continuidade', ED_CASAIS_MOD5[4]],
    ]],
  ],
  'sexualidade-conjugal': [
    ['Sexualidade, Identidade e Intimidade', [
      ['Fundamentos da sexualidade humana e conjugal', ED_SEXUALIDADE_MOD1[0]], ['Corpo, identidade, autoestima e percepção da sexualidade', ED_SEXUALIDADE_MOD1[1]], ['Desejo, atração e conexão afetiva', ED_SEXUALIDADE_MOD1[2]], ['Mitos, tabus e crenças que influenciam a vida sexual', ED_SEXUALIDADE_MOD1[3]], ['Sexualidade nas diferentes fases da vida conjugal', ED_SEXUALIDADE_MOD1[4]],
    ]],
    ['Diferenças, Preferências e Compatibilidade Sexual', [
      ['Diferenças individuais no desejo e na satisfação sexual', ED_SEXUALIDADE_MOD2[0]], ['Preferências, fantasias e curiosidades: diálogo e respeito', ED_SEXUALIDADE_MOD2[1]], ['Diferenças saudáveis, aceitáveis e negociáveis na intimidade', ED_SEXUALIDADE_MOD2[2]], ['Limites pessoais, consentimento e práticas incompatíveis com os valores ou a segurança do casal', ED_SEXUALIDADE_MOD2[3]], ['Como lidar com divergências sem coerção, humilhação ou imposição', ED_SEXUALIDADE_MOD2[4]],
    ]],
    ['Vícios, Compulsões e Comportamentos de Risco', [
      ['Compreendendo comportamentos sexuais compulsivos e suas consequências', ED_SEXUALIDADE_MOD3[0]], ['Pornografia: consumo, impactos e possíveis comportamentos problemáticos', ED_SEXUALIDADE_MOD3[1]], ['Infidelidade virtual, relacionamentos paralelos e quebra de confiança', ED_SEXUALIDADE_MOD3[2]], ['Dependências comportamentais, impulsividade e prejuízos à intimidade', ED_SEXUALIDADE_MOD3[3]], ['Reconhecimento de sinais de alerta e caminhos para buscar ajuda especializada', ED_SEXUALIDADE_MOD3[4]],
    ]],
    ['Dificuldades e Desafios da Vida Sexual', [
      ['Redução do desejo e suas possíveis causas', ED_SEXUALIDADE_MOD4[0]], ['Ansiedade, insegurança e dificuldades de desempenho', ED_SEXUALIDADE_MOD4[1]], ['Diferenças de libido e frustração sexual no casal', ED_SEXUALIDADE_MOD4[2]], ['Dificuldades de comunicação, bloqueios e experiências negativas', ED_SEXUALIDADE_MOD4[3]], ['Quando procurar acompanhamento médico ou psicológico especializado', ED_SEXUALIDADE_MOD4[4]],
    ]],
    ['Construindo uma Intimidade Saudável', [
      ['Confiança, segurança e reciprocidade na vida sexual', ED_SEXUALIDADE_MOD5[0]], ['Comunicação aberta sobre desejos e limites', ED_SEXUALIDADE_MOD5[1]], ['Saúde sexual, prevenção e responsabilidade compartilhada', ED_SEXUALIDADE_MOD5[2]], ['Reconstruindo a intimidade após crises e dificuldades', ED_SEXUALIDADE_MOD5[3]], ['Sexualidade, cumplicidade e qualidade de vida conjugal', ED_SEXUALIDADE_MOD5[4]],
    ]],
  ],
  'novos-relacionamentos': [
    ['Três Caminhos, Um Novo Começo', [
      ['Solteiros: autoconhecimento, expectativas e preparação para novas experiências afetivas', ED_NOVOS_MOD1[0]], ['Divorciados: reconstrução da identidade, experiências anteriores e novos projetos de vida', ED_NOVOS_MOD1[1]], ['Viúvos: luto, saudade, memória afetiva e a possibilidade de amar novamente', ED_NOVOS_MOD1[2]], ['O tempo emocional de cada pessoa: diferenças entre estar sozinho e estar preparado para uma relação', ED_NOVOS_MOD1[3]], ['Recomeçar sem apagar a própria história: passado, presente e novas possibilidades', ED_NOVOS_MOD1[4]],
    ]],
    ['Autoconfiança, Autoestima e Valorização Pessoal', [
      ['Desenvolvendo autoconfiança independentemente da aparência física', ED_NOVOS_MOD2[0]], ['Beleza, subjetividade e atração: compreendendo que nem tudo é beleza', ED_NOVOS_MOD2[1]], ['Reconhecendo qualidades, habilidades e características pessoais', ED_NOVOS_MOD2[2]], ['Superando inseguranças, rejeições e comparações', ED_NOVOS_MOD2[3]], ['Como estabelecer limites e não aceitar relacionamentos por medo da solidão', ED_NOVOS_MOD2[4]],
    ]],
    ['Proteção Emocional e Reconhecimento de Manipulações', [
      ['Vulnerabilidade emocional e pessoas que se aproveitam dela', ED_NOVOS_MOD3[0]], ['Manipulação afetiva, chantagem emocional e falsas promessas', ED_NOVOS_MOD3[1]], ['Golpes românticos, exploração financeira e relacionamentos de interesse', ED_NOVOS_MOD3[2]], ['Identificando sinais de controle, desrespeito, abuso e dependência emocional', ED_NOVOS_MOD3[3]], ['Como estabelecer limites, reconhecer riscos e proteger a própria integridade', ED_NOVOS_MOD3[4]],
    ]],
    ['A Arte de Criar Vínculos e Influenciar Positivamente', [
      ['Comunicação, linguagem corporal e apresentação pessoal', ED_NOVOS_MOD4[0]], ['Técnicas de aproximação, conversação e construção de confiança', ED_NOVOS_MOD4[1]], ['Escuta ativa, empatia e identificação de interesses em comum', ED_NOVOS_MOD4[2]], ['Influência positiva, reciprocidade e desenvolvimento da conexão afetiva', ED_NOVOS_MOD4[3]], ['Como demonstrar interesse sem manipular, pressionar ou perder a autenticidade', ED_NOVOS_MOD4[4]],
    ]],
    ['Escolhas Conscientes e Construção de Novas Histórias', [
      ['Identificando compatibilidade, valores e objetivos de vida', ED_NOVOS_MOD5[0]], ['Diferença entre atração, interesse, paixão e compromisso', ED_NOVOS_MOD5[1]], ['Como reconhecer relações saudáveis e evitar padrões prejudiciais', ED_NOVOS_MOD5[2]], ['Namoro, convivência, filhos, ex-parceiros e novas configurações familiares', ED_NOVOS_MOD5[3]], ['Construindo um relacionamento com respeito, autonomia e reciprocidade', ED_NOVOS_MOD5[4]],
    ]],
  ],
};

const workbookContents = {
  'preparatorio-noivos-namorados': [ED_NOIVOS_MOD1, ED_NOIVOS_MOD2, ED_NOIVOS_MOD3, ED_NOIVOS_MOD4, ED_NOIVOS_MOD5],
  'criacao-educacao-filhos': [ED_FILHOS_MOD1, ED_FILHOS_MOD2, ED_FILHOS_MOD3, ED_FILHOS_MOD4, ED_FILHOS_MOD5],
  'relacionamento-casais': [ED_CASAIS_MOD1, ED_CASAIS_MOD2, ED_CASAIS_MOD3, ED_CASAIS_MOD4, ED_CASAIS_MOD5],
  'sexualidade-conjugal': [ED_SEXUALIDADE_MOD1, ED_SEXUALIDADE_MOD2, ED_SEXUALIDADE_MOD3, ED_SEXUALIDADE_MOD4, ED_SEXUALIDADE_MOD5],
  'novos-relacionamentos': [ED_NOVOS_MOD1, ED_NOVOS_MOD2, ED_NOVOS_MOD3, ED_NOVOS_MOD4, ED_NOVOS_MOD5],
};

export { workbookContents };
export default educationalCurricula;