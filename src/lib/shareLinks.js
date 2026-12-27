export const SITE_ORIGIN = 'https://wr-edu.base44.app';

export const OFFER_SHARE_TEXT = 'Promoção por tempo limitado: mais de 30 cursos por R$ 50/mês na WR-EDU. Uma assinatura, todos os cursos liberados.';
export const SITE_SHARE_TEXT = 'Conheça a WR-EDU: mais de 30 cursos de desenvolvimento humano e formação profissional por R$ 50/mês.';

export function absoluteUrl(path = '/') {
  const base = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : SITE_ORIGIN;
  return `${base}${path}`;
}

export function buildShareTargets(url, text) {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  return {
    whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
  };
}