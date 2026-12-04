import { describe, expect, it } from 'vitest';
import { buildVerifiedChecklist } from './checklistVerification.ts';

const email = 'aluna@example.com';
const data = {
  Task: [], Exam: [], ForumPost: [], ForumReply: [], TaskSubmission: [], ExamSubmission: [],
  StudentModuleUnlock: [], ModuleReleaseSchedule: [],
  LessonProgress: [
    { id: 'tc', student_email: email, lesson_id: 'apostila:mod1:mod1-a1', watched: true },
    { id: 'psi', student_email: email, lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula1', watched: true },
  ],
  DailyChallenge: [{ id: 'tc' }, { id: 'psi', course: 'psicanalise' }],
  DailyChallengeResponse: [
    { id: 'tc-answer', student_email: email, challenge_id: 'tc', course: 'psicanalise', date: '2026-09-01' },
    { id: 'psi-answer', student_email: email, challenge_id: 'psi', course: 'tcc', date: '2026-09-02' },
    { id: 'orphan', student_email: email, challenge_id: 'missing', course: 'tcc', date: '2026-09-03' },
  ],
};
const audit = (course) => buildVerifiedChecklist({ key: `${course}:1`, email, course, aliases: [email] }, data, '2026-10-01T00:00:00Z');
const sourceIds = (result, key) => result.modules.find((module) => module.moduleNumber === 1).items.find((item) => item.key === key).source_ids;

describe('auditoria de checklist por curso', () => {
  it('considera apenas a apostila e os desafios pais da matrícula', () => {
    const tc = audit('tcc');
    const psi = audit('psicanalise');
    expect(tc.rules_version).toBe(2);
    expect(sourceIds(tc, 'apostila')).toEqual(['tc']);
    expect(sourceIds(psi, 'apostila')).toEqual(['psi']);
    expect(sourceIds(tc, 'ofensiva')).toEqual(['tc-answer']);
    expect(sourceIds(psi, 'ofensiva')).toEqual(['psi-answer']);
  });
});
