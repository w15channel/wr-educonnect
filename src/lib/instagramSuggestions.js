import { workbookProgressCourse } from '@/lib/participationUtils';
import { formatScore, roundScore } from '@/lib/scoreUtils';
import { BRAND_SHORT_NAME } from '@/lib/brand';

const norm = (value) => String(value || '').trim().toLowerCase();
const courseOf = (code) => code?.course || 'tcc';
const nameOf = (code, email) => code?.profile_name || code?.student_name || email || `Aluno ${BRAND_SHORT_NAME}`;

// O mesmo email pode ter várias matrículas. Nunca usar a primeira matrícula
// como origem de um ranking quando não sabemos a qual curso ele pertence.
export function buildInstagramSuggestions({ accessCodes = [], profiles = [], progresses = [], forumPosts = [], lessons = [], podcasts = [] } = {}) {
  const codesByEmail = new Map();
  for (const code of accessCodes) {
    const email = norm(code.student_email);
    if (!email) continue;
    if (!codesByEmail.has(email)) codesByEmail.set(email, []);
    codesByEmail.get(email).push(code);
  }
  const chooseCode = (email, course, preferredId) => {
    const codes = codesByEmail.get(norm(email)) || [];
    const matches = course ? codes.filter((code) => courseOf(code) === course) : codes;
    return matches.find((code) => code.id === preferredId)
      || matches.find((code) => code.is_active !== false)
      || matches[0];
  };
  const contentCourses = new Map([
    ...lessons.map((item) => /** @type {[string, string]} */ ([item.id, item.course || 'tcc'])),
    ...podcasts.map((item) => /** @type {[string, string]} */ ([`podcast:${item.id}`, item.course || 'tcc'])),
  ]);

  const rankingItems = profiles.flatMap((profile) => {
    const email = norm(profile.student_email);
    const codes = codesByEmail.get(email) || [];
    if (!codes.length) return [];
    const linked = codes.find((code) => code.id === profile.code_id);
    const courses = [...new Set(codes.map(courseOf))];
    const course = profile.dashboard_course || (linked ? courseOf(linked) : courses.length === 1 ? courses[0] : null);
    const code = course ? chooseCode(email, course, profile.code_id) : null;
    const points = roundScore(code?.pontuacao_total ?? profile.pontuacao_total ?? profile.points ?? 0);
    if (points <= 0) return [];
    return [{
      id: `ranking-${profile.id || profile.code_id || `${email}-${course || 'geral'}`}`,
      course,
      type: 'ranking',
      label: `Ranking #${profile.dashboard_rank || '—'}`,
      rank: profile.dashboard_rank || 9999,
      studentName: profile.full_name || nameOf(code || chooseCode(email), profile.student_email),
      quote: `Com dedicação constante, alcançou ${formatScore(points)} pontos no ranking acadêmico.`,
      points,
    }];
  }).sort((a, b) => a.rank - b.rank).slice(0, 6);

  const progressItems = progresses
    .filter((progress) => codesByEmail.has(norm(progress.student_email)) && (progress.comment || progress.summary))
    .slice(0, 8)
    .map((progress) => {
      const course = String(progress.lesson_id || '').startsWith('apostila:')
        ? workbookProgressCourse(progress.lesson_id) : contentCourses.get(progress.lesson_id) || null;
      return {
        id: `progress-${progress.id}`,
        course,
        type: 'lesson',
        label: 'Progresso',
        studentName: nameOf(chooseCode(progress.student_email, course) || chooseCode(progress.student_email), progress.student_email),
        quote: (progress.summary || progress.comment || '').slice(0, 180),
      };
    });

  const forumItems = forumPosts
    .filter((post) => codesByEmail.has(norm(post.author_email)) && post.content && post.content.length > 20)
    .slice(0, 8)
    .map((post) => {
      const course = post.course || 'tcc';
      return {
        id: `forum-${post.id}`,
        course,
        type: 'forum',
        label: 'Bom comentário',
        studentName: nameOf(chooseCode(post.author_email, course) || chooseCode(post.author_email), post.author_email),
        quote: post.content.slice(0, 180),
      };
    });

  return [...rankingItems, ...progressItems, ...forumItems];
}
