const normEmail = (value) => String(value || '').trim().toLowerCase();
const courseOfCode = (code) => code?.course || 'tcc';

/** Resolve o curso de dados acadêmicos de um perfil, não sua identidade social.
 * Um vínculo ausente ou conflitante nunca é atribuído a uma matrícula ao acaso. */
export function resolveEnrollmentProfileCourse(profile, codes = []) {
  const email = normEmail(profile?.student_email);
  if (!email) return null;
  const sameStudent = codes.filter((code) => normEmail(code?.student_email) === email);
  const explicitCourse = profile.dashboard_course || null;
  if (profile.code_id) {
    const linked = sameStudent.find((code) => code.id === profile.code_id);
    if (!linked) return null;
    const linkedCourse = courseOfCode(linked);
    return explicitCourse && explicitCourse !== linkedCourse ? null : (explicitCourse || linkedCourse);
  }
  if (explicitCourse) return explicitCourse;
  const activeCourses = new Set(sameStudent.filter((code) => code.is_active !== false
    && !['admin', 'management', 'support', 'teacher'].includes(code.profile_category)).map(courseOfCode));
  return activeCourses.size === 1 ? [...activeCourses][0] : null;
}
