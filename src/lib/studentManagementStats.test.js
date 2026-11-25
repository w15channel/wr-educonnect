import { describe, expect, it } from 'vitest';
import { buildEnrollmentActivityStats, enrollmentStatsKey } from './studentManagementStats';

describe('estatísticas de gestão por matrícula', () => {
  it('usa os pais, normaliza o e-mail e não conta duplicatas nem órfãos', () => {
    const codes = [
      { id: 'tc', student_email: ' ANA@exemplo.com ', course: 'tcc' },
      { id: 'psi', student_email: 'ana@exemplo.com', course: 'psicanalise' },
    ];
    const stats = buildEnrollmentActivityStats(codes, {
      lessons: [{ id: 'video-tc' }, { id: 'video-psi', course: 'psicanalise' }],
      podcasts: [{ id: 'pod-psi', course: 'psicanalise' }],
      tasks: [{ id: 'task-tc' }, { id: 'task-psi', course: 'psicanalise' }],
      lessonProgresses: [
        { student_email: 'ana@exemplo.com', lesson_id: 'video-tc', watched: true },
        { student_email: 'ana@exemplo.com', lesson_id: 'video-tc', watched: true },
        { student_email: 'ana@exemplo.com', lesson_id: 'video-psi', watched: true },
        { student_email: 'ana@exemplo.com', lesson_id: 'podcast:pod-psi', watched: true },
        { student_email: 'ana@exemplo.com', lesson_id: 'apostila:unknown:a1', watched: true },
        { student_email: 'ana@exemplo.com', lesson_id: 'missing', watched: true },
      ],
      taskSubmissions: [
        { student_email: 'ana@exemplo.com', task_id: 'task-tc', course: 'psicanalise' },
        { student_email: 'ana@exemplo.com', task_id: 'task-psi', course: 'tcc' },
        { student_email: 'ana@exemplo.com', task_id: 'task-psi' },
        { student_email: 'ana@exemplo.com', task_id: 'missing' },
      ],
    });
    expect(stats.get(enrollmentStatsKey('ana@exemplo.com', 'tcc'))).toEqual({ submissions: 1, total: 2 });
    expect(stats.get(enrollmentStatsKey('ana@exemplo.com', 'psicanalise'))).toEqual({ submissions: 1, total: 3 });
  });
});
