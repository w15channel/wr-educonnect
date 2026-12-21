// Currículos dos cursos voltados ao comportamento (9 profissionalizantes e
// 10 educacionais). Os títulos e aulas são a fonte de verdade do curso; os
// textos completos vivem em src/lib/apostila/... e são preenchidos módulo a
// módulo. Enquanto um módulo não é publicado, o conteúdo provisório
// (lessonStarterContent) segue em uso.
import TRG_MOD1 from '@/lib/apostila/trg/mod1';
import TRG_MOD2 from '@/lib/apostila/trg/mod2';
import TRG_MOD3 from '@/lib/apostila/trg/mod3';
import TRG_MOD4 from '@/lib/apostila/trg/mod4';
import TRG_MOD5 from '@/lib/apostila/trg/mod5';
import TRG_MOD6 from '@/lib/apostila/trg/mod6';
import TRG_MOD7 from '@/lib/apostila/trg/mod7';
import TRG_MOD8 from '@/lib/apostila/trg/mod8';
import TRG_MOD9 from '@/lib/apostila/trg/mod9';
import TRG_MOD10 from '@/lib/apostila/trg/mod10';
import LOGO_MOD1 from '@/lib/apostila/logoterapia/mod1';
import LOGO_MOD2 from '@/lib/apostila/logoterapia/mod2';
import LOGO_MOD3 from '@/lib/apostila/logoterapia/mod3';
import LOGO_MOD4 from '@/lib/apostila/logoterapia/mod4';
import LOGO_MOD5 from '@/lib/apostila/logoterapia/mod5';
import LOGO_MOD6 from '@/lib/apostila/logoterapia/mod6';
import LOGO_MOD7 from '@/lib/apostila/logoterapia/mod7';
import LOGO_MOD8 from '@/lib/apostila/logoterapia/mod8';
import LOGO_MOD9 from '@/lib/apostila/logoterapia/mod9';
import LOGO_MOD10 from '@/lib/apostila/logoterapia/mod10';
import HIP_MOD1 from '@/lib/apostila/hipnoterapia/mod1';
import HIP_MOD2 from '@/lib/apostila/hipnoterapia/mod2';
import HIP_MOD3 from '@/lib/apostila/hipnoterapia/mod3';
import HIP_MOD4 from '@/lib/apostila/hipnoterapia/mod4';
import HIP_MOD5 from '@/lib/apostila/hipnoterapia/mod5';
import HIP_MOD6 from '@/lib/apostila/hipnoterapia/mod6';
import HIP_MOD7 from '@/lib/apostila/hipnoterapia/mod7';
import HIP_MOD8 from '@/lib/apostila/hipnoterapia/mod8';
import HIP_MOD9 from '@/lib/apostila/hipnoterapia/mod9';
import HIP_MOD10 from '@/lib/apostila/hipnoterapia/mod10';
import CONT_MOD1 from '@/lib/apostila/contacao/mod1';
import CONT_MOD2 from '@/lib/apostila/contacao/mod2';
import CONT_MOD3 from '@/lib/apostila/contacao/mod3';
import CONT_MOD4 from '@/lib/apostila/contacao/mod4';
import CONT_MOD5 from '@/lib/apostila/contacao/mod5';
import CONT_MOD6 from '@/lib/apostila/contacao/mod6';
import CONT_MOD7 from '@/lib/apostila/contacao/mod7';
import CONT_MOD8 from '@/lib/apostila/contacao/mod8';
import CONT_MOD9 from '@/lib/apostila/contacao/mod9';
import CONT_MOD10 from '@/lib/apostila/contacao/mod10';
import DBT_MOD1 from '@/lib/apostila/dbt/mod1';
import DBT_MOD2 from '@/lib/apostila/dbt/mod2';
import DBT_MOD3 from '@/lib/apostila/dbt/mod3';
import DBT_MOD4 from '@/lib/apostila/dbt/mod4';
import DBT_MOD5 from '@/lib/apostila/dbt/mod5';
import DBT_MOD6 from '@/lib/apostila/dbt/mod6';
import DBT_MOD7 from '@/lib/apostila/dbt/mod7';
import DBT_MOD8 from '@/lib/apostila/dbt/mod8';
import DBT_MOD9 from '@/lib/apostila/dbt/mod9';
import DBT_MOD10 from '@/lib/apostila/dbt/mod10';
import ACT_MOD1 from '@/lib/apostila/act/mod1';
import ACT_MOD2 from '@/lib/apostila/act/mod2';
import ACT_MOD3 from '@/lib/apostila/act/mod3';
import ACT_MOD4 from '@/lib/apostila/act/mod4';
import ACT_MOD5 from '@/lib/apostila/act/mod5';
import ACT_MOD6 from '@/lib/apostila/act/mod6';
import ACT_MOD7 from '@/lib/apostila/act/mod7';
import ACT_MOD8 from '@/lib/apostila/act/mod8';
import ACT_MOD9 from '@/lib/apostila/act/mod9';
import ACT_MOD10 from '@/lib/apostila/act/mod10';
import ABA_MOD1 from '@/lib/apostila/aba/mod1';
import ABA_MOD2 from '@/lib/apostila/aba/mod2';
import ABA_MOD3 from '@/lib/apostila/aba/mod3';
import ABA_MOD4 from '@/lib/apostila/aba/mod4';
import ABA_MOD5 from '@/lib/apostila/aba/mod5';
import ABA_MOD6 from '@/lib/apostila/aba/mod6';
import ABA_MOD7 from '@/lib/apostila/aba/mod7';
import ABA_MOD8 from '@/lib/apostila/aba/mod8';
import ABA_MOD9 from '@/lib/apostila/aba/mod9';
import ABA_MOD10 from '@/lib/apostila/aba/mod10';
import MIND_MOD1 from '@/lib/apostila/mindfulness/mod1';
import MIND_MOD2 from '@/lib/apostila/mindfulness/mod2';
import MIND_MOD3 from '@/lib/apostila/mindfulness/mod3';
import MIND_MOD4 from '@/lib/apostila/mindfulness/mod4';
import MIND_MOD5 from '@/lib/apostila/mindfulness/mod5';
import MIND_MOD6 from '@/lib/apostila/mindfulness/mod6';
import MIND_MOD7 from '@/lib/apostila/mindfulness/mod7';
import MIND_MOD8 from '@/lib/apostila/mindfulness/mod8';
import MIND_MOD9 from '@/lib/apostila/mindfulness/mod9';
import MIND_MOD10 from '@/lib/apostila/mindfulness/mod10';
import NEURO_MOD1 from '@/lib/apostila/neurociencia/mod1';
import NEURO_MOD2 from '@/lib/apostila/neurociencia/mod2';
import NEURO_MOD3 from '@/lib/apostila/neurociencia/mod3';
import NEURO_MOD4 from '@/lib/apostila/neurociencia/mod4';
import NEURO_MOD5 from '@/lib/apostila/neurociencia/mod5';
import NEURO_MOD6 from '@/lib/apostila/neurociencia/mod6';
import NEURO_MOD7 from '@/lib/apostila/neurociencia/mod7';
import NEURO_MOD8 from '@/lib/apostila/neurociencia/mod8';
import NEURO_MOD9 from '@/lib/apostila/neurociencia/mod9';
import NEURO_MOD10 from '@/lib/apostila/neurociencia/mod10';

const PROF_SHAPE = {
  'terapia-trg': [
    ['Fundamentos do trauma e da memória', [
      'O que é trauma na neurociência contemporânea',
      'Memória traumática: codificação, armazenamento e reativação',
      'Sistema nervoso, alerta e resposta de sobrevivência',
      'Estresse, estresse traumático e transtornos relacionados',
      'Ética e limites do atendimento a pessoas traumatizadas',
    ]],
    ['Princípios do Reprocessamento Generativo', [
      'O modelo TRG: premissas, processo e evidências',
      'A relação terapêutica como plataforma de segurança',
      'Regulação emocional durante o reprocessamento',
      'Acessar memórias sem retraumatização',
      'Integração e significado após o reprocessamento',
    ]],
    ['Avaliação, escuta e preparação', [
      'Anamnese e história de vida',
      'Mapeamento de memórias-chave',
      'Recursos internos e estabilização',
      'Critérios de indicação e encaminhamento',
      'Plano terapêutico individualizado',
    ]],
    ['Técnicas de reprocessamento', [
      'Focalização e atenção dirigida',
      'Trabalho com imagens, sensações e narrativas',
      'Reprocessamento generativo de memórias',
      'Manejo de bloqueios e oscilações durante as sessões',
      'Encerramento de sessões e continuidade do cuidado',
    ]],
    ['Traumas complexos e desenvolvimento', [
      'Trauma na infância, apego e desenvolvimento',
      'Traumas repetidos e acumulados',
      'Culpa, vergonha e autorresponsabilização',
      'Trauma e identidade',
      'Reconstrução de vínculos após experiências traumáticas',
    ]],
    ['Corpo, emoção e memória', [
      'O corpo como arquivo do trauma',
      'Regulação fisiológica e janela de tolerância',
      'Emoções como informação',
      'Sono, alimentação e rotinas de recuperação',
      'Integração corpo-mente no reprocessamento',
    ]],
    ['Relação terapêutica e comunicação', [
      'Presença, empatia e acolhimento',
      'Linguagem segura e psicoeducação',
      'Aliança terapêutica e rupturas',
      'Limites, contratualização e confidencialidade',
      'Cuidado com o profissional: autocuidado e supervisão',
    ]],
    ['Contextos de aplicação', [
      'Trauma em situações de perda e luto',
      'Violência interpessoal e doméstica',
      'Trauma em acidentes e emergências',
      'Trauma coletivo e crises comunitárias',
      'Trabalho interdisciplinar e rede de proteção',
    ]],
    ['Pesquisa, evidências e supervisão', [
      'O que dizem as evidências científicas em trauma',
      'Medição de resultados e evolução',
      'Supervisão e desenvolvimento profissional',
      'Estudo de caso e raciocínio clínico',
      'Atualização e responsabilidade científica',
    ]],
    ['Prática responsável e integração', [
      'Estudos de caso supervisionados',
      'Planejamento da prática profissional',
      'Ética, documentação e registros',
      'Rede de cuidado e continuidade',
      'Integração da formação e próximos passos',
    ]],
  ],
  logoterapia: [
    ['Fundamentos da logoterapia', [
      'Viktor Frankl: vida, obra e contexto histórico',
      'A vontade de sentido como motivação humana',
      'Pressupostos da análise existencial',
      'Logoterapia e outras abordagens: diferenças e diálogos',
      'Ética e limites da atuação logoterápica',
    ]],
    ['Dimensões da existência humana', [
      'As dimensões biopsicossocial e noética do ser humano',
      'Liberdade e responsabilidade',
      'Valor, significado e escolha',
      'Solidão existencial e pertencimento',
      'Finitude, morte e sentido',
    ]],
    ['Sentido e sofrimento', [
      'Sentido da vida: conceito, pesquisa e desdobramentos',
      'Sofrimento inevitável e atitude diante da dor',
      'Culpa existencial e superação',
      'Vazio existencial, tédio e desespero',
      'Crescimento pós-traumático',
    ]],
    ['Técnicas de intervenção', [
      'Escuta existencial e a relação logoterápica',
      'Intencionalidade e derreflexão',
      'Atitude paradoxal',
      'Diálogo socrático e elucidação de valores',
      'Exercícios de descoberta de sentido',
    ]],
    ['Valores e engajamento', [
      'Valores criativos: criar e realizar',
      'Valores de experiência: receber e amar',
      'Valores de atitude: a postura diante do incontornável',
      'Metas, projetos e engajamento',
      'Trabalho, vocação e realização',
    ]],
    ['Relações e comunicação', [
      'Amor, encontro e diálogo existencial',
      'Família, vínculos e convivência',
      'Escuta do sentido na prática profissional',
      'Conflitos, limites e respeito à liberdade',
      'Comunicação que reconhece o outro',
    ]],
    ['Autoconhecimento existencial', [
      'Autoconsciência e autodistanciamento',
      'Consciência de valores e crenças',
      'Medos, ansiedade e liberdade',
      'Sentidos do cotidiano: trabalho, espera e encontro',
      'Autorresponsabilidade e autorrealização',
    ]],
    ['Logoterapia aplicada', [
      'Logoterapia no contexto clínico',
      'Logoterapia em educação',
      'Logoterapia em organizações e liderança',
      'Logoterapia em cuidados paliativos e luto',
      'Logoterapia e saúde mental preventiva',
    ]],
    ['Pesquisa e fundamentação científica', [
      'Pesquisa em sentido de vida e bem-estar',
      'Instrumentos de avaliação',
      'Evidências em logoterapia',
      'Estudo de caso e raciocínio prático',
      'Leitura crítica da literatura',
    ]],
    ['Prática e integração', [
      'Estudos de caso supervisionados',
      'Planejamento de intervenções',
      'Ética, limites e encaminhamentos',
      'Supervisão e desenvolvimento continuado',
      'Integração existencial profissional',
    ]],
  ],
  'hipnoterapia-mentalista': [
    ['Fundamentos científicos da hipnose', [
      'Hipnose: história, mitos e evidências',
      'Atenção, concentração e modulação da percepção',
      'Sugestão: mecanismos e efeitos',
      'Expectativa, placebo e resposta terapêutica',
      'Neurociência da hipnose: o que a pesquisa mostra',
    ]],
    ['Estados de consciência e atenção', [
      'Absorção, atenção plena e estados alterados',
      'Relaxamento e regulação fisiológica',
      'Imaginação guiada e visualização',
      'Linguagem e comunicação influente',
      'Foco, distração e controle atencional',
    ]],
    ['Indução e condução de sessões', [
      'Preparação, enquadre e consentimento',
      'Técnicas de indução',
      'Aprofundamento e manutenção do estado',
      'Sugestões terapêuticas e linguagem',
      'Desligamento e integração da experiência',
    ]],
    ['Aplicações em saúde e educação', [
      'Manejo de dor e desconforto',
      'Ansiedade, estresse e relaxamento',
      'Hábitos, desempenho e aprendizagem',
      'Preparação para procedimentos e situações de pressão',
      'Limites de aplicação e encaminhamentos',
    ]],
    ['Mentalismo, performance e comunicação', [
      'Mentalismo: arte, ciência e ética',
      'Percepção, atenção e leitura de contexto',
      'Comunicação persuasiva responsável',
      'Show, palco e limites do entretenimento',
      'Transparência, consentimento e integridade',
    ]],
    ['Ética, riscos e responsabilidade', [
      'Consentimento informado e autonomia',
      'Falsas memórias e riscos da sugestão',
      'Populações vulneráveis e cuidados especiais',
      'Publicidade ética e comunicação honesta',
      'Quando não usar: contraindicações e limites legais',
    ]],
    ['Hipnose e comportamento', [
      'Condicionamento, aprendizagem e sugestão',
      'Mudança de hábitos e hipnose',
      'Autoeficácia e expectativa de melhora',
      'Regulação emocional e autocontrole',
      'Avaliação de resultados',
    ]],
    ['Estudo de casos e prática', [
      'Estudo de caso: estresse e insônia',
      'Estudo de caso: hábitos e desempenho',
      'Estudo de caso: dor e manejo de sintomas',
      'Comunicar limites e expectativas aos clientes',
      'Planejamento de sessões',
    ]],
    ['Pesquisa e atualização', [
      'Estado da arte da pesquisa em hipnose',
      'Leitura crítica de estudos',
      'Atualização profissional continuada',
      'Integração com outras abordagens',
      'Boas práticas baseadas em evidências',
    ]],
    ['Prática responsável', [
      'Supervisão e feedback',
      'Documentação e registros',
      'Derivação e trabalho em rede',
      'Estudo de caso integrador',
      'Compromisso ético e próximos passos',
    ]],
  ],
  'contacao-terapeutica': [
    ['Fundamentos da narrativa e do cuidado', [
      'Narrativas e a construção do sentido humano',
      'Histórias, identidade e desenvolvimento',
      'Biblioterapia: conceito, história e evidências',
      'Contação de histórias em contextos de cuidado',
      'Ética e limites da prática narrativa',
    ]],
    ['Desenvolvimento humano por fases', [
      'Infância: imaginação, linguagem e vínculo',
      'Adolescência: identidade e narrativas de si',
      'Adultez: trabalho, família e propósito',
      'Envelhecimento: memória, legado e ressignificação',
      'Adaptação da narrativa a cada fase',
    ]],
    ['Técnicas de contação e mediação', [
      'Seleção de histórias e construção de repertório',
      'Voz, ritmo e presença na narração',
      'Mediação de leitura e conversa',
      'Círculos de narrativa e oficinas em grupo',
      'Adaptação e criação de histórias',
    ]],
    ['Biblioterapia aplicada', [
      'Ficção, autoajuda e desenvolvimento humano',
      'Leitura terapêutica em contextos clínicos',
      'Leitura em escolas e bibliotecas',
      'Leitura em contextos de cuidado com idosos',
      'Avaliação de resultados da biblioterapia',
    ]],
    ['Narrativas e saúde emocional', [
      'Escrita expressiva e regulação emocional',
      'Narrativas de trauma e ressignificação',
      'Luto, perda e histórias de continuidade',
      'Autoestima e narrativas pessoais',
      'Resiliência e histórias de superação',
    ]],
    ['Grupos e comunidades', [
      'Contação em contextos comunitários',
      'Grupos e narrativas compartilhadas',
      'Inclusão e diversidade nas histórias',
      'Mediação intergeracional',
      'Avaliação de oficinas e encontros',
    ]],
    ['Linguagem, símbolo e significado', [
      'Metáfora e compreensão',
      'Símbolos universais e individuais',
      'Estruturas narrativas: mitos, contos e tramas',
      'Linguagem e desenvolvimento cognitivo',
      'Interpretação responsável',
    ]],
    ['Prática profissional', [
      'Planejamento de oficinas e sessões',
      'Organização de acervos e materiais',
      'Comunicação e presença profissional',
      'Adaptação a necessidades especiais',
      'Registro e documentação',
    ]],
    ['Pesquisa e evidências', [
      'Pesquisa em biblioterapia e narrativas',
      'Instrumentos de avaliação',
      'Leitura crítica de estudos',
      'Boas práticas baseadas em evidências',
      'Atualização continuada',
    ]],
    ['Integração e responsabilidade', [
      'Estudos de caso supervisionados',
      'Ética, limites e encaminhamentos',
      'Trabalho em rede interdisciplinar',
      'Projeto final de aplicação',
      'Compromisso com a formação continuada',
    ]],
  ],
  'terapia-dialitica': [
    ['Fundamentos da DBT', [
      'Linha histórica e evidências da Terapia Comportamental Dialética',
      'O modelo biossocial: vulnerabilidade emocional e ambiente invalidante',
      'Desregulação emocional: conceitos centrais',
      'Hierarquia de alvos terapêuticos',
      'Estrutura do tratamento e compromisso',
    ]],
    ['Atenção plena', [
      'Conceitos-chave de mindfulness na DBT',
      'Habilidades de observar, descrever e participar',
      'Habilidades de não julgar, focar em um objetivo e ser efetivo',
      'Atenção plena no cotidiano',
      'Prática, obstáculos e superação',
    ]],
    ['Regulação emocional', [
      'O modelo da emoção',
      'Identificar e nomear emoções',
      'Mudar respostas emocionais',
      'Reduzir vulnerabilidade: sono, alimentação, substâncias e saúde',
      'Emoções positivas e gestão de crises',
    ]],
    ['Tolerância ao desconforto', [
      'Aceitação da realidade',
      'Técnicas de sobrevivência a crises',
      'Aceitação radical versus resignação',
      'Tolerância à dor emocional',
      'Prática e generalização de habilidades',
    ]],
    ['Efetividade interpessoal', [
      'Objetivos interpessoais: o que priorizar',
      'Pedir e dizer não com efetividade',
      'Manter o relacionamento e o autorespeito',
      'Habilidades de preservar a relação',
      'Equilíbrio entre necessidades próprias e alheias',
    ]],
    ['Avaliação e análise comportamental', [
      'Análise comportamental em DBT',
      'Diário de habilidades',
      'Análise de cadeias de eventos',
      'Solução de problemas comportamentais',
      'Avaliação de progresso',
    ]],
    ['Habilidades aplicadas a contextos', [
      'DBT e adolescência',
      'DBT e famílias',
      'DBT em contextos clínicos',
      'DBT em escolas e organizações',
      'Adaptações culturais',
    ]],
    ['Crise, risco e cuidado', [
      'Avaliação de risco',
      'Manejo de crises',
      'Plano de segurança',
      'Trabalho em equipe e supervisão',
      'Limites e encaminhamentos',
    ]],
    ['Pesquisa e prática baseada em evidências', [
      'Evidências da DBT',
      'Instrumentos de avaliação',
      'Leitura crítica de estudos',
      'Atualização continuada',
      'Boas práticas',
    ]],
    ['Integração profissional', [
      'Estudos de caso',
      'Planejamento de grupos de habilidades',
      'Ética e responsabilidade',
      'Supervisão e desenvolvimento',
      'Integração dos aprendizados',
    ]],
  ],
  'terapia-aceitacao-compromisso': [
    ['Fundamentos da ACT', [
      'Ciência contextual do comportamento',
      'O modelo de flexibilidade psicológica',
      'Evitação experiencial: o sofrimento que aumenta',
      'Os seis processos centrais da ACT',
      'Ética e alcance da prática',
    ]],
    ['Aceitação', [
      'Aceitação versus resignação',
      'Abrangência emocional',
      'Abertura a sensações e pensamentos',
      'Práticas de aceitação',
      'Aceitação em contextos clínicos',
    ]],
    ['Desfusão cognitiva', [
      'Linguagem, literalidade e sofrimento',
      'Técnicas de desfusão',
      'A relação com os pensamentos',
      'Aplicações práticas',
      'Desfusão e comunicação',
    ]],
    ['Contato com o momento presente', [
      'Contato com o agora',
      'Flexibilidade atencional',
      'Práticas de presença',
      'Presente e desempenho',
      'Presença nas relações',
    ]],
    ['Self como contexto', [
      'Perspectiva de si',
      'Autoconceito e flexibilidade',
      'Práticas de perspectiva',
      'Self e identidade profissional',
      'Self em relação',
    ]],
    ['Valores e ação comprometida', [
      'Clarificação de valores',
      'Valores e metas: diferenças práticas',
      'Planejamento de ações',
      'Barreiras à ação comprometida',
      'Persistência e reengajamento',
    ]],
    ['ACT aplicada', [
      'ACT em ansiedade e estresse',
      'ACT em dor crônica e condições de saúde',
      'ACT em saúde e hábitos',
      'ACT em trabalho e organizações',
      'ACT em educação',
    ]],
    ['Processos e avaliação', [
      'Medição de flexibilidade psicológica',
      'Análise funcional na ACT',
      'Planejamento de intervenções',
      'Avaliação de resultados',
      'Ajuste de estratégias',
    ]],
    ['Pesquisa e evidências', [
      'Estado da arte da pesquisa em ACT',
      'Leitura crítica de estudos',
      'ACT e as terapias cognitivo-comportamentais',
      'Atualização continuada',
      'Boas práticas',
    ]],
    ['Prática integrada', [
      'Estudos de caso',
      'Supervisão',
      'Ética e limites',
      'Comunicação com clientes',
      'Integração e próximos passos',
    ]],
  ],
  'analise-comportamento-aplicada': [
    ['Fundamentos da análise do comportamento', [
      'Princípios do comportamento humano',
      'Comportamento respondente e operante',
      'Reforçamento e punição: mecanismos e cuidados',
      'Generalização e manutenção de mudanças',
      'Ética da análise do comportamento',
    ]],
    ['Análise funcional', [
      'Variáveis ambientais e comportamento',
      'Métodos de registro e observação',
      'Análise funcional e desenho experimental',
      'Hipóteses funcionais',
      'Planejamento de intervenções',
    ]],
    ['Avaliação e seleção de alvos', [
      'Definição operacional de comportamentos',
      'Medição, fidedignidade e consistência',
      'Seleção de alvos prioritários',
      'Linha de base e monitoramento de progresso',
      'Avaliação continuada',
    ]],
    ['Estratégias de intervenção', [
      'Procedimentos de reforçamento',
      'Modelagem e encadeamento',
      'Controle de estímulos e transferência de controle',
      'Treino de habilidades',
      'Manejo de comportamentos desafiantes',
    ]],
    ['ABA em contextos', [
      'Análise do comportamento em educação',
      'Análise do comportamento em saúde',
      'Análise do comportamento em organizações',
      'Análise do comportamento em esportes e desempenho',
      'Análise do comportamento em contextos comunitários',
    ]],
    ['Mudança de hábitos e autogestão', [
      'Autorregulação e automonitoramento',
      'Controle de estímulos no cotidiano',
      'Contratos comportamentais',
      'Prevenção de recaídas',
      'Generalização para a vida diária',
    ]],
    ['Família e comunidade', [
      'Orientação de pais e cuidadores',
      'Treino de habilidades sociais',
      'Intervenções baseadas em evidências',
      'Trabalho em rede',
      'Cultura e adaptação de procedimentos',
    ]],
    ['Pesquisa e método científico', [
      'O método científico aplicado ao comportamento',
      'Desenho experimental',
      'Análise de dados',
      'Leitura crítica de estudos',
      'Divulgação científica responsável',
    ]],
    ['Supervisão e formação', [
      'Supervisão em análise do comportamento',
      'Desenvolvimento de competências',
      'Feedback e avaliação de desempenho',
      'Atualização continuada',
      'Comunidades de prática',
    ]],
    ['Ética e integração', [
      'Códigos de ética profissional',
      'Direitos e dignidade das pessoas',
      'Estudos de caso',
      'Planejamento de prática profissional',
      'Integração e próximos passos',
    ]],
  ],
  'mindfulness-regulacao-emocional': [
    ['Fundamentos da atenção plena', [
      'Mindfulness: tradição, ciência e prática',
      'Atenção, consciência e presença',
      'Piloto automático e distração',
      'O que dizem as evidências',
      'Postura, respiração e prática inicial',
    ]],
    ['Estresse e regulação', [
      'A fisiologia do estresse',
      'Janela de tolerância',
      'Processos de regulação emocional',
      'Estresse e saúde',
      'Práticas de regulação no cotidiano',
    ]],
    ['Programas estruturados', [
      'MBSR: estrutura e evidências',
      'MBCT: prevenção de recaídas',
      'Adaptações de programas',
      'Práticas guiadas',
      'Avaliação de progresso',
    ]],
    ['Emoções difíceis', [
      'Abrangência emocional',
      'Autocompaixão',
      'Ruminação e preocupação',
      'Medo e ansiedade',
      'Práticas para emoções difíceis',
    ]],
    ['Corpo e movimento', [
      'Escaneamento corporal',
      'Movimento consciente',
      'Sono e descanso',
      'Alimentação consciente',
      'Integração corpo-mente',
    ]],
    ['Relações e comunicação', [
      'Escuta atenta',
      'Comunicação não reativa',
      'Conflitos e presença',
      'Compaixão e vínculos',
      'Práticas relacionais',
    ]],
    ['Atenção plena aplicada', [
      'Trabalho e produtividade',
      'Educação e aprendizagem',
      'Saúde e cuidado',
      'Esportes e desempenho',
      'Adaptação a diferentes contextos',
    ]],
    ['Facilitação e prática', [
      'Condução de práticas guiadas',
      'Linguagem e presença do facilitador',
      'Grupos e rituais de prática',
      'Segurança e limites',
      'Encaminhamentos',
    ]],
    ['Pesquisa e boas práticas', [
      'Estado da arte da pesquisa',
      'Instrumentos de avaliação',
      'Leitura crítica de estudos',
      'Atualização continuada',
      'Boas práticas',
    ]],
    ['Integração', [
      'Plano pessoal de prática',
      'Estudos de caso',
      'Supervisão',
      'Ética e responsabilidade',
      'Próximos passos',
    ]],
  ],
  'neurociencia-comportamental': [
    ['Fundamentos de neurociência', [
      'Sistema nervoso: organização e função',
      'Neurônios, sinapses e plasticidade',
      'Córtex, subcórtex e comportamento',
      'Métodos de investigação em neurociência',
      'Ética em neurociência',
    ]],
    ['Aprendizagem e memória', [
      'Bases neurais da aprendizagem',
      'Memória: tipos e processos',
      'Condicionamento e circuitos cerebrais',
      'Esquecimento e retenção',
      'Aplicações educacionais',
    ]],
    ['Emoção e motivação', [
      'O circuito das emoções',
      'Medo, ansiedade e detecção de ameaça',
      'Recompensa e motivação',
      'Regulação emocional',
      'Emoção e decisão',
    ]],
    ['Tomada de decisão', [
      'Decisão e raciocínio',
      'Viéses cognitivos',
      'Risco e incerteza',
      'Neuroeconomia',
      'Decisão em contextos profissionais',
    ]],
    ['Cérebro social', [
      'Empatia e cognição social',
      'Apego e vínculos',
      'Comunicação e linguagem',
      'O cérebro em grupo',
      'Implicações práticas',
    ]],
    ['Desenvolvimento e plasticidade', [
      'Desenvolvimento cerebral',
      'Adolescência e maturação',
      'Envelhecimento e plasticidade',
      'Experiência e remodelação neural',
      'Estimulação saudável',
    ]],
    ['Saúde mental e cérebro', [
      'Bases neurais dos transtornos mentais',
      'Estresse e cérebro',
      'Sono e função cerebral',
      'Exercício e saúde cerebral',
      'Intervenções e neuroplasticidade',
    ]],
    ['Aplicações profissionais', [
      'Neurociência em educação',
      'Neurociência em saúde',
      'Neurociência em organizações',
      'Neurociência em esportes',
      'Comunicação pública de ciência',
    ]],
    ['Leitura crítica e pesquisa', [
      'Como ler artigos de neurociência',
      'Neuro-mitos e pseudociência',
      'Estatística básica para leitura crítica',
      'Atualização continuada',
      'Divulgação científica',
    ]],
    ['Integração', [
      'Estudos de caso',
      'Ética e responsabilidade',
      'Neurociência e prática baseada em evidências',
      'Projeto aplicado',
      'Próximos passos',
    ]],
  ],
};

const EDU_SHAPE = {
  'falar-em-publico': [
    ['Voz e presença', [
      'Por que falar em público assusta (e como lidar com isso)',
      'Respiração, postura e voz',
      'Ansiedade de palco: quando o corpo entra em alerta',
      'Preparar-se antes de falar',
      'Sua voz: identidade e estilo próprio',
    ]],
    ['Organizar ideias', [
      'Do branco ao roteiro: como começar',
      'Estrutura clara: início, meio e fim',
      'Argumentos que convencem',
      'Histórias que prendem',
      'Simplificar sem empobrecer',
    ]],
    ['Falar para pessoas', [
      'Conhecer quem ouve',
      'Linguagem que aproxima',
      'Perguntas e interação',
      'Lidar com silêncios, erros e imprevistos',
      'Falar online: câmera, microfone e presença',
    ]],
    ['Apresentações e reuniões', [
      'Slides que ajudam (e que atrapalham)',
      'Reuniões: participar e conduzir',
      'Apresentar dados sem entediar',
      'Entrevistas e processos seletivos',
      'Discursos de ocasião',
    ]],
    ['Prática e evolução', [
      'Treinar como treina um atleta',
      'Feedback que ajuda a melhorar',
      'Oportunidades reais de falar',
      'Medo, vergonha e autocompaixão',
      'Seu plano pessoal de oratória',
    ]],
  ],
  'financas-familia': [
    ['Dinheiro e família', [
      'Dinheiro, emoções e conversas difíceis',
      'O orçamento da família: por onde começar',
      'Renda, gastos e clareza financeira',
      'Metas financeiras construídas em conjunto',
      'Cada família tem um jeito: adaptar os princípios',
    ]],
    ['Organizar as contas', [
      'Anotar para entender',
      'Contas fixas, variáveis e surpresas',
      'Ferramentas simples: papel, planilha e aplicativos',
      'Reuniões financeiras em família',
      'Rotina de acompanhamento',
    ]],
    ['Dívidas com plano', [
      'Entender a dívida sem julgamento',
      'Priorizar e negociar',
      'Juros: o que é preciso saber',
      'Plano de quitação realista',
      'Recomeçar sem vergonha',
    ]],
    ['Consumo consciente', [
      'Compras por impulso e gatilhos',
      'Publicidade e pressão social',
      'Crianças e consumo',
      'Qualidade, preço e valor',
      'Hábitos que economizam sem sofrer',
    ]],
    ['Futuro e segurança', [
      'Reserva de emergência',
      'Crédito, empréstimo e cuidado',
      'Educação financeira dos filhos',
      'Planejamento de longo prazo',
      'Prosperidade com tranquilidade',
    ]],
  ],
  'autoestima-autoimagem': [
    ['Entendendo a autoestima', [
      'O que é (e o que não é) autoestima',
      'Autoimagem: a foto que tiramos de nós',
      'De onde vêm as crenças sobre si',
      'Autoestima não é perfeição',
      'O primeiro passo: se conhecer com gentileza',
    ]],
    ['Corpo e imagem', [
      'Espelho, mídia e comparação',
      'Cuidar do corpo sem punição',
      'Imagem corporal ao longo da vida',
      'Linguagem que machuca (e que cura)',
      'Aceitar e transformar',
    ]],
    ['Pensamentos e sentimentos', [
      'Autocrítica: a voz interna',
      'Pensamentos automáticos',
      'Emoções e autovalor',
      'Escrever-se com justiça',
      'Práticas de autocompaixão',
    ]],
    ['Relações e limites', [
      'Dizer não sem culpa',
      'Relações que somam',
      'Dependência emocional e autonomia',
      'Reconhecer abusos sutis',
      'Construir redes de apoio',
    ]],
    ['Autoestima no dia a dia', [
      'Hábitos que fortalecem',
      'Pequenas conquistas contam',
      'Erros, aprendizado e recomeço',
      'Propósito e realização',
      'Seu plano de autocuidado',
    ]],
  ],
  'gestao-emocional-estresse': [
    ['O mundo das emoções', [
      'Para que servem as emoções',
      'Nomear o que se sente',
      'Emoções boas e ruins? vamos repensar',
      'O corpo sinaliza',
      'Emoções no dia a dia',
    ]],
    ['Estresse de perto', [
      'O que é estresse (e para que existe)',
      'Sinais de alerta do corpo',
      'Estresse crônico e saúde',
      'Seus gatilhos pessoais',
      'Medir para manejar',
    ]],
    ['Estratégias de regulação', [
      'Respirar e acalmar',
      'Pausas que restauram',
      'Reorganizar pensamentos',
      'Movimento e sono',
      'Apoio social',
    ]],
    ['Resiliência cotidiana', [
      'Adversidade e crescimento',
      'Flexibilidade psicológica',
      'Humor, gratidão e perspectiva',
      'Recomeços são possíveis',
      'Construir resiliência em família',
    ]],
    ['Vida com mais equilíbrio', [
      'Limites e sobrecarga',
      'Trabalho, descanso e prazer',
      'Tela, notícias e ansiedade',
      'Quando buscar ajuda profissional',
      'Seu plano de equilíbrio',
    ]],
  ],
  'habitos-produtividade': [
    ['A ciência dos hábitos', [
      'Como os hábitos se formam',
      'Gatilhos, rotinas e recompensas',
      'Motivação e consistência',
      'Hábitos pequenos, mudanças grandes',
      'Conhecer seus próprios padrões',
    ]],
    ['Construindo hábitos', [
      'Escolher o que mudar',
      'O plano dos trinta dias',
      'Um ambiente que ajuda',
      'Quedas e recaídas',
      'Celebrar progressos',
    ]],
    ['Rotina e energia', [
      'Os ritmos de energia ao longo do dia',
      'Manhãs, noites e transições',
      'Sono, alimentação e movimento',
      'Pausas inteligentes',
      'Uma rotina realista (não perfeita)',
    ]],
    ['Foco e produtividade', [
      'Atenção em tempos de distração',
      'Uma coisa de cada vez',
      'Planejar a semana',
      'Dizer não e priorizar',
      'Ferramentas simples de organização',
    ]],
    ['Produtividade com saúde', [
      'Produtividade não é esgotamento',
      'Prazos e pressão',
      'Trabalho profundo e descanso',
      'Delegar e colaborar',
      'Seu sistema pessoal sustentável',
    ]],
  ],
  'comunicacao-assertiva': [
    ['Comunicar-se bem', [
      'Comunicação: mais do que palavras',
      'Estilos de comunicação: passivo, agressivo e assertivo',
      'Escutar para entender',
      'Emoções na conversa',
      'O primeiro passo: autoconsciência',
    ]],
    ['Assertividade no dia a dia', [
      'Falar o que pensa com respeito',
      'Pedir o que precisa',
      'Dizer não com clareza',
      'Elogiar e agradecer',
      'Assertividade em diferentes contextos',
    ]],
    ['Conflitos que resolvem', [
      'Conflito não é briga',
      'Desescalada e calma',
      'Perspectivas e interesses',
      'Acordos possíveis',
      'Quando a conversa trava',
    ]],
    ['Relações difíceis', [
      'Críticas: como receber e como responder',
      'Pessoas dominadoras',
      'Comunicação com crianças e adolescentes',
      'Trabalho: reuniões e feedback',
      'Ambientes tóxicos',
    ]],
    ['Comunicação que conecta', [
      'Linguagem corporal',
      'Comunicação digital: mensagens e e-mails',
      'Empatia e asserção juntas',
      'Praticar em situações reais',
      'Seu plano de comunicação',
    ]],
  ],
  'tecnicas-estudo-aprendizagem': [
    ['Aprender de verdade', [
      'Como o cérebro aprende',
      'A ilusão de saber: reler não basta',
      'Atenção e concentração',
      'Motivação e disciplina',
      'Conhecer seu próprio estilo de estudo',
    ]],
    ['Técnicas que funcionam', [
      'Prática de recuperação: testar-se',
      'Repetição espaçada',
      'Estudo intercalado',
      'Anotações que ajudam',
      'Resumos, mapas e esquemas',
    ]],
    ['Organizar os estudos', [
      'Planejar a semana de estudo',
      'Ambiente e materiais',
      'Metas e sessões de estudo',
      'Prazos e revisões',
      'Ferramentas digitais úteis',
    ]],
    ['Foco e resistência', [
      'Técnica do pomodoro e variações',
      'Procrastinação: entender para vencer',
      'Estresse de provas',
      'Sono e desempenho',
      'Pausas e recuperação',
    ]],
    ['Aprender ao longo da vida', [
      'Estudar com trabalho e família',
      'Leitura eficiente',
      'Escrever e produzir textos',
      'Aprender idiomas e novas habilidades',
      'Seu plano de aprendizagem contínua',
    ]],
  ],
  'sono-qualidade-vida': [
    ['Entendendo o sono', [
      'Para que dormimos',
      'O relógio biológico',
      'Ciclos e fases do sono',
      'Quanto sono você precisa',
      'Sonhos, memória e aprendizagem',
    ]],
    ['O que atrapalha', [
      'Telas e luz noturna',
      'Cafeína, álcool e alimentação',
      'Estresse e pensamentos noturnos',
      'Ruído, temperatura e colchão',
      'Trabalho em turnos e mudanças de fuso',
    ]],
    ['Higiene do sono', [
      'Rotina de dormir e acordar',
      'Ritual noturno',
      'O ambiente do quarto',
      'Cochilos: quando ajudam',
      'Erros comuns ao tentar dormir melhor',
    ]],
    ['Sono e saúde', [
      'Sono e humor',
      'Sono e imunidade',
      'Sono e peso',
      'Sono e desempenho',
      'Crianças, adolescentes e idosos',
    ]],
    ['Dormir bem para viver bem', [
      'Insônia: quando buscar ajuda',
      'Sono e relações',
      'Viagens e mudanças de rotina',
      'Mitos sobre o sono',
      'Seu plano de sono',
    ]],
  ],
  'lideranca-equipes': [
    ['Liderar é servir', [
      'O que é liderança (e o que não é)',
      'Estilos de liderança',
      'Liderar a si mesmo',
      'Propósito e valores',
      'Confiança: a base de tudo',
    ]],
    ['Comunicar e influenciar', [
      'Comunicação de líderes',
      'Reuniões que valem a pena',
      'Feedback que desenvolve',
      'Escuta ativa em liderança',
      'Comunicar decisões difíceis',
    ]],
    ['Times que funcionam', [
      'Formar times',
      'Papéis e complementaridade',
      'Colaboração real',
      'Conflitos em equipes',
      'Remoto, híbrido e presencial',
    ]],
    ['Desenvolver pessoas', [
      'Delegar com confiança',
      'Mentorar e desenvolver',
      'Reconhecer e valorizar',
      'Diversidade e inclusão',
      'Lidar com pessoas difíceis',
    ]],
    ['Gestão saudável', [
      'Carga de trabalho e esgotamento',
      'Resultados com saúde',
      'Mudanças e incerteza',
      'Liderar para cima e para fora',
      'Seu plano de liderança',
    ]],
  ],
  'criatividade-solucao-problemas': [
    ['Criatividade em todos', [
      'Mitos sobre criatividade',
      'Como a mente cria',
      'Curiosidade e observação',
      'Bloqueios criativos',
      'Ambientes que estimulam',
    ]],
    ['Pensar melhor', [
      'Pensamento divergente e convergente',
      'Questionar suposições',
      'Perspectivas diferentes',
      'Analogias e conexões',
      'Pensamento visual',
    ]],
    ['Resolver problemas', [
      'Definir o problema certo',
      'Levantar possibilidades',
      'Escolher e testar',
      'Decidir com incerteza',
      'Aprender com o que não deu certo',
    ]],
    ['Criatividade aplicada', [
      'Inovação no trabalho',
      'Criatividade em casa',
      'Crianças e criatividade',
      'Criatividade em grupo',
      'Ferramentas e métodos',
    ]],
    ['Manter a chama', [
      'Rotinas criativas',
      'Projeto pessoal criativo',
      'Críticas e feedback',
      'Criatividade e bem-estar',
      'Seu caderno de ideias',
    ]],
  ],
};

function toCurriculum(shape, moduleContents = []) {
  return shape.map(([subtitle, titles], moduleIndex) => [
    subtitle,
    titles.map((title, lessonIndex) => [title, moduleContents[moduleIndex]?.[lessonIndex] ?? '']),
  ]);
}

// Cada curso ganha conteúdo completo à medida que os módulos são publicados:
//   import TRG_MOD1 from '@/lib/apostila/trg/mod1';
//   lessonContents['terapia-trg'] = [TRG_MOD1, ...]
const lessonContents = {
  'terapia-trg': [TRG_MOD1, TRG_MOD2, TRG_MOD3, TRG_MOD4, TRG_MOD5, TRG_MOD6, TRG_MOD7, TRG_MOD8, TRG_MOD9, TRG_MOD10],
  logoterapia: [LOGO_MOD1, LOGO_MOD2, LOGO_MOD3, LOGO_MOD4, LOGO_MOD5, LOGO_MOD6, LOGO_MOD7, LOGO_MOD8, LOGO_MOD9, LOGO_MOD10],
  'hipnoterapia-mentalista': [HIP_MOD1, HIP_MOD2, HIP_MOD3, HIP_MOD4, HIP_MOD5, HIP_MOD6, HIP_MOD7, HIP_MOD8, HIP_MOD9, HIP_MOD10],
  'contacao-terapeutica': [CONT_MOD1, CONT_MOD2, CONT_MOD3, CONT_MOD4, CONT_MOD5, CONT_MOD6, CONT_MOD7, CONT_MOD8, CONT_MOD9, CONT_MOD10],
  'terapia-dialitica': [DBT_MOD1, DBT_MOD2, DBT_MOD3, DBT_MOD4, DBT_MOD5, DBT_MOD6, DBT_MOD7, DBT_MOD8, DBT_MOD9, DBT_MOD10],
  'terapia-aceitacao-compromisso': [ACT_MOD1, ACT_MOD2, ACT_MOD3, ACT_MOD4, ACT_MOD5, ACT_MOD6, ACT_MOD7, ACT_MOD8, ACT_MOD9, ACT_MOD10],
  'analise-comportamento-aplicada': [ABA_MOD1, ABA_MOD2, ABA_MOD3, ABA_MOD4, ABA_MOD5, ABA_MOD6, ABA_MOD7, ABA_MOD8, ABA_MOD9, ABA_MOD10],
  'mindfulness-regulacao-emocional': [MIND_MOD1, MIND_MOD2, MIND_MOD3, MIND_MOD4, MIND_MOD5, MIND_MOD6, MIND_MOD7, MIND_MOD8, MIND_MOD9, MIND_MOD10],
  'neurociencia-comportamental': [NEURO_MOD1, NEURO_MOD2, NEURO_MOD3, NEURO_MOD4, NEURO_MOD5, NEURO_MOD6, NEURO_MOD7, NEURO_MOD8, NEURO_MOD9, NEURO_MOD10],
};

function buildCurricula(shape) {
  return Object.fromEntries(
    Object.entries(shape).map(([course, modules]) => [course, toCurriculum(modules, lessonContents[course] || [])])
  );
}

export const behavioralProfissionalCurricula = buildCurricula(PROF_SHAPE);
export const behavioralEducationalCurricula = buildCurricula(EDU_SHAPE);
