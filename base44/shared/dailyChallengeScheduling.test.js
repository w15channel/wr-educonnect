import { describe, expect, it, vi } from 'vitest';
import { generateLunaModuleChallenges } from '../functions/createDailyChallenge/lunaCohortGenerator.ts';

describe('geração agendada de ofensivas', () => {
  it('preserva ofensivas existentes, incluindo o legado TC, e mantém a geração dos outros cursos', async () => {
    vi.useFakeTimers();
    try {
      const entities = {
        AccessCode: { list: vi.fn().mockResolvedValue([
          { student_email: 'tc@example.com', course: 'tcc' },
          { student_email: 'psi@example.com', course: 'psicanalise' },
          { student_email: 'family@example.com', course: 'aconselhamento-familiar' },
        ]) },
        StudentModuleUnlock: { list: vi.fn().mockResolvedValue([]) },
        LessonProgress: { list: vi.fn().mockResolvedValue([]) },
        DailyChallenge: {
          filter: vi.fn().mockResolvedValue([{ id: 'legacy-tc', date: '2026-11-22' }]),
          create: vi.fn(async (data) => ({ id: `created-${data.course}`, ...data })),
          update: vi.fn(),
          delete: vi.fn(),
        },
      };
      const pending = generateLunaModuleChallenges({ asServiceRole: { entities } }, '2026-11-22');
      await vi.runAllTimersAsync();
      const result = await pending;
      expect(result.skipped).toContain('tcc:1');
      expect(result.created.map((item) => item.course).sort()).toEqual(['aconselhamento-familiar', 'psicanalise']);
      expect(entities.DailyChallenge.create).toHaveBeenCalledTimes(2);
      expect(entities.DailyChallenge.update).not.toHaveBeenCalled();
      expect(entities.DailyChallenge.delete).not.toHaveBeenCalled();
      for (const [payload] of entities.DailyChallenge.create.mock.calls) expect(payload.questions).toHaveLength(8);
    } finally {
      vi.useRealTimers();
    }
  });

  it('usa a liberação da própria matrícula mesmo quando o aluno está em vários cursos', async () => {
    vi.useFakeTimers();
    try {
      const entities = {
        AccessCode: { list: vi.fn().mockResolvedValue([
          { student_email: 'Aluno@exemplo.com', course: 'tcc' },
          { student_email: 'aluno@exemplo.com', course: 'psicanalise' },
          { student_email: 'aluno@exemplo.com', course: 'sexologia' },
        ]) },
        StudentModuleUnlock: { list: vi.fn().mockResolvedValue([
          { student_email: 'aluno@exemplo.com', module_number: 2 },
          { student_email: 'ALUNO@EXEMPLO.COM', course: 'psicanalise', module_number: 6 },
        ]) },
        LessonProgress: { list: vi.fn().mockResolvedValue([]) },
        DailyChallenge: {
          filter: vi.fn().mockResolvedValue([]),
          create: vi.fn(async (data) => ({ id: `created-${data.course}`, ...data })),
        },
      };
      const pending = generateLunaModuleChallenges({ asServiceRole: { entities } }, '2026-11-22');
      await vi.runAllTimersAsync();
      const result = await pending;
      expect(result.created.map((item) => [item.course, item.module_number])).toEqual([
        ['tcc', 2], ['psicanalise', 6], ['sexologia', 1],
      ]);
    } finally {
      vi.useRealTimers();
    }
  });
});
