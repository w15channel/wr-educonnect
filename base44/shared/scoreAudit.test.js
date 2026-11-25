import { describe, expect, it } from 'vitest';
import { inspectScoreRecords } from './scoreAudit.js';

describe('auditoria de pontuação somente de leitura', () => {
  it('relata duplicatas e vínculos legados apenas para o mesmo aluno', () => {
    const items = [
      { id: 'exam-old', student_email: 'Ana@exemplo.com', category: 'exam', ref_id: 'ex1', score: 2 },
      { id: 'exam-new', student_email: 'ana@exemplo.com', category: 'exam', ref_id: 'exam:ex1', score: 5 },
      { id: 'daily-old', student_email: 'ana@exemplo.com', category: 'forum', ref_id: 'ofensiva:d1:ANA@exemplo.com', score: 0.3 },
      { id: 'daily-new', student_email: 'ana@exemplo.com', category: 'ofensiva', ref_id: 'ofensiva:d1:ana@exemplo.com', score: 0.5 },
      { id: 'pair-new', student_email: 'ana@exemplo.com', category: 'task', ref_id: 'therapist_pairing:p1:therapist' },
      { id: 'pair-old', student_email: 'ana@exemplo.com', category: 'therapist', ref_id: 'p1' },
      { id: 'other-pair', student_email: 'bia@exemplo.com', category: 'therapist', ref_id: 'p1' },
    ];
    const copy = structuredClone(items);
    const issues = inspectScoreRecords(items);
    expect(issues.filter((issue) => issue.type === 'duplicate').map((issue) => issue.ids)).toEqual([
      ['exam-old', 'exam-new'], ['daily-old', 'daily-new'],
    ]);
    expect(issues.filter((issue) => issue.type === 'possible_legacy_therapist_duplicate')).toEqual([
      expect.objectContaining({ ids: ['pair-old', 'pair-new'] }),
    ]);
    expect(items).toEqual(copy);
  });

  it('relata itens sem comprovação sem tratá-los como descartáveis', () => {
    const issues = inspectScoreRecords([
      { id: 'invalid', student_email: 'ana@exemplo.com' },
      { id: 'task', student_email: 'ana@exemplo.com', category: 'task', ref_id: 'missing' },
      { id: 'pair', student_email: 'ana@exemplo.com', category: 'task', ref_id: 'therapist_pairing:p:patient' },
      { id: 'exam', student_email: 'ana@exemplo.com', category: 'exam', ref_id: 'exam:e1' },
      { id: 'live', student_email: 'ana@exemplo.com', category: 'live_attendance', ref_id: 'l1', score: 2 },
    ], { taskSubmissions: [], examSubmissions: [{ student_email: 'ANA@exemplo.com', exam_id: 'e1' }] });
    expect(issues.map((issue) => issue.type)).toEqual(['invalid', 'unconfirmed_task', 'live_with_score']);
  });
});
