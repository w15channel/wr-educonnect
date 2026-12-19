import { describe, expect, it } from 'vitest';
import { parseLesson } from '@/lib/apostilaStructure';
import courseWorkbookChapters from './courseWorkbookChapters.js';
import createLessonStarterContent from './lessonStarterContent.js';
import psychoanalysisCurriculum, { legacyPsychoanalysisCurriculum } from './psychoanalysisCurriculum.js';
import { legacySexualityCurriculum } from './sexualityCurriculum.js';

// Os títulos e a posição de cada aula determinam os IDs de progresso já existentes.
const expectedModules = [
  ['Origens e fundamentos da psicanálise', [
    'O surgimento da psicanálise', 'Freud e o contexto histórico', 'O inconsciente como hipótese', 'Sintoma e sentido', 'Ética e limites da prática',
  ]],
  ['Bases da teoria freudiana', [
    'Primeira tópica', 'Segunda tópica', 'Pulsão e desejo', 'Recalque e conflito', 'Defesas psíquicas',
  ]],
  ['Formação psíquica e desenvolvimento', [
    'Infância e constituição subjetiva', 'Desenvolvimento psicossexual em Freud', 'Complexo de Édipo e suas leituras', 'Narcisismo e identificação', 'Trauma e elaboração',
  ]],
  ['Método e escuta clássica', [
    'Associação livre', 'Atenção flutuante', 'Sonhos e trabalho do sonho', 'Atos falhos e formações do inconsciente', 'Enquadre e contrato de trabalho',
  ]],
  ['Relação analítica e manejo', [
    'Transferência', 'Contratransferência', 'Resistência e processo', 'Interpretação e intervenções', 'Supervisão e cuidado profissional',
  ]],
  ['Escolas clássicas e pós-freudianas', [
    'Melanie Klein e relações de objeto', 'Anna Freud e defesas', 'Donald Winnicott e ambiente', 'Wilfred Bion e pensamento', 'Jacques Lacan e linguagem',
  ]],
  ['Abordagens modernas e contemporâneas', [
    'Psicanálise relacional', 'Teoria do apego em diálogo', 'Mentalização e compreensão de estados mentais', 'Psicanálise e estudos do trauma', 'Pesquisa e avaliação crítica',
  ]],
  ['Subjetividade e contextos', [
    'Família e laços afetivos', 'Cultura e sociedade', 'Gênero e diversidade', 'Luto e perdas', 'Infância e adolescência',
  ]],
  ['Clínica e responsabilidade', [
    'Primeiras entrevistas e demanda', 'Sofrimento psíquico e escuta', 'Risco e encaminhamento', 'Sigilo e documentação', 'Diálogo interdisciplinar',
  ]],
  ['Integração e percurso de formação', [
    'Comparando escolas e conceitos', 'Leitura crítica de casos', 'Análise pessoal e supervisão', 'Prática ética e seus limites', 'Formação continuada',
  ]],
];

const topicAnchors = [
  ['freud', 'viena', 'inconsciente', 'sintoma', 'sigilo'],
  ['pré-consciente', 'superego', 'pulsão', 'recalque', 'defesa'],
  ['subjetiva', 'fases', 'édipo', 'identificação', 'trauma'],
  ['associação livre', 'atenção flutuante', 'conteúdo manifesto', 'atos falhos', 'enquadre'],
  ['transferência', 'contratransferência', 'resistência', 'interpretação', 'supervisão'],
  ['klein', 'anna freud', 'winnicott', 'bion', 'lacan'],
  ['relacional', 'apego', 'mentalização', 'trauma', 'pesquisa'],
  ['família', 'cultura', 'gênero', 'luto', 'adolescente'],
  ['entrevistas', 'sofrimento', 'risco', 'sigilo', 'interdisciplinar'],
  ['escolas', 'caso', 'supervisão', 'ética', 'formação'],
];

describe('apostila de Psicanálise', () => {
  const chapters = courseWorkbookChapters('psicanalise');

  it('preserva os dez módulos, a ordem, os títulos e os identificadores de progresso', () => {
    expect(chapters).toHaveLength(10);
    expectedModules.forEach(([subtitle, titles], moduleIndex) => {
      const chapter = chapters[moduleIndex];
      const moduleNumber = moduleIndex + 1;
      expect(chapter.id).toBe(`psicanalise-mod${moduleNumber}`);
      expect(chapter.title).toBe(`Módulo ${moduleNumber}`);
      expect(chapter.subtitle).toBe(subtitle);
      expect(chapter.lessons).toHaveLength(5);
      titles.forEach((title, lessonIndex) => {
        const lessonNumber = lessonIndex + 1;
        const lesson = chapter.lessons[lessonIndex];
        const id = lessonIndex === 0
          ? `psicanalise-aula${moduleNumber}`
          : `psicanalise-mod${moduleNumber}-aula${lessonNumber}`;
        expect(lesson.id).toBe(id);
        expect(lesson.title).toBe(`Aula ${lessonNumber} — ${title}`);
        expect(lesson.previousDefaultContent).toBe(legacyPsychoanalysisCurriculum[moduleIndex][1][lessonIndex][1]);
        expect(lesson.content).toBe(psychoanalysisCurriculum[moduleIndex][1][lessonIndex][1]);
      });
    });
    const ids = chapters.flatMap((chapter) => chapter.lessons.map((lesson) => lesson.id));
    expect(ids).toHaveLength(50);
    expect(new Set(ids).size).toBe(50);
  });

  it('oferece conteúdo próprio e substancial, com seis tópicos, exercício e leitura em cada aula', () => {
    const contents = [];
    const bodyParagraphs = [];
    chapters.forEach((chapter, moduleIndex) => {
      chapter.lessons.forEach((lesson, lessonIndex) => {
        const { content } = lesson;
        const label = `${chapter.id}/${lesson.id}`;
        expect(typeof content, label).toBe('string');
        expect(content.length, label).toBeGreaterThan(3000);
        expect(content.trim().split(/\s+/).length, label).toBeGreaterThan(450);
        expect(content.toLocaleLowerCase('pt-BR'), label).toContain(topicAnchors[moduleIndex][lessonIndex]);
        expect(content, label).toMatch(/\n\n6\. ATIVIDADE/);
        // Texto simples é convertido em parágrafos pela página da apostila.
        expect(content, label).not.toMatch(/<[^>]+>/);
        const blocks = content.split(/\n{2,}/);
        const headings = blocks.filter((block) => /^\d\. /m.test(block));
        expect(headings.map((heading) => heading.match(/^(\d)\./)?.[1]), label).toEqual(['1', '2', '3', '4', '5', '6']);
        headings.forEach((heading) => expect(heading, label).toBe(heading.toLocaleUpperCase('pt-BR')));
        const parsedTopics = parseLesson(content);
        expect(parsedTopics, label).toHaveLength(6);
        parsedTopics.forEach((topic) => expect(topic.paragraphs.length, label).toBeGreaterThan(0));
        const paragraphs = blocks.filter((block) => !/^\d\. /m.test(block));
        expect(paragraphs.length, label).toBeGreaterThanOrEqual(11);
        expect(content, label).not.toBe(lesson.previousDefaultContent);
        contents.push(content);
        bodyParagraphs.push(...paragraphs);
      });
    });
    expect(new Set(contents).size).toBe(50);
    expect(new Set(bodyParagraphs).size).toBe(bodyParagraphs.length);
  });

  it('usa a grade atualizada de aconselhamento e preserva os demais cursos', () => {
    const family = courseWorkbookChapters('aconselhamento-familiar');
    const sexuality = courseWorkbookChapters('sexologia');
    expect(family).toHaveLength(10);
    expect(family[0].subtitle).toBe('Fundamentos do Aconselhamento');
    expect(family[0].lessons[0].title).toBe('Aula 1 — Conceitos e fundamentos do aconselhamento');
    // Módulo 1 publicado traz o texto completo; os demais mantêm o provisório.
    expect(family[0].lessons[0].content).toMatch(/^CONCEITOS E FUNDAMENTOS DO ACONSELHAMENTO/);
    expect(family[0].lessons[0].content).toContain('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano');
    expect(family[0].lessons[0].content.split('\n').length).toBeGreaterThan(7);
    expect(family[0].lessons[0].fallbackOnEmptyContent).toBe(true);
    // Os trechos originais identificam registros antigos que salvaram apenas a
    // descrição provisória e não devem esconder a apostila completa.
    expect(sexuality[0].lessons[0].previousDefaultContent).toBe('A sexualidade envolve dimensões biológicas, psicológicas, relacionais, culturais e sociais ao longo da vida.');
    // Os módulos publicados trazem o texto completo; os ainda não publicados
    // mantêm o trecho provisório até a escrita correspondente.
    // Todos os módulos publicados trazem o texto completo; o trecho provisório
    // só aparece como referência histórica em previousDefaultContent.
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((moduleIndex) => {
      sexuality[moduleIndex].lessons.forEach((lesson, lessonIndex) => {
        expect(lesson.fallbackOnEmptyContent, `sexologia m${moduleIndex + 1} a${lessonIndex + 1}`).toBe(true);
        expect(lesson.content, `sexologia m${moduleIndex + 1} a${lessonIndex + 1}`).toContain('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano');
        expect(lesson.content.split('\n').length).toBeGreaterThan(7);
        expect(lesson.content).not.toBe(lesson.previousDefaultContent);
      });
    });
    expect(sexuality[0].lessons[0].content).toMatch(/^SEXUALIDADE HUMANA E INTEGRALIDADE/);
    expect(sexuality[1].lessons[0].content).toMatch(/^SEXUALIDADE EM PERSPECTIVA HISTÓRICA/);
    expect(sexuality[1].lessons[0].previousDefaultContent).toBe('As formas de compreender e regular a sexualidade mudam entre épocas, sociedades e tradições.');
    expect(sexuality[2].lessons[0].content).toMatch(/^TRADIÇÕES RELIGIOSAS CLÁSSICAS/);
    expect(sexuality[2].lessons[0].previousDefaultContent).toBe('Diferentes tradições religiosas apresentam leituras históricas variadas sobre corpo, sexualidade e relações.');
    expect(sexuality[3].lessons[0].content).toMatch(/^ANATOMIA REPRODUTIVA FEMININA/);
    expect(sexuality[3].lessons[0].previousDefaultContent).toBe('O estudo introdutório apresenta estruturas da anatomia reprodutiva feminina e reconhece variações corporais.');
    expect(sexuality[4].lessons[0].content).toMatch(/^ORIENTAÇÃO SEXUAL: CONCEITOS CIENTÍFICOS/);
    expect(sexuality[4].lessons[0].previousDefaultContent).toBe('Orientação sexual diz respeito a padrões de atração e não é, por si, uma doença.');
    expect(sexuality[5].lessons[0].content).toMatch(/^DESENVOLVIMENTO INFANTIL E CORPO/);
    expect(sexuality[5].lessons[0].previousDefaultContent).toBe('A educação infantil sobre corpo e limites deve ser adequada à idade e promover segurança e respeito.');
    expect(sexuality[6].lessons[0].content).toMatch(/^JUVENTUDE E CONSTRUÇÃO DE VÍNCULOS/);
    expect(sexuality[6].lessons[0].previousDefaultContent).toBe('A juventude pode envolver descobertas e decisões relacionais que exigem informação, autonomia e respeito.');
    expect(sexuality[7].lessons[0].content).toMatch(/^CONCEITOS E DIFERENCIAÇÕES/);
    expect(sexuality[7].lessons[0].previousDefaultContent).toBe('Interesses sexuais atípicos não equivalem automaticamente a um transtorno; a avaliação depende de critérios clínicos e éticos.');
    expect(sexuality[8].lessons[0].content).toMatch(/^ANATOMIA DO ASSOALHO PÉLVICO/);
    expect(sexuality[8].lessons[0].previousDefaultContent).toBe('O assoalho pélvico participa de funções urinárias, intestinais e sexuais em diferentes corpos.');
    expect(sexuality[9].lessons[0].content).toMatch(/^PLANEJAMENTO DE AULAS EM SEXUALIDADE/);
    expect(sexuality[9].lessons[0].previousDefaultContent).toBe('O planejamento define objetivos, público, linguagem apropriada e fontes confiáveis.');
    expect(family[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Fundamentos do Aconselhamento', 'Conceitos e fundamentos do aconselhamento'),
    );
    expect(family[0].lessons[0].content).not.toBe(family[0].lessons[0].previousDefaultContent);
    expect(family[1].lessons[0].content).toMatch(/^ESTRUTURA E ORGANIZAÇÃO FAMILIAR/);
    expect(family[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Família e Relações Humanas', 'Estrutura e organização familiar'),
    );
    expect(family[2].lessons[0].content).toMatch(/^FUNDAMENTOS DA ORIENTAÇÃO FAMILIAR/);
    expect(family[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Aconselhamento Familiar', 'Fundamentos da orientação familiar'),
    );
    expect(family[3].lessons[0].content).toMatch(/^ETAPAS DO DESENVOLVIMENTO INFANTIL/);
    expect(family[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Infância, Adolescência e Desenvolvimento', 'Etapas do desenvolvimento infantil'),
    );
    expect(family[4].lessons[0].content).toMatch(/^FUNDAMENTOS DO ESTATUTO DA CRIANÇA E DO ADOLESCENTE/);
    expect(family[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Direitos da Criança e do Adolescente', 'Fundamentos do Estatuto da Criança e do Adolescente (ECA)'),
    );
    expect(family[5].lessons[0].content).toMatch(/^ORIGEM, NATUREZA E FINALIDADE DO CONSELHO TUTELAR/);
    expect(family[5].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Conselho Tutelar: Estrutura e Atribuições', 'Origem, natureza e finalidade do Conselho Tutelar'),
    );
    expect(family[6].lessons[0].content).toMatch(/^IDENTIFICAÇÃO DE SINAIS DE NEGLIGÊNCIA E ABANDONO/);
    expect(family[6].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Identificação e Atendimento de Situações de Violação de Direitos', 'Identificação de sinais de negligência e abandono'),
    );
    expect(family[7].lessons[0].content).toMatch(/^SISTEMA DE GARANTIA DOS DIREITOS/);
    expect(family[7].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Rede de Proteção e Políticas Públicas', 'Sistema de Garantia dos Direitos da Criança e do Adolescente'),
    );
    expect(family[8].lessons[0].content).toMatch(/^TÉCNICAS DE ESCUTA E ACOLHIMENTO/);
    expect(family[8].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Mediação, Comunicação e Acolhimento', 'Técnicas de escuta e acolhimento familiar'),
    );
    expect(family[9].lessons[0].content).toMatch(/^ORGANIZAÇÃO DO ATENDIMENTO/);
    expect(family[9].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('aconselhamento-familiar', 'Prática Profissional e Estudos de Caso', 'Organização do atendimento e acompanhamento familiar'),
    );
    // Aconselhamento familiar: os 10 módulos estão publicados.
    expect(courseWorkbookChapters('curso-inexistente')).toEqual([]);
  });

  it('respeita a estrutura de cada grade e mantém os textos prontos para alimentação posterior', () => {
    const professionalCourses = ['aconselhamento-familiar', 'cuidados-idosos', 'consultoria-teologica'];
    const educationalCourses = ['preparatorio-noivos-namorados', 'criacao-educacao-filhos', 'relacionamento-casais', 'sexualidade-conjugal', 'novos-relacionamentos'];
    for (const course of professionalCourses) {
      const chapters = courseWorkbookChapters(course);
      expect(chapters).toHaveLength(10);
      expect(chapters.flatMap((chapter) => chapter.lessons)).toHaveLength(50);
      expect(chapters.every((chapter) => chapter.lessons.length === 5)).toBe(true);
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.fallbackOnEmptyContent)).toBe(true);
      // Aulas ainda não publicadas mantêm o texto provisório (7 linhas); as
      // publicadas de aconselhamento-familiar (módulo 1) trazem o texto completo.
      const unpublished = chapters.flatMap((chapter) => chapter.lessons).filter((lesson) => !lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'));
      if (course === 'aconselhamento-familiar') {
        expect(chapters[0].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[1].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[2].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[3].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[4].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[5].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[6].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(chapters[7].lessons.every((lesson) => lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'))).toBe(true);
        expect(unpublished.every((lesson) => lesson.content.split('\n').length === 7)).toBe(true);
      } else {
        expect(unpublished.every((lesson) => lesson.content.split('\n').length === 7)).toBe(true);
      }
    }
    for (const course of educationalCourses) {
      const chapters = courseWorkbookChapters(course);
      expect(chapters).toHaveLength(5);
      expect(chapters.flatMap((chapter) => chapter.lessons)).toHaveLength(25);
      expect(chapters.every((chapter) => chapter.lessons.length === 5)).toBe(true);
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.fallbackOnEmptyContent)).toBe(true);
      // Aulas ainda não publicadas mantêm o texto provisório (7 linhas); as
      // publicadas (módulo 1 de preparatorio-noivos-namorados) trazem o texto completo.
      const unpublished = chapters.flatMap((chapter) => chapter.lessons).filter((lesson) => !lesson.content.includes('Prof. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano'));
      expect(unpublished.every((lesson) => lesson.content.split('\n').length === 7)).toBe(true);
    }
  });

  it('cadastra os cinco currículos educacionais com seus títulos oficiais de módulo', () => {
    const expected = {
      'preparatorio-noivos-namorados': ['O Início de uma História a Dois', 'Conhecendo um ao Outro em Profundidade', 'Sexualidade, Saúde e Transparência no Casamento', 'Finanças, Autonomia e Responsabilidades', 'Preparando a Construção de uma Vida em Comum'],
      'criacao-educacao-filhos': ['Compreendendo a Infância e o Desenvolvimento', 'Educação, Limites e Disciplina', 'Inteligência Emocional e Comportamento', 'Família, Sociedade e Formação de Valores', 'Preparando as Próximas Gerações'],
      'relacionamento-casais': ['A Dinâmica do Relacionamento', 'Comunicação e Conexão', 'Conflitos e Desafios Conjugais', 'Intimidade e Vida Compartilhada', 'Construindo um Relacionamento Duradouro'],
      'sexualidade-conjugal': ['Sexualidade, Identidade e Intimidade', 'Diferenças, Preferências e Compatibilidade Sexual', 'Vícios, Compulsões e Comportamentos de Risco', 'Dificuldades e Desafios da Vida Sexual', 'Construindo uma Intimidade Saudável'],
      'novos-relacionamentos': ['Três Caminhos, Um Novo Começo', 'Autoconfiança, Autoestima e Valorização Pessoal', 'Proteção Emocional e Reconhecimento de Manipulações', 'A Arte de Criar Vínculos e Influenciar Positivamente', 'Escolhas Conscientes e Construção de Novas Histórias'],
    };
    Object.entries(expected).forEach(([course, moduleTitles]) => {
      const chapters = courseWorkbookChapters(course);
      expect(chapters.map((chapter) => chapter.subtitle)).toEqual(moduleTitles);
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.title.startsWith('Aula '))).toBe(true);
    });
  });

  it('cadastra as grades recuperadas de Cuidados com Idosos e Consultoria Teológica', () => {
    const elderly = courseWorkbookChapters('cuidados-idosos');
    const theology = courseWorkbookChapters('consultoria-teologica');
    expect(elderly.map((chapter) => chapter.subtitle)).toEqual([
      'Fundamentos do Envelhecimento Humano', 'A Profissão de Cuidador de Idosos', 'Cuidados Básicos de Higiene e Conforto',
      'Alimentação e Nutrição da Pessoa Idosa', 'Mobilidade e Cuidados Físicos', 'Saúde e Acompanhamento do Idoso',
      'Saúde Mental e Cognição', 'Cuidados Especiais e Dependência', 'Família, Ambiente e Proteção', 'Prática Profissional do Cuidador',
    ]);
    expect(theology.map((chapter) => chapter.subtitle)).toEqual([
      'Fundamentos da Teologia', 'Bíblia e Interpretação Bíblica', 'História das Tradições Cristãs',
      'Doutrinas e Pensamento Teológico', 'Ética e Filosofia da Religião', 'Religião e Sociedade',
      'Aconselhamento e Orientação Teológica', 'Comunicação e Ensino Teológico',
      'Consultoria Teológica na Prática', 'Exercício Profissional e Desenvolvimento da Consultoria',
    ]);
    for (const chapters of [elderly, theology]) {
      expect(chapters.flatMap((chapter) => chapter.lessons)).toHaveLength(50);
      const lessons = chapters.flatMap((chapter) => chapter.lessons);
      expect(lessons.every((lesson) => lesson.fallbackOnEmptyContent)).toBe(true);
      expect(lessons.filter((lesson) => !lesson.content.includes('Prof. William')).every((lesson) => lesson.content.split('\n').length === 7)).toBe(true);
      expect(lessons.filter((lesson) => lesson.content.includes('Prof. William')).every((lesson) => lesson.content.split('\n').length > 7)).toBe(true);
      expect(lessons.every((lesson) => !/^Aula [1-5]$/.test(lesson.title))).toBe(true);
    }
    expect(elderly[0].lessons.map((lesson) => lesson.title)).toEqual([
      'Aula 1 — Conceitos e características do envelhecimento',
      'Aula 2 — Alterações físicas e fisiológicas na terceira idade',
      'Aula 3 — Alterações cognitivas e emocionais relacionadas à idade',
      'Aula 4 — Aspectos sociais e familiares do envelhecimento',
      'Aula 5 — Direitos, dignidade e valorização da pessoa idosa',
    ]);
    // Módulo 1 de cuidados-idosos publicado: texto completo e preservação do provisório.
    expect(elderly[0].lessons[0].content).toMatch(/^CONCEITOS E CARACTERÍSTICAS DO ENVELHECIMENTO/);
    expect(elderly[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Fundamentos do Envelhecimento Humano', 'Conceitos e características do envelhecimento'),
    );
    expect(elderly[1].lessons[0].content).toMatch(/^ATRIBUIÇÕES E RESPONSABILIDADES/);
    expect(elderly[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'A Profissão de Cuidador de Idosos', 'Atribuições e responsabilidades do cuidador'),
    );
    expect(elderly[2].lessons[0].content).toMatch(/^HIGIENE PESSOAL E CUIDADOS CORPORAIS/);
    expect(elderly[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Cuidados Básicos de Higiene e Conforto', 'Higiene pessoal e cuidados corporais'),
    );
    expect(elderly[3].lessons[0].content).toMatch(/^NECESSIDADES NUTRICIONAIS/);
    expect(elderly[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Alimentação e Nutrição da Pessoa Idosa', 'Necessidades nutricionais durante o envelhecimento'),
    );
    expect(elderly[4].lessons[0].content).toMatch(/^MOBILIDADE E LIMITAÇÕES FÍSICAS/);
    expect(elderly[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Mobilidade e Cuidados Físicos', 'Mobilidade e limitações físicas na terceira idade'),
    );
    expect(elderly[5].lessons[0].content).toMatch(/^PRINCIPAIS ALTERAÇÕES DE SAÚDE/);
    expect(elderly[5].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Saúde e Acompanhamento do Idoso', 'Principais alterações de saúde na terceira idade'),
    );
    expect(elderly[6].lessons[0].content).toMatch(/^SAÚDE EMOCIONAL E QUALIDADE DE VIDA/);
    expect(elderly[6].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Saúde Mental e Cognição', 'Saúde emocional e qualidade de vida na terceira idade'),
    );
    expect(elderly[7].lessons[0].content).toMatch(/^CUIDADOS COM IDOSOS COM LIMITAÇÕES FUNCIONAIS/);
    expect(elderly[7].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Cuidados Especiais e Dependência', 'Cuidados com idosos com limitações funcionais'),
    );
    expect(elderly[8].lessons[0].content).toMatch(/^RELAÇÃO ENTRE CUIDADOR, PESSOA IDOSA E FAMÍLIA/);
    expect(elderly[8].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Família, Ambiente e Proteção', 'Relação entre cuidador, pessoa idosa e família'),
    );
    expect(elderly[9].lessons[0].content).toMatch(/^ORGANIZAÇÃO DA ROTINA DE CUIDADOS/);
    expect(elderly[9].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('cuidados-idosos', 'Prática Profissional do Cuidador', 'Organização da rotina de cuidados'),
    );
    expect(theology[9].lessons.map((lesson) => lesson.title)).toEqual([
      'Aula 1 — Organização dos serviços de consultoria teológica',
      'Aula 2 — Atendimento individual e orientação institucional',
      'Aula 3 — Ética, confidencialidade e responsabilidade profissional',
      'Aula 4 — Elaboração de projetos e materiais de orientação',
      'Aula 5 — Avaliação de casos e planejamento de atuação profissional',
    ]);
  });

  it('tem apostila de teologia publicada (módulos 1-10)', () => {
    const theological = courseWorkbookChapters('consultoria-teologica');
    expect(theological[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('consultoria-teologica', 'Fundamentos da Teologia', 'Conceito, origem e desenvolvimento da Teologia'),
    );
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[0].lessons[0].content).toMatch(/^CONCEITO, ORIGEM E DESENVOLVIMENTO DA TEOLOGIA/);
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[1].lessons[0].content).toMatch(/^FORMAÇÃO HISTÓRICA E ORGANIZAÇÃO DA BÍBLIA/);
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[2].lessons[0].content).toMatch(/^ORIGEM E EXPANSÃO DO CRISTIANISMO/);
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[3].lessons[0].content).toMatch(/^DOUTRINA DE DEUS E ATRIBUTOS DIVINOS/);
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[4].lessons[0].content).toMatch(/^FUNDAMENTOS DA ÉTICA RELIGIOSA/);
    // Módulo 6 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[5].lessons[0].content).toMatch(/^SOCIOLOGIA DA RELIGIÃO/);
    // Módulo 7 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[6].lessons[0].content).toMatch(/^FUNDAMENTOS DO ACONSELHAMENTO PASTORAL/);
    // Módulo 8 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[7].lessons[0].content).toMatch(/^FUNDAMENTOS DA COMUNICAÇÃO RELIGIOSA/);
    // Módulo 9 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[8].lessons[0].content).toMatch(/^IDENTIFICAÇÃO DAS NECESSIDADES DO PÚBLICO ATENDIDO/);
    // Módulo 10 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(theological[9].lessons[0].content).toMatch(/^ORGANIZAÇÃO DOS SERVIÇOS DE CONSULTORIA TEOLÓGICA/);
    expect(theological[9].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('consultoria-teologica', 'Exercício Profissional e Desenvolvimento da Consultoria', 'Organização dos serviços de consultoria teológica'),
    );
  });

  it('preenche os módulos publicados de preparatorio-noivos-namorados e mantém o starter como previousDefaultContent', () => {
    const chapters = courseWorkbookChapters('preparatorio-noivos-namorados');
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[0].lessons[0].content).toMatch(/^O SIGNIFICADO DE CONSTRUIR UMA VIDA A DOIS/);
    expect(chapters[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('preparatorio-noivos-namorados', 'O Início de uma História a Dois', 'O significado de construir uma vida a dois'),
    );
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[1].lessons[0].content).toMatch(/^PERSONALIDADES, VALORES E PRINCÍPIOS INDIVIDUAIS/);
    expect(chapters[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('preparatorio-noivos-namorados', 'Conhecendo um ao Outro em Profundidade', 'Personalidades, valores e princípios individuais'),
    );
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[2].lessons[0].content).toMatch(/^SEXUALIDADE, DESEJOS, EXPECTATIVAS E COMPATIBILIDADE CONJUGAL/);
    expect(chapters[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('preparatorio-noivos-namorados', 'Sexualidade, Saúde e Transparência no Casamento', 'Sexualidade, desejos, expectativas e compatibilidade conjugal'),
    );
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[3].lessons[0].content).toMatch(/^EDUCAÇÃO FINANCEIRA E ORGANIZAÇÃO DO ORÇAMENTO FAMILIAR/);
    expect(chapters[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('preparatorio-noivos-namorados', 'Finanças, Autonomia e Responsabilidades', 'Educação financeira e organização do orçamento familiar'),
    );
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[4].lessons[0].content).toMatch(/^O CASAMENTO COMO COMPROMISSO E CONSTRUÇÃO COTIDIANA/);
    expect(chapters[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('preparatorio-noivos-namorados', 'Preparando a Construção de uma Vida em Comum', 'O casamento como compromisso e construção cotidiana'),
    );
  });

  it('preenche os módulos publicados de criacao-educacao-filhos e mantém o starter como previousDefaultContent', () => {
    const chapters = courseWorkbookChapters('criacao-educacao-filhos');
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[0].lessons[0].content).toMatch(/^AS ETAPAS DO DESENVOLVIMENTO INFANTIL/);
    expect(chapters[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('criacao-educacao-filhos', 'Compreendendo a Infância e o Desenvolvimento', 'As etapas do desenvolvimento infantil'),
    );
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[1].lessons[0].content).toMatch(/^EDUCAÇÃO FAMILIAR E RESPONSABILIDADE DOS PAIS/);
    expect(chapters[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('criacao-educacao-filhos', 'Educação, Limites e Disciplina', 'Educação familiar e responsabilidade dos pais'),
    );
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[2].lessons[0].content).toMatch(/^COMPREENDENDO AS EMOÇÕES INFANTIS/);
    expect(chapters[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('criacao-educacao-filhos', 'Inteligência Emocional e Comportamento', 'Compreendendo as emoções infantis'),
    );
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[3].lessons[0].content).toMatch(/^A INFLUÊNCIA DOS PAIS NA FORMAÇÃO DOS FILHOS/);
    expect(chapters[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('criacao-educacao-filhos', 'Família, Sociedade e Formação de Valores', 'A influência dos pais na formação dos filhos'),
    );
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[4].lessons[0].content).toMatch(/^EDUCAÇÃO PARA A AUTONOMIA E INDEPENDÊNCIA/);
    expect(chapters[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('criacao-educacao-filhos', 'Preparando as Próximas Gerações', 'Educação para a autonomia e independência'),
    );
  });

  it('preenche os módulos publicados de relacionamento-casais e mantém o starter como previousDefaultContent', () => {
    const chapters = courseWorkbookChapters('relacionamento-casais');
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[0].lessons[0].content).toMatch(/^A CONSTRUÇÃO DA IDENTIDADE CONJUGAL/);
    expect(chapters[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('relacionamento-casais', 'A Dinâmica do Relacionamento', 'A construção da identidade conjugal'),
    );
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[1].lessons[0].content).toMatch(/^A IMPORTÂNCIA DA COMUNICAÇÃO NO CASAL/);
    expect(chapters[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('relacionamento-casais', 'Comunicação e Conexão', 'A importância da comunicação no casal'),
    );
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[2].lessons[0].content).toMatch(/^PRINCIPAIS CAUSAS DOS CONFLITOS CONJUGAIS/);
    expect(chapters[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('relacionamento-casais', 'Conflitos e Desafios Conjugais', 'Principais causas dos conflitos conjugais'),
    );
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[3].lessons[0].content).toMatch(/^AFETIVIDADE E INTIMIDADE NO RELACIONAMENTO/);
    expect(chapters[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('relacionamento-casais', 'Intimidade e Vida Compartilhada', 'Afetividade e intimidade no relacionamento'),
    );
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[4].lessons[0].content).toMatch(/^AMOR, COMPROMISSO E MATURIDADE/);
    expect(chapters[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('relacionamento-casais', 'Construindo um Relacionamento Duradouro', 'Amor, compromisso e maturidade'),
    );
  });

  it('preenche os módulos publicados de sexualidade-conjugal e mantém o starter como previousDefaultContent', () => {
    const chapters = courseWorkbookChapters('sexualidade-conjugal');
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[0].lessons[0].content).toMatch(/^FUNDAMENTOS DA SEXUALIDADE HUMANA E CONJUGAL/);
    expect(chapters[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('sexualidade-conjugal', 'Sexualidade, Identidade e Intimidade', 'Fundamentos da sexualidade humana e conjugal'),
    );
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[1].lessons[0].content).toMatch(/^DIFERENÇAS INDIVIDUAIS NO DESEJO E NA SATISFAÇÃO SEXUAL/);
    expect(chapters[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('sexualidade-conjugal', 'Diferenças, Preferências e Compatibilidade Sexual', 'Diferenças individuais no desejo e na satisfação sexual'),
    );
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[2].lessons[0].content).toMatch(/^COMPREENENDO COMPORTAMENTOS SEXUAIS COMPULSIVOS E SUAS CONSEQUÊNCIAS/);
    expect(chapters[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('sexualidade-conjugal', 'Vícios, Compulsões e Comportamentos de Risco', 'Compreendendo comportamentos sexuais compulsivos e suas consequências'),
    );
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[3].lessons[0].content).toMatch(/^REDUÇÃO DO DESEJO E SUAS POSSÍVEIS CAUSAS/);
    expect(chapters[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('sexualidade-conjugal', 'Dificuldades e Desafios da Vida Sexual', 'Redução do desejo e suas possíveis causas'),
    );
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[4].lessons[0].content).toMatch(/^CONFIANÇA, SEGURANÇA E RECIPROCIDADE NA VIDA SEXUAL/);
    expect(chapters[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('sexualidade-conjugal', 'Construindo uma Intimidade Saudável', 'Confiança, segurança e reciprocidade na vida sexual'),
    );
  });

  it('preenche os módulos publicados de novos-relacionamentos e mantém o starter como previousDefaultContent', () => {
    const chapters = courseWorkbookChapters('novos-relacionamentos');
    // Módulo 1 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[0].lessons[0].content).toMatch(/^SOLTEIROS: AUTOCONHECIMENTO, EXPECTATIVAS E PREPARAÇÃO PARA NOVAS EXPERIÊNCIAS AFETIVAS/);
    expect(chapters[0].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('novos-relacionamentos', 'Três Caminhos, Um Novo Começo', 'Solteiros: autoconhecimento, expectativas e preparação para novas experiências afetivas'),
    );
    // Módulo 2 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[1].lessons[0].content).toMatch(/^DESENVOLVENDO AUTOCONFIANÇA INDEPENDENTEMENTE DA APARÊNCIA FÍSICA/);
    expect(chapters[1].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('novos-relacionamentos', 'Autoconfiança, Autoestima e Valorização Pessoal', 'Desenvolvendo autoconfiança independentemente da aparência física'),
    );
    // Módulo 3 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[2].lessons[0].content).toMatch(/^VULNERABILIDADE EMOCIONAL E PESSOAS QUE SE APROVEITAM DELA/);
    expect(chapters[2].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('novos-relacionamentos', 'Proteção Emocional e Reconhecimento de Manipulações', 'Vulnerabilidade emocional e pessoas que se aproveitam dela'),
    );
    // Módulo 4 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[3].lessons[0].content).toMatch(/^COMUNICAÇÃO, LINGUAGEM CORPORAL E APRESENTAÇÃO PESSOAL/);
    expect(chapters[3].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('novos-relacionamentos', 'A Arte de Criar Vínculos e Influenciar Positivamente', 'Comunicação, linguagem corporal e apresentação pessoal'),
    );
    // Módulo 5 preenchido: título da aula 1 em maiúsculas no WR-EDU header.
    expect(chapters[4].lessons[0].content).toMatch(/^IDENTIFICANDO COMPATIBILIDADE, VALORES E OBJETIVOS DE VIDA/);
    expect(chapters[4].lessons[0].previousDefaultContent).toBe(
      createLessonStarterContent('novos-relacionamentos', 'Escolhas Conscientes e Construção de Novas Histórias', 'Identificando compatibilidade, valores e objetivos de vida'),
    );
  });
});