// Arte exclusiva de certificado por curso (frente), no padrão visual do
// certificado oficial do TCC: moldura institucional azul-marinho/dourada,
// centro limpo para o texto e quadrado vazio no canto inferior direito (QR).
// Curso sem arte própria aqui usa o template salvo ou a arte oficial —
// nunca a arte de outro curso. Novas artes entram neste mapa ao serem geradas.
const CERTIFICATE_ART = {
  'psicanalise': '/certificates/psicanalise.jpg',
  'sexologia': '/certificates/sexologia.jpg',
  'aconselhamento-familiar': '/certificates/aconselhamento-familiar.jpg',
  'cuidados-idosos': '/certificates/cuidados-idosos.jpg',
  'consultoria-teologica': '/certificates/consultoria-teologica.jpg',
  'preparatorio-noivos-namorados': '/certificates/preparatorio-noivos-namorados.jpg',
  'criacao-educacao-filhos': '/certificates/criacao-educacao-filhos.jpg',
  'relacionamento-casais': '/certificates/relacionamento-casais.jpg',
  'sexualidade-conjugal': '/certificates/sexualidade-conjugal.jpg',
  'novos-relacionamentos': '/certificates/novos-relacionamentos.jpg',
  'terapia-trg': '/certificates/terapia-trg.jpg',
  'logoterapia': '/certificates/logoterapia.jpg',
  'hipnoterapia-mentalista': '/certificates/hipnoterapia-mentalista.jpg',
  'contacao-terapeutica': '/certificates/contacao-terapeutica.jpg',
  'terapia-dialitica': '/certificates/terapia-dialitica.jpg',
  'terapia-aceitacao-compromisso': '/certificates/terapia-aceitacao-compromisso.jpg',
  'analise-comportamento-aplicada': '/certificates/analise-comportamento-aplicada.jpg',
  'mindfulness-regulacao-emocional': '/certificates/mindfulness-regulacao-emocional.jpg',
  'neurociencia-comportamental': '/certificates/neurociencia-comportamental.jpg',
  'falar-em-publico': '/certificates/falar-em-publico.jpg',
  'financas-familia': '/certificates/financas-familia.jpg',
  'autoestima-autoimagem': '/certificates/autoestima-autoimagem.jpg',
  'gestao-emocional-estresse': '/certificates/gestao-emocional-estresse.jpg',
  'habitos-produtividade': '/certificates/habitos-produtividade.jpg',
  'comunicacao-assertiva': '/certificates/comunicacao-assertiva.jpg',
  'tecnicas-estudo-aprendizagem': '/certificates/tecnicas-estudo-aprendizagem.jpg',
  'sono-qualidade-vida': '/certificates/sono-qualidade-vida.jpg',
  'lideranca-equipes': '/certificates/lideranca-equipes.jpg',
  'criatividade-solucao-problemas': '/certificates/criatividade-solucao-problemas.jpg',
};

export function certificateArtForCourse(course) {
  const key = String(course || '').trim().toLowerCase();
  return CERTIFICATE_ART[key];
}
