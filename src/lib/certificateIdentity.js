// Identidade visual dos certificados — fonte única de verdade.
//
// Cada curso do portal (PORTAL_COURSES) tem um certificado próprio no Canva,
// com duas camadas de identidade:
//   1. WR-EDU Instituto de Desenvolvimento Humano — entidade emissora
//      (azul-marinho + dourado, nome legal, CNPJ e coordenador);
//   2. identidade do curso — cor do tema do portal, lema (tagline), motivo
//      visual da arte e textos oficiais de conclusão.
//
// Os designs do Canva ficam na pasta CANVA_FOLDER e cada curso aponta para o
// seu design/asset em CANVA_LINKS_BY_COURSE. A conta Canva conectada não tem
// brand templates/autofill (recurso Enterprise), então o vínculo é por design:
// o site renderiza o certificado (HTML/CSS -> PDF/PNG em alta resolução) com a
// mesma identidade, e o design no Canva é a arte-mãe editável de cada curso.
//
// Ao editar um design no Canva e criar/valclonar outro, atualize o designId
// do curso abaixo (ou informe o novo vínculo no painel administrativo, que fica
// salvo no navegador pelo registro `wr_cert_canva_links`).
import { PORTAL_COURSES } from '@/components/courses/portalCourses';
import { BRAND_CNPJ, BRAND_LEGAL_NAME, BRAND_DOCUMENT_LINE } from '@/lib/brand';
import { certificateArtForCourse } from '@/lib/certificateArt';

export const WR_ENTITY = {
  shortName: 'WR-EDU',
  name: BRAND_LEGAL_NAME,
  cnpj: BRAND_CNPJ,
  documentLine: BRAND_DOCUMENT_LINE,
  coordinator: 'William Ribeiro S.',
  tagline: 'Educação que forma, transforma e certifica',
  colors: { navy: '#1a2d5a', gold: '#c9a227', goldDark: '#866f27' },
};

/** Fundo oficial histórico usado pelo TCC (curso sem JPG próprio em /certificates). */
export const TCC_OFFICIAL_CERT_BG =
  'https://media.base44.com/images/public/69f55577840a3c93cee191be/c2484fbeb_certificado-concluso_OFICIAL.png';

/** Pasta no Canva onde ficam os 30 designs de certificado (um por curso). */
export const CANVA_FOLDER = {
  id: 'FAHfLopxBds',
  name: 'WR EduConnect — Certificados por Curso',
  url: 'https://www.canva.com/folders/FAHfLopxBds',
};

/**
 * Vínculo Canva por curso — designId/assetId gerados na conta Canva conectada.
 * `designId` vazio = arte já existe no site, mas o design ainda não foi criado
 * no Canva (o painel administrativo mostra o status "pendente").
 */
export const CANVA_LINKS_BY_COURSE = {
  tcc: { assetId: 'MAHfLvVueQ8', designId: 'DAHfLixSI1g' },
  'aconselhamento-familiar': { assetId: 'MAHfLgSi7kM', designId: 'DAHfLZn0pXU' },
  psicanalise: { assetId: 'MAHfLsMDOEk', designId: 'DAHfLlUed0w' },
  sexologia: { assetId: 'MAHfLuuMYrA', designId: 'DAHfLmRiygY' },
  'cuidados-idosos': { assetId: 'MAHfLqI9pj4', designId: 'DAHfLkwSwy8' },
  'consultoria-teologica': { assetId: 'MAHfLrdSIDc', designId: 'DAHfLsIdeK8' },
  'preparatorio-noivos-namorados': { assetId: 'MAHfLtPc5Rw', designId: 'DAHfLofDnA4' },
  'criacao-educacao-filhos': { assetId: 'MAHfLjTigCE', designId: 'DAHfLsmzGEY' },
  'relacionamento-casais': { assetId: 'MAHfLjypgAo', designId: 'DAHfLgNEXqk' },
  'sexualidade-conjugal': { assetId: 'MAHfLplUzdM', designId: 'DAHfLoVUTqg' },
  'novos-relacionamentos': { assetId: 'MAHfLiFqO8M', designId: 'DAHfLqIr6Qo' },
  'terapia-trg': { assetId: 'MAHfLsiojKc', designId: 'DAHfLjQPndM' },
  logoterapia: { assetId: 'MAHfLhhjVic', designId: 'DAHfLkq3Ebs' },
  'hipnoterapia-mentalista': { assetId: 'MAHfLuBlTOE', designId: 'DAHfLhO31xo' },
  'contacao-terapeutica': { assetId: 'MAHfLlatHgU', designId: 'DAHfLm3Ep1M' },
  'terapia-dialitica': { assetId: 'MAHfLlRRQoc', designId: 'DAHfLthszTc' },
  'terapia-aceitacao-compromisso': { assetId: 'MAHfLkA5LJo', designId: 'DAHfLn-FiwQ' },
  'analise-comportamento-aplicada': { assetId: 'MAHfLnmvzIs', designId: 'DAHfLim5w4w' },
  'mindfulness-regulacao-emocional': { assetId: 'MAHfLmGfQvQ', designId: 'DAHfLmoXOh0' },
  'neurociencia-comportamental': { assetId: 'MAHfLiO4Xfs', designId: 'DAHfLkLKSL0' },
  'falar-em-publico': { assetId: 'MAHfLh7UQfk', designId: 'DAHfLlEdtNw' },
  'financas-familia': { assetId: 'MAHfLp5gPAI', designId: 'DAHfLpvromg' },
  'autoestima-autoimagem': { assetId: 'MAHfLrSWoKs', designId: 'DAHfLuvXYt0' },
  'gestao-emocional-estresse': { assetId: 'MAHfLscGbSQ', designId: 'DAHfLoVOBxc' },
  'habitos-produtividade': { assetId: 'MAHfLtfh9b8', designId: 'DAHfLqcgwcU' },
  'comunicacao-assertiva': { assetId: 'MAHfLk6niKs', designId: 'DAHfLk6yfaI' },
  'tecnicas-estudo-aprendizagem': { assetId: 'MAHfLnyR0X4', designId: 'DAHfLsJAcUc' },
  'sono-qualidade-vida': { assetId: 'MAHfLtyP0t0', designId: 'DAHfLlCI0cU' },
  'lideranca-equipes': { assetId: 'MAHfLjeJYws', designId: 'DAHfLoTGPL4' },
  'criatividade-solucao-problemas': { assetId: 'MAHfLqgUGrM', designId: 'DAHfLiWcmoY' },
};

// Cor do tema do curso (src/index.css --course-*) convertida de HSL:
// `accent` = cor viva do portal; `print` = mesma matiz escurecida para
// legibilidade impressa sobre o papel marfim do certificado.
const IDENTITY_DETAILS_BY_SLUG = {
  tcc: { accent: '#d3b969', print: '#866f27', tagline: 'Ciência do comportamento e mudança de condutas', motif: 'Circuito de aprendizagem e círculos de reforçamento' },
  'aconselhamento-familiar': { accent: '#70cdab', print: '#2d8062', tagline: 'Acolhimento, mediação e proteção da família', motif: 'Símbolos de lar e mãos que acolhem' },
  psicanalise: { accent: '#c09fef', print: '#4c1895', tagline: 'Escuta clínica, inconsciente e interpretação', motif: 'Divã psicanalítico e ondas do inconsciente' },
  sexologia: { accent: '#ed9bb7', print: '#931a42', tagline: 'Sexualidade humana com ciência, ética e respeito', motif: 'Formas entrelaçadas de intimidade e cuidado' },
  'cuidados-idosos': { accent: '#72caa5', print: '#307e5d', tagline: 'Cuidado à pessoa idosa com técnica e dignidade', motif: 'Mãos, proximidade e flores serenas' },
  'consultoria-teologica': { accent: '#c09fef', print: '#4c1895', tagline: 'Fundamentos teológicos e escuta consultiva', motif: 'Livro aberto, luz e colunas clássicas' },
  'preparatorio-noivos-namorados': { accent: '#df9968', print: '#8f4d1e', tagline: 'Consciência e diálogo para construir o casamento', motif: 'Alianças e dois caminhos que se encontram' },
  'criacao-educacao-filhos': { accent: '#7bbcea', print: '#186195', tagline: 'Afeto, limites e desenvolvimento em cada fase', motif: 'Broto que cresce e mãos que guiam' },
  'relacionamento-casais': { accent: '#e28da2', print: '#8b233d', tagline: 'Comunicação, confiança e renovação do vínculo', motif: 'Dois círculos que se entrelaçam' },
  'sexualidade-conjugal': { accent: '#e08fc5', print: '#882567', tagline: 'Intimidade conjugal com respeito e diálogo', motif: 'Flores discretas e formas suaves entrelaçadas' },
  'novos-relacionamentos': { accent: '#e7bd6a', print: '#956c18', tagline: 'Recomeços afetivos com maturidade e segurança', motif: 'Horizonte ao amanhecer e caminhos novos' },
  'terapia-trg': { accent: '#78ade2', print: '#1e578f', tagline: 'Reprocessamento generativo e cuidado em trauma', motif: 'Espirais de memória sendo reorganizadas' },
  logoterapia: { accent: '#cb90df', print: '#6f2786', tagline: 'Sentido, valores e responsabilidade humana', motif: 'Bússola e horizonte de sentido' },
  'hipnoterapia-mentalista': { accent: '#a385e0', print: '#45238b', tagline: 'Sugestão, atenção e ética na hipnose clínica', motif: 'Espiral hipnótica e onda mental' },
  'contacao-terapeutica': { accent: '#e79a74', print: '#93421a', tagline: 'Narrativas que cuidam, educam e desenvolvem', motif: 'Livro aberto e histórias que se desdobram' },
  'terapia-dialitica': { accent: '#70c9db', print: '#23798b', tagline: 'Regulação emocional e vida que vale a pena ser vivida', motif: 'Ondas em equilíbrio dialético' },
  'terapia-aceitacao-compromisso': { accent: '#69d3c2', print: '#278676', tagline: 'Aceitação, valores e ação comprometida', motif: 'Ramos flexíveis ao vento e caminhos com valores' },
  'analise-comportamento-aplicada': { accent: '#72ca81', print: '#307e3d', tagline: 'Análise funcional e intervenção baseada em evidências', motif: 'Nós de rede e elos de aprendizagem' },
  'mindfulness-regulacao-emocional': { accent: '#77c59e', print: '#347957', tagline: 'Atenção plena e equilíbrio emocional', motif: 'Flor de lótus e círculos de respiração' },
  'neurociencia-comportamental': { accent: '#8999e6', print: '#1e318f', tagline: 'Cérebro, aprendizagem, memória e decisão', motif: 'Rede neural e sinapses luminosas' },
  'falar-em-publico': { accent: '#e87d86', print: '#931a24', tagline: 'Clareza, presença e segurança ao falar', motif: 'Microfone e ondas sonoras da voz' },
  'financas-familia': { accent: '#e2c05a', print: '#93751a', tagline: 'Orçamento, planejamento e segurança financeira', motif: 'Gráfico ascendente e equilíbrio financeiro' },
  'autoestima-autoimagem': { accent: '#e689c7', print: '#8f1e69', tagline: 'Autoconhecimento, autocompaixão e autocuidado', motif: 'Espelho sereno e flor que desabrocha' },
  'gestao-emocional-estresse': { accent: '#74c0e7', print: '#1a6b93', tagline: 'Reparação de vínculos e limites saudáveis', motif: 'Dois caminhos que voltam a se encontrar' },
  'habitos-produtividade': { accent: '#e49b67', print: '#934d1a', tagline: 'Influência ética, escuta e comunicação clara', motif: 'Círculos de influência em expansão' },
  'comunicacao-assertiva': { accent: '#c68de2', print: '#68238b', tagline: 'Falar com clareza e respeito, ouvir com atenção', motif: 'Balões de diálogo em equilíbrio' },
  'tecnicas-estudo-aprendizagem': { accent: '#81aae4', print: '#1e4d8f', tagline: 'Leitura de expressões, gestos e sinais do corpo', motif: 'Rosto em linhas e gestos observados' },
  'sono-qualidade-vida': { accent: '#9d90df', print: '#372786', tagline: 'Envelhecimento com paz, sentido e autonomia', motif: 'Horizonte sereno e folhas ao entardecer' },
  'lideranca-equipes': { accent: '#6ecf96', print: '#2b824f', tagline: 'Liderança, colaboração e cuidado com pessoas', motif: 'Flechas que sobem e equipe em círculo' },
  'criatividade-solucao-problemas': { accent: '#e689e6', print: '#8f1e8f', tagline: 'Gentileza, presença e autoestima', motif: 'Flor que desabrocha e luz própria' },
};

export const DIVISION_LABELS = {
  profissionalizantes: 'Curso Profissionalizante',
  educacionais: 'Curso Educacional',
};

// Textos oficiais já emitidos para os três cursos originais do gerador —
// preservados para não alterar certificados existentes.
const LEGACY_TEXTS = {
  tcc: {
    courseName: 'Formação Profissional em Terapia Comportamental',
    bodyText: 'concluiu com êxito o curso de Formação Profissional em Terapia Comportamental, cumprindo todos os requisitos pedagógicos, avaliações e carga horária estabelecidos pela instituição.',
  },
  psicanalise: {
    courseName: 'Formação Profissional em Psicanálise Freudiana',
    bodyText: 'concluiu com êxito o curso de Formação Profissional em Psicanálise Freudiana, cumprindo todos os requisitos pedagógicos, avaliações e carga horária estabelecidos pela instituição.',
  },
  sexologia: {
    courseName: 'Formação Profissional em Sexologia Integrativa',
    bodyText: 'concluiu com êxito o curso de Formação Profissional em Sexologia Integrativa, cumprindo todos os requisitos pedagógicos, avaliações e carga horária estabelecidos pela instituição.',
  },
};

export function canvaDesignUrl(designId, mode = 'view') {
  const id = String(designId || '').trim();
  if (!id) return '';
  return `https://www.canva.com/design/${id}/${mode === 'edit' ? 'edit' : 'view'}`;
}

/** Aceita ID puro ou URL do Canva (design/ID/view, api/design/..., etc.). */
export function normalizeCanvaInput(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const match = raw.match(/design\/([A-Za-z0-9_-]+)/);
  if (match) return match[1];
  return /^[\w-]+$/.test(raw) ? raw : '';
}

function buildIdentity(course) {
  const slug = course.id;
  const details = IDENTITY_DETAILS_BY_SLUG[slug] || {
    accent: WR_ENTITY.colors.gold, print: WR_ENTITY.colors.goldDark,
    tagline: course.qualification || course.title, motif: '',
  };
  const link = CANVA_LINKS_BY_COURSE[slug] || {};
  const designId = link.designId || '';
  return {
    slug,
    title: course.title,
    qualification: course.qualification || course.title,
    division: course.division || '',
    divisionLabel: DIVISION_LABELS[course.division] || course.division || '',
    theme: course.theme || '',
    icon: course.icon || null,
    tagline: details.tagline,
    motif: details.motif,
    colors: {
      accent: details.accent,
      print: details.print,
      navy: WR_ENTITY.colors.navy,
      gold: WR_ENTITY.colors.gold,
    },
    art: certificateArtForCourse(slug) || (slug === 'tcc' ? TCC_OFFICIAL_CERT_BG : ''),
    canva: {
      designId,
      assetId: link.assetId || '',
      folderId: CANVA_FOLDER.id,
      viewUrl: canvaDesignUrl(designId, 'view'),
      editUrl: canvaDesignUrl(designId, 'edit'),
      status: designId ? 'linked' : 'pending',
    },
  };
}

export const CERTIFICATE_IDENTITIES = PORTAL_COURSES.map(buildIdentity);

function normalizeKey(value) {
  return String(value || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .trim().toLowerCase();
}

/**
 * Resolve a identidade por slug, título ou qualificação (nomes de curso
 * antigos salvos em registros também encontram o curso atual).
 */
export function getCertificateIdentity(courseOrName) {
  const key = normalizeKey(courseOrName);
  if (!key) return null;
  // Registros antigos trazem o nome oficial legado do curso (ex.:
  // "Formação Profissional em Psicanálise Freudiana") em vez do slug.
  const legacySlug = Object.entries(LEGACY_TEXTS)
    .find(([, texts]) => normalizeKey(texts.courseName) === key)?.[0];
  if (legacySlug) {
    return CERTIFICATE_IDENTITIES.find((identity) => identity.slug === legacySlug) || null;
  }
  return CERTIFICATE_IDENTITIES.find((identity) =>
    normalizeKey(identity.slug) === key
    || normalizeKey(identity.title) === key
    || normalizeKey(identity.qualification) === key
  ) || null;
}

export function getDefaultCertificateIdentity() {
  return CERTIFICATE_IDENTITIES.find((identity) => identity.slug === 'tcc') || CERTIFICATE_IDENTITIES[0] || null;
}

export function listCertificateIdentities() {
  return CERTIFICATE_IDENTITIES;
}

/** Textos oficiais (nome do curso + corpo) para preencher o gerador. */
export function buildCertificateTexts(courseOrName) {
  const identity = getCertificateIdentity(courseOrName);
  if (!identity) return null;
  const legacy = LEGACY_TEXTS[identity.slug];
  if (legacy) {
    return {
      ...legacy,
      gratificationText: 'É com imensa satisfação que certificamos que',
    };
  }
  const label = identity.qualification && normalizeKey(identity.qualification) !== normalizeKey(identity.title)
    ? `${identity.title} — ${identity.qualification}`
    : identity.title;
  return {
    courseName: identity.qualification,
    gratificationText: 'É com imensa satisfação que certificamos que',
    bodyText: `concluiu com êxito o ${label}, cumprindo todos os requisitos pedagógicos, avaliações e carga horária estabelecidos pela instituição.`,
  };
}

/** Mescla o vínculo padrão do código com o vínculo salvo no painel (navegador). */
export function resolveCanvaLink(identity, overrides = {}) {
  if (!identity) return { designId: '', assetId: '', folderId: CANVA_FOLDER.id, viewUrl: '', editUrl: '', status: 'pending' };
  const overrideId = normalizeCanvaInput(overrides?.[identity.slug]?.designId || overrides?.[identity.slug] || '');
  const designId = overrideId || identity.canva.designId || '';
  return {
    ...identity.canva,
    designId,
    viewUrl: overrides?.[identity.slug]?.url || canvaDesignUrl(designId, 'view'),
    editUrl: canvaDesignUrl(designId, 'edit'),
    status: designId ? 'linked' : 'pending',
  };
}
