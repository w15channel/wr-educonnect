import { describe, expect, it } from 'vitest';
import { parseLesson } from '@/lib/apostilaStructure';
import courseWorkbookChapters from './courseWorkbookChapters.js';
import psychoanalysisCurriculum, { legacyPsychoanalysisCurriculum } from './psychoanalysisCurriculum.js';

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
    expect(family[0].lessons[0].content.split('\n')).toHaveLength(7);
    expect(family[0].lessons[0].fallbackOnEmptyContent).toBe(true);
    expect(sexuality[0].lessons[0].content).toBe('A sexualidade envolve dimensões biológicas, psicológicas, relacionais, culturais e sociais ao longo da vida.');
    expect(family[0].lessons[0]).not.toHaveProperty('previousDefaultContent');
    expect(sexuality[0].lessons[0]).not.toHaveProperty('previousDefaultContent');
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
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.content.split('\n').length === 7 && lesson.fallbackOnEmptyContent)).toBe(true);
    }
    for (const course of educationalCourses) {
      const chapters = courseWorkbookChapters(course);
      expect(chapters).toHaveLength(5);
      expect(chapters.flatMap((chapter) => chapter.lessons)).toHaveLength(25);
      expect(chapters.every((chapter) => chapter.lessons.length === 5)).toBe(true);
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.content.split('\n').length === 7 && lesson.fallbackOnEmptyContent)).toBe(true);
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
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => lesson.content.split('\n').length === 7 && lesson.fallbackOnEmptyContent)).toBe(true);
      expect(chapters.flatMap((chapter) => chapter.lessons).every((lesson) => !/^Aula [1-5]$/.test(lesson.title))).toBe(true);
    }
    expect(elderly[0].lessons.map((lesson) => lesson.title)).toEqual([
      'Aula 1 — Conceitos e características do envelhecimento',
      'Aula 2 — Alterações físicas e fisiológicas na terceira idade',
      'Aula 3 — Alterações cognitivas e emocionais relacionadas à idade',
      'Aula 4 — Aspectos sociais e familiares do envelhecimento',
      'Aula 5 — Direitos, dignidade e valorização da pessoa idosa',
    ]);
    expect(theology[9].lessons.map((lesson) => lesson.title)).toEqual([
      'Aula 1 — Organização dos serviços de consultoria teológica',
      'Aula 2 — Atendimento individual e orientação institucional',
      'Aula 3 — Ética, confidencialidade e responsabilidade profissional',
      'Aula 4 — Elaboração de projetos e materiais de orientação',
      'Aula 5 — Avaliação de casos e planejamento de atuação profissional',
    ]);
  });
});