// Provas por módulo — terapia-trg (19 novos cursos, lote 1).
// Cada módulo recebe 5 questões de múltipla escolha + 5 discursivas,
// alinhadas às aulas daquele módulo, no formato do AnnualExamGenerator.

import type { ModuleExamBank } from '../courseExams.ts';

export const exams: ModuleExamBank[] = [
  { choice: [
    { q: 'Na neurociência contemporânea, um evento é considerado traumático principalmente quando:', o: ['A exposição supera a capacidade de processamento da pessoa e mobiliza respostas de sobrevivência', 'Qualquer pessoa exposta desenvolve transtorno obrigatoriamente', 'O evento envolve risco físico exclusivamente', 'A pessoa decide classificá-lo como traumático'], c: 0 },
    { q: 'A memória traumática caracteriza-se, em geral, por:', o: ['Armazenamento organizado e cronológico do evento', 'Fragmentação sensorial, reativação por estímulos e baixa integração narrativa', 'Apagamento completo do evento', 'Estabilidade independente do estresse no momento da codificação'], c: 1 },
    { q: 'Diante de ameaça extrema, o sistema nervoso mobiliza respostas de sobrevivência que incluem:', o: ['Apenas ação reflexa consciente e planejada', 'Somente paralisia voluntária', 'Luta, fuga, congelamento e submissão, coordenadas por circuitos primitivos de alerta', 'Exclusivamente raciocínio lógico do córtex pré-frontal'], c: 2 },
    { q: 'A diferença entre estresse traumático e transtorno relacionado a trauma diz respeito principalmente a:', o: ['Idade da pessoa exposta', 'Ocorrência obrigatória de perda material', 'Escolaridade da pessoa', 'Persistência, intensidade e prejuízo funcional das respostas após o evento'], c: 3 },
    { q: 'Sobre ética no atendimento a pessoas traumatizadas, é correto afirmar:', o: ['Limites de atuação e encaminhamentos são sinais de responsabilidade profissional', 'O sigilo é absoluto em qualquer situação', 'O profissional deve prometer resultados para acalmar a pessoa', 'Risco de vida não altera o dever de sigilo'], c: 0 },
  ], text: [
    { q: 'Explique, com base na neurociência contemporânea, por que o mesmo evento pode ser traumático para uma pessoa e não para outra.' },
    { q: 'Descreva as fases de codificação, armazenamento e reativação de uma memória traumática e suas implicações clínicas.' },
    { q: 'Compare as respostas de luta, fuga, congelamento e submissão, explicando o papel do sistema nervoso em cada uma.' },
    { q: 'Diferencie estresse comum, estresse traumático e transtornos relacionados a trauma, com exemplos.' },
    { q: 'Discuta três dilemas éticos possíveis no atendimento a pessoas traumatizadas e como você os conduziria.' },
  ] },
  { choice: [
    { q: 'O modelo TRG (Reprocessamento Generativo de Traumas) fundamenta-se principalmente em:', o: ['Interpretação de sonhos como método exclusivo', 'Princípios de memória, reconsolidação e atualização de significados', 'Aplicação de medicação psicotrópica', 'Diagnóstico de personalidade por testes projetivos'], c: 1 },
    { q: 'A relação terapêutica no trabalho com trauma atua como plataforma de segurança porque:', o: ['Substitui completamente as técnicas de reprocessamento', 'Garante que a pessoa nunca sinta desconforto', 'Modula o sistema de alerta e permite acesso controlado às memórias', 'Elimina a necessidade de avaliação prévia'], c: 2 },
    { q: 'A regulação emocional durante o reprocessamento deve ser:', o: ['Suprimida para acelerar o processo', 'Delegada exclusivamente à família', 'Evitada por enfraquecer a exposição', 'Treinada previamente e monitorada ao longo de cada sessão'], c: 3 },
    { q: 'Acessar memórias sem retraumatização implica principalmente:', o: ['Acesso gradual e monitorado, com estratégias de distância segura e retorno ao presente', 'Evitar qualquer contato com a memória', 'Repetir o evento em detalhe até a pessoa se acostumar', 'Encerrar o processo na primeira sessão'], c: 0 },
    { q: 'A fase de integração após o reprocessamento busca:', o: ['Apagar a memória do evento', 'Reorganizar significados e consolidar novos aprendizados com coerência narrativa', 'Acelerar a alta sem revisão', 'Transferir a elaboração para terceiros'], c: 1 },
  ], text: [
    { q: 'Apresente as premissas centrais do TRG e compare-as com outro modelo de intervenção em trauma baseado em evidências.' },
    { q: 'Explique como a relação terapêutica contribui para a segurança percebida pela pessoa traumatizada, com base em mecanismos neurobiológicos.' },
    { q: 'Descreva estratégias de regulação emocional aplicáveis durante sessões de reprocessamento e seus fundamentos.' },
    { q: 'Discuta o que caracteriza retraumatização e como um protocolo de acesso à memória pode evitá-la.' },
    { q: 'Explique o papel da integração e da atribuição de significado após o reprocessamento de memórias traumáticas.' },
  ] },
  { choice: [
    { q: 'A anamnese voltada ao trauma deve contemplar, além da queixa atual:', o: ['Apenas sintomas do último mês', 'Somente histórico médico', 'História de desenvolvimento, vínculos, eventos traumáticos, recursos e suporte social', 'Exclusivamente resultados de exames laboratoriais'], c: 2 },
    { q: 'O mapeamento de memórias-chave serve para:', o: ['Classificar a pessoa em categorias diagnósticas fixas', 'Substituir a anamnese completa', 'Confirmar suspeitas do terapeuta sem verificação', 'Identificar memórias centrais que sustentam o sofrimento atual e orientar a ordem do trabalho'], c: 3 },
    { q: 'Recursos internos de estabilização incluem:', o: ['Memórias seguras, habilidades dominadas e estratégias de autorregulação acessíveis', 'Somente medicação prescrita', 'Apenas atividades externas impostas', 'Evitação permanente de gatilhos'], c: 0 },
    { q: 'Os critérios de indicação e encaminhamento existem para:', o: ['Limitar artificialmente o número de atendimentos', 'Assegurar que cada pessoa receba o cuidado adequado à sua situação e ao escopo do profissional', 'Adiar qualquer intervenção', 'Evitar trabalho em rede'], c: 1 },
    { q: 'O plano terapêutico individualizado deve ser:', o: ['Fixo do início ao fim do processo', 'Definido exclusivamente pelo profissional, sem participação da pessoa', 'Uma hipótese de trabalho, revisável diante de novas informações e dados de evolução', 'Padronizado para todos os casos'], c: 2 },
  ], text: [
    { q: 'Descreva os componentes essenciais de uma anamnese completa para pessoa com histórico de trauma.' },
    { q: 'Explique o que são memórias-chave, como identificá-las e por que elas orientam o planejamento terapêutico.' },
    { q: 'Apresente cinco recursos internos e cinco externos de estabilização e como treiná-los em sessão.' },
    { q: 'Discuta critérios de indicação e encaminhamento em trauma, incluindo situações de risco que exigem acionamento da rede de proteção.' },
    { q: 'Elabore os componentes de um plano terapêutico individualizado e explique como ele é revisado ao longo do processo.' },
  ] },
  { choice: [
    { q: 'A focalização e a atenção dirigida no início da sessão visam principalmente:', o: ['Cansar a pessoa para reduzir a resistência', 'Substituir a avaliação clínica', 'Acelerar o encerramento do processo', 'Organizar a atenção e modular o sistema de alerta para o trabalho com a memória'], c: 3 },
    { q: 'O trabalho integrado com imagens, sensações e narrativas é importante porque:', o: ['A memória traumática é armazenada de forma multissensorial e fragmentada', 'Imagens isoladas sempre bastam', 'Narrativas verbais eliminam qualquer contato corporal', 'Sensações corporais não têm valor clínico'], c: 0 },
    { q: 'O reprocessamento generativo de memórias busca:', o: ['Apagar lembranças do acervo biográfico', 'Atualizar significados e reorganizar a experiência lembrada com redução da carga emocional', 'Confirmar a versão do terapeuta sobre o evento', 'Manter a memória intocada para preservação histórica'], c: 1 },
    { q: 'Bloqueios e oscilações durante as sessões devem ser entendidos como:', o: ['Falhas do terapeuta que exigem troca imediata de método', 'Sinais de abandono obrigatório do caso', 'Informação clínica que orienta ajustes de ritmo e estratégia', 'Provas de que a pessoa não quer melhorar'], c: 2 },
    { q: 'O encerramento adequado de cada sessão deve incluir:', o: ['Retorno abrupto ao cotidiano sem desaceleração', 'Discussão de novos temas nos minutos finais', 'Silêncio total até a saída da pessoa', 'Desaceleração, verificação do estado da pessoa, ancoragem no presente e combinados entre sessões'], c: 3 },
  ], text: [
    { q: 'Descreva um roteiro de focalização e atenção dirigida para início de sessão e seus fundamentos neurobiológicos.' },
    { q: 'Explique como imagens, sensações corporais e narrativas se integram no trabalho com memórias traumáticas.' },
    { q: 'Detalhe as etapas do reprocessamento generativo de uma memória-chave, com atenção à atualização de significados.' },
    { q: 'Apresente estratégias de manejo para bloqueios de acesso à memória e oscilações emocionais durante a sessão.' },
    { q: 'Discuta a importância do encerramento de sessão e da continuidade do cuidado entre encontros.' },
  ] },
  { choice: [
    { q: 'O trauma na infância impacta o desenvolvimento principalmente porque:', o: ['Ocorre em período de organização cerebral, de vínculos e de regulação emocional', 'Crianças não sofrem efeitos de eventos traumáticos', 'Afeta apenas a memória declarativa', 'Não interfere nos vínculos de apego'], c: 0 },
    { q: 'Traumas repetidos e acumulados tendem a:', o: ['Fortalecer automaticamente a resiliência sem custos', 'Reorganizar os sistemas de alerta e a regulação emocional, exigindo estabilização prolongada', 'Não interferir no funcionamento adulto', 'Responder rápido a intervenções breves'], c: 1 },
    { q: 'A culpa pós-traumática frequentemente está relacionada a:', o: ['Memória fotográfica perfeita do evento', 'Ausência total de emoções', 'Mecanismos de autorresponsabilização que funcionaram como tentativa de previsibilidade e controle', 'Indiferença em relação ao evento'], c: 2 },
    { q: 'O trauma pode reorganizar a identidade da pessoa por meio de:', o: ['Ampliação garantida da autoestima', 'Mudanças apenas físicas', 'Estabilidade independente da narrativa de si', 'Crenças de desvalimento, perigo ou desvalor que passam a guiar comportamentos e vínculos'], c: 3 },
    { q: 'A reconstrução de vínculos após trauma relacional é favorecida por:', o: ['Exposição gradual a relagens seguras, comunicação de limites e consistência no tempo', 'Exigência de confiança imediata', 'Isolamento voluntário permanente', 'Substituição dos vínculos pelo acompanhamento profissional'], c: 0 },
  ], text: [
    { q: 'Explique como o trauma na infância interfere no desenvolvimento e nos vínculos de apego.' },
    { q: 'Discuta os efeitos de traumas repetidos e acumulados e suas implicações para o planejamento terapêutico.' },
    { q: 'Diferencie culpa e vergonha pós-traumáticas e apresente estratégias de intervenção para cada uma.' },
    { q: 'Analise como o trauma reorganiza a identidade e o papel da narrativa de si na recuperação.' },
    { q: 'Proponha um percurso de reconstrução de vínculos após experiências traumáticas interpessoais.' },
  ] },
  { choice: [
    { q: 'A expressão "o corpo como arquivo do trauma" refere-se a:', o: ['O corpo apaga memórias difíceis', 'O corpo guarda registros somáticos e fisiológicos das experiências traumáticas', 'A memória fica exclusivamente no sistema digestivo', 'Sintomas corporais nunca têm relação com o trauma'], c: 1 },
    { q: 'A janela de tolerância corresponde a:', o: ['Um limite legal de sessões', 'A duração máxima de um evento traumático', 'A faixa de ativação em que a pessoa processa experiência sem se desorganizar', 'Uma escala de dor física'], c: 2 },
    { q: 'As emoções no contexto do trauma devem ser trabalhadas como:', o: ['Sintomas a eliminar rapidamente', 'Fraquezas de caráter', 'Distratores do processo', 'Informação funcional que orienta o reprocessamento'], c: 3 },
    { q: 'Rotinas de sono, alimentação e movimento contribuem para a recuperação porque:', o: ['Estabilizam a fisiologia do estresse e sustentam a consolidação de novos aprendizados', 'São conselhos genéricos sem base científica', 'Substituem o acompanhamento profissional', 'Importam apenas em casos graves'], c: 0 },
    { q: 'A integração corpo-mente no reprocessamento implica:', o: ['Trabalhar apenas narrativas verbais', 'Articular informação somática e narrativa de forma integrada ao longo do processo', 'Evitar qualquer contato com sensações corporais', 'Delegar o trabalho corporal a outra pessoa sempre'], c: 1 },
  ], text: [
    { q: 'Explique o conceito de memória somática e sua importância para a avaliação de pessoas traumatizadas.' },
    { q: 'Descreva a janela de tolerância e como ampliá-la progressivamente durante o tratamento.' },
    { q: 'Discuta o papel das emoções como informação clínica no reprocessamento de memórias traumáticas.' },
    { q: 'Apresente um plano de rotinas de recuperação (sono, alimentação, movimento) com base científica.' },
    { q: 'Explique por que o trabalho integrado corpo-mente amplia a eficácia do reprocessamento.' },
  ] },
  { choice: [
    { q: 'A presença terapêutica no atendimento a pessoas traumatizadas caracteriza-se por:', o: ['Performance de acolhimento com promessas de cura', 'Distanciamento frio e silencioso', 'Escuta atenta, regulação própria, linguagem segura e ausência de pressa', 'Direcionamento constante das falas da pessoa'], c: 2 },
    { q: 'A psicoeducação com linguagem segura tem como efeito esperado:', o: ['Aumentar a ansiedade da pessoa', 'Substituir o consentimento informado', 'Padronizar todos os casos', 'Reduzir incertezas, fortalecer a aliança e sustentar a adesão ao processo'], c: 3 },
    { q: 'Uma ruptura na aliança terapêutica é melhor conduzida quando o profissional:', o: ['Reconhece o rompimento, escuta a perspectiva da pessoa e repara o vínculo', 'Nega o problema para evitar constrangimento', 'Encerra imediatamente o acompanhamento', 'Culpa a pessoa pela reação'], c: 0 },
    { q: 'O contrato terapêutico deve contemplar especialmente:', o: ['Apenas valores e horários', 'Objetivos, sigilo e limites legais, condutas em crise, encaminhamentos e critérios de encerramento', 'Somente a data de início', 'Cláusulas genéricas copiadas sem adaptação'], c: 1 },
    { q: 'O autocuidado do profissional que atua em trauma é importante porque:', o: ['É opcional e dispensável', 'Indica fraqueza técnica', 'Previne estresse traumático secundário e protege a qualidade e a segurança do atendimento', 'Importa apenas no início da carreira'], c: 2 },
  ], text: [
    { q: 'Descreva como a presença terapêutica se manifesta em uma sessão difícil e qual é sua base científica.' },
    { q: 'Produza um pequeno material de psicoeducação sobre memória traumática em linguagem segura e justifique suas escolhas.' },
    { q: 'Descreva a condução de uma reparação de ruptura na aliança terapêutica, passo a passo.' },
    { q: 'Apresente as cláusulas essenciais de um contrato terapêutico para acompanhamento de pessoas traumatizadas.' },
    { q: 'Discuta estresse traumático secundário e elabore um plano de autocuidado e supervisão para o profissional.' },
  ] },
  { choice: [
    { q: 'Em situações de perda e luto com características traumáticas, o acompanhamento deve:', o: ['Apressar a superação da perda', 'Ignorar as memórias do evento', 'Evitar qualquer menção à pessoa falecida', 'Acolher as dimensões de luto e trauma, respeitando o tempo do processo'], c: 3 },
    { q: 'No acolhimento de vítima de violência doméstica, a prioridade imediata é:', o: ['Avaliar risco, assegurar segurança e informar sobre direitos e serviços', 'Iniciar reprocessamento de memórias', 'Conselhos sobre o relacionamento', 'Agendar alta rápida'], c: 0 },
    { q: 'Após acidentes graves, as intervenções precoces devem:', o: ['Forçar a narração detalhada do evento', 'Acolher, psicoeducar, monitorar sinais de alerta e avaliar o momento adequado de cada intervenção', 'Ser evitadas por completo', 'Substituir o acompanhamento médico'], c: 1 },
    { q: 'Em crises comunitárias, a resposta em saúde mental deve priorizar:', o: ['Atendimento individual exclusivo', 'Intervenções padronizadas sem escuta local', 'Mapeamento de necessidades, apoio em escala, articulação com lideranças e recursos locais', 'Isolamento das comunidades afetadas'], c: 2 },
    { q: 'O trabalho interdisciplinar em trauma é essencial porque:', o: ['Reduz a responsabilidade do profissional', 'É exigido apenas em instituições grandes', 'Substitui o plano terapêutico', 'Integra competências e serviços, reduzindo lacunas de cuidado e ampliando a segurança'], c: 3 },
  ], text: [
    { q: 'Descreva como acolher trauma decorrente de perda súbita, diferenciando luto esperado e sinais de complicação.' },
    { q: 'Elabore um roteiro de acolhimento inicial em caso de violência doméstica, com foco em segurança e direitos.' },
    { q: 'Discuta a intervenção precoce após acidentes graves: o que fazer, o que evitar e por quê.' },
    { q: 'Apresente um plano de resposta comunitária a uma crise coletiva, articulando recursos locais.' },
    { q: 'Explique como se organiza o trabalho interdisciplinar e a articulação com a rede de proteção em casos de trauma.' },
  ] },
  { choice: [
    { q: 'A prática baseada em evidências em trauma implica:', o: ['Decisão clínica informada por pesquisa de qualidade, adaptada ao caso e aos valores da pessoa', 'Aplicar protocolos sem adaptação', 'Ignorar a literatura científica', 'Seguir apenas a experiência pessoal'], c: 0 },
    { q: 'A medição de resultados no acompanhamento terapêutico serve para:', o: ['Julgar a pessoa', 'Acompanhar evolução, orientar ajustes do plano e comunicar progressos', 'Substituir a escuta clínica', 'Impressionar famílias'], c: 1 },
    { q: 'A supervisão profissional ao longo da carreira:', o: ['É etapa apenas da formação inicial', 'É obrigatória apenas em casos graves', 'É prática continuada que qualifica a atuação e protege profissionais e pessoas atendidas', 'Dispensa registros escritos'], c: 2 },
    { q: 'O estudo de caso com raciocínio clínico explicitado é valioso porque:', o: ['Mostra apenas acertos', 'Substitui a supervisão', 'Evita a discussão de erros', 'Torna visíveis as decisões e hipóteses, permitindo revisão crítica e aprendizado'], c: 3 },
    { q: 'A atualização científica responsável exige:', o: ['Leitura crítica, avaliação de qualidade de evidências e incorporação criteriosa de novidades', 'Adoção acrítica de tendências', 'Abandono de práticas consolidadas a cada moda', 'Dependência de resumos de redes sociais'], c: 0 },
  ], text: [
    { q: 'Explique o que significa prática baseada em evidências no campo do trauma e seus limites.' },
    { q: 'Descreva um protocolo de medição de resultados e evolução para acompanhamento terapêutico.' },
    { q: 'Discuta o papel da supervisão no desenvolvimento profissional e na prevenção de danos.' },
    { q: 'Apresente a estrutura de um estudo de caso com raciocínio clínico explicitado.' },
    { q: 'Elabore um plano de atualização científica responsável para a área de trauma.' },
  ] },
  { choice: [
    { q: 'A apresentação de casos supervisionados na formação tem como principal função:', o: ['Avaliação memorística de teorias', 'Integração de conhecimentos, recebimento de feedback e amadurecimento do raciocínio clínico', 'Substituir a prática supervisionada', 'Produção de material publicitário'], c: 1 },
    { q: 'O planejamento da prática profissional em trauma deve considerar:', o: ['Apenas a demanda espontânea de pacientes', 'Somente o faturamento', 'Escopo de atuação, formação complementar, articulação em rede, sustentabilidade e limites éticos', 'Apenas a localização do consultório'], c: 2 },
    { q: 'A documentação clínica adequada serve para:', o: ['Apenas exigência burocrática', 'Compartilhamento livre com terceiros', 'Registro de opiniões pessoais do profissional', 'Continuidade do cuidado, proteção das partes e responsabilização profissional'], c: 3 },
    { q: 'A continuidade do cuidado após o encerramento do processo é assegurada por:', o: ['Revisão conjunta das conquistas, plano de manutenção, sinais de alerta e encaminhamentos quando necessários', 'Alta sem revisão', 'Silêncio sobre o futuro', 'Interrupção abrupta dos contatos'], c: 0 },
    { q: 'A integração final da formação em TRG deve resultar em:', o: ['Certificado sem reflexão pessoal', 'Síntese de conhecimentos e competências, com princípios norteadores e plano de desenvolvimento continuado', 'Abandono dos estudos teóricos', 'Promessa de resultados garantidos'], c: 1 },
  ], text: [
    { q: 'Descreva como preparar e conduzir a apresentação de um caso supervisionado, incluindo o recebimento de feedback.' },
    { q: 'Elabore um plano de prática profissional em trauma para os próximos doze meses.' },
    { q: 'Apresente um modelo de documentação clínica e discuta as normas de sigilo e guarda de registros.' },
    { q: 'Discuta o planejamento da continuidade do cuidado e do encerramento responsável de processos terapêuticos.' },
    { q: 'Faça uma síntese integradora da formação em TRG e seus próximos passos como profissional.' },
  ] },
];
