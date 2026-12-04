import { resolveAvatarEmoji, resolveDisplayName } from '@/lib/avatarUtils';

export const DEFAULT_AVATAR_COLOR = '#5b5ef4';

/**
 * Resolve a identidade de exibição de um aluno unificando os registros
 * AccessCode e StudentProfile.
 *
 * Contexto (docs/entity-mobile-review.md):
 * Os dados de perfil ficaram duplicados nas duas entidades durante a
 * evolução do portal. Esta função centraliza a REGRA de leitura — a
 * prioridade fica clara em um único lugar enquanto a migração dos dados
 * para o StudentProfile acontece por etapas:
 *
 *   - StudentProfile = fonte PRIMÁRIA dos dados de exibição (novo padrão)
 *   - AccessCode     = legado/fallback; continua sendo a fonte de acesso
 *                      (code, is_active, course) e de presença (last_seen)
 *
 * Precedência do nome social (resolveDisplayName):
 *   nickname (SP) → nickname (AC) → profile_name (AC) →
 *   full_name (SP) → student_name (AC) → email
 *
 * @param {Object|null} accessCode   Registro de AccessCode (ou null)
 * @param {Object|null} studentProfile Registro de StudentProfile (ou null)
 * @returns {{
 *   name: string,            // nome social de exibição
 *   nickname: string,        // apelido (StudentProfile)
 *   legalName: string,       // nome para documentos formais
 *   avatarValue: string,     // valor bruto do emoji (para getAvatarPrefixedName)
 *   avatarEmoji: string,     // emoji já resolvido
 *   avatarColor: string,     // cor do avatar
 *   photoUrl: string,        // foto de perfil
 *   bio: string,             // apresentação pessoal
 *   whatsapp: string,        // WhatsApp do aluno
 *   email: string,           // e-mail pessoal (fallback: e-mail do código)
 *   birthDate: string,       // data de nascimento (ISO)
 * }}
 */
export function resolveStudentIdentity(accessCode, studentProfile) {
  const code = accessCode || {};
  const profile = studentProfile || {};

  const name = resolveDisplayName({
    email: code.student_email || profile.student_email,
    code: {
      nickname: code.nickname,
      profile_name: code.profile_name,
      student_name: code.student_name,
    },
    profile,
  });

  const legalName =
    String(profile.full_name || '').trim() ||
    String(code.student_name || '').trim() ||
    String(code.profile_name || '').trim() ||
    name;

  return {
    name,
    nickname: String(profile.nickname || '').trim(),
    legalName,
    avatarValue: profile.avatar_emoji || code.profile_avatar_emoji || '',
    avatarEmoji: resolveAvatarEmoji(profile.avatar_emoji || code.profile_avatar_emoji),
    avatarColor: profile.avatar_color || code.profile_avatar_color || DEFAULT_AVATAR_COLOR,
    photoUrl: profile.photo_url || code.profile_photo_url || '',
    bio: profile.bio || code.profile_bio || '',
    whatsapp: profile.whatsapp || '',
    email: profile.email || code.student_email || '',
    birthDate: profile.birth_date || '',
  };
}
