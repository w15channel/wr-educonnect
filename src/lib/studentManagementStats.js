import { countStudentParticipations } from './participationUtils';

const norm = (value) => String(value || '').trim().toLowerCase();
export const enrollmentStatsKey = (email, course) => JSON.stringify([norm(email), course || 'tcc']);

function groupByStudent(records = []) {
  const groups = new Map();
  for (const record of records) {
    const email = norm(record?.student_email);
    if (!email) continue;
    if (!groups.has(email)) groups.set(email, []);
    groups.get(email).push(record);
  }
  return groups;
}

/** As linhas de gestão representam matrículas, não pessoas globais. */
export function buildEnrollmentActivityStats(codes = [], sources = {}) {
  const progress = groupByStudent(sources.lessonProgresses);
  const submissions = groupByStudent(sources.taskSubmissions);
  const result = new Map();
  for (const code of codes) {
    const email = norm(code?.student_email);
    if (!email) continue;
    const course = code.course || 'tcc';
    const key = enrollmentStatsKey(email, course);
    if (result.has(key)) continue;
    const counts = countStudentParticipations(email, {
      lessons: sources.lessons || [], podcasts: sources.podcasts || [], tasks: sources.tasks || [],
      lessonProgresses: progress.get(email) || [], taskSubmissions: submissions.get(email) || [],
    }, { course });
    result.set(key, { submissions: counts.tasks, total: counts.lessons + counts.tasks });
  }
  return result;
}
