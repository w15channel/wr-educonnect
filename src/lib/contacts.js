// ──────────────────────────────────────────────────────────────────────────
// Centralização de contatos e links institucionais do WR-EDU.
//
// Quando um número, perfil ou link mudar, altere SOMENTE este arquivo:
// todas as páginas públicas e internas passam a refletir a mudança.
//
// Nota: a chave Pix usada pela Luna (src/lib/lunaTuition.js) é um payload
// codificado e permanece no módulo dela, fora deste escopo.
// ──────────────────────────────────────────────────────────────────────────

export const WHATSAPP_NUMBER = '5541992531598'; // 55 (Brasil) + 41 (DDD) + número
export const WHATSAPP_DISPLAY = '4199253-1598'; // Formato usado nos textos exibidos

/** Monta um link wa.me, com texto pré-preenchido opcional. */
export const buildWhatsAppLink = (text = '') =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

/** Mensagem padrão dos botões de contato do site público. */
export const WHATSAPP_DEFAULT_MESSAGE = 'Olá! Vim pelo site e gostaria de saber mais sobre as formações.';

// ── Instagram ─────────────────────────────────────────────────────────────
export const INSTAGRAM_HANDLE = '@wrterapia';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/wrterapia';
export const SOCIAL_REEL_URL = 'https://www.instagram.com/wrterapia/reel/DTvNvvoDHgd/';
export const SOCIAL_REEL_EMBED_URL = 'https://www.instagram.com/reel/DTvNvvoDHgd/embed';

// ── Associações e verificações ────────────────────────────────────────────
export const ABED_CONSULTA_URL = 'https://www.abed.org.br/site/associados/consulta-associados-ativos/';
export const AHDE_HOME_URL = 'https://ahde-global.org/?lang=pt-br';
export const AHDE_MEMBER_ID = '00403THE';
export const AHDE_VERIFY_URL = `https://www.ahde-global.org/lang/ptbr/terapeuta.php?search=${AHDE_MEMBER_ID}`;
export const THERAPIST_UNIVERSITY_ID = 'CERT-1768040814293-CAZA86VTQ';
export const THERAPIST_UNIVERSITY_VERIFY_URL = `https://certificados.therapist.university/certificates/${THERAPIST_UNIVERSITY_ID}`;
