import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { buildAllScoreAuditReport, buildBatchScoreAuditReport, buildDuplicateScoreReport, buildRetroForumReport } from './scoreReports.js';

function store(records) {
  return { ...mockEntity(records), create: vi.fn(), update: vi.fn(), delete: vi.fn() };
}
function fixture() {
  return {
    AccessCode: store([{ id: 'tc', student_email: 'Ana@exemplo.com', course: 'tcc' }, { id: 'psi', student_email: 'ana@exemplo.com', course: 'psicanalise' }]),
    ScoreItem: store([
      { id: 'score-1', student_email: 'ANA@exemplo.com', category: 'exam', ref_id: 'exam:e', verified: true, reviewed_by: 'Professor', score: 10 },
      { id: 'score-2', student_email: 'ana@exemplo.com', category: 'exam', ref_id: 'e', verified: true, score: 50 },
      { id: 'score-3', student_email: 'bia@exemplo.com', category: 'exam', ref_id: 'e', verified: true, score: 50 },
    ]),
    TaskSubmission: store([]), ExamSubmission: store([{ id: 'submission', student_email: 'ANA@exemplo.com', exam_id: 'e' }]),
    ForumPost: store([
      { id: 'tc-post', author_email: 'ana@exemplo.com' },
      { id: 'psi-post', author_email: 'bia@exemplo.com', course: 'psicanalise' },
    ]),
    ForumReply: store([
      { id: 'psi-reply', post_id: 'psi-post', author_email: 'ANA@exemplo.com', course: 'tcc' },
      { id: 'own-reply', post_id: 'psi-post', author_email: 'BIA@exemplo.com' },
      { id: 'orphan', post_id: 'unknown', author_email: 'ana@exemplo.com' },
    ]),
  };
}
function expectNoWrites(entities) {
  for (const entity of Object.values(entities)) {
    expect(entity.create).not.toHaveBeenCalled();
    expect(entity.update).not.toHaveBeenCalled();
    expect(entity.delete).not.toHaveBeenCalled();
  }
}

describe('relatórios acadêmicos não destrutivos', () => {
  it('relata duplicatas sem excluir, mesmo com dry_run=false', async () => {
    const entities = fixture();
    const report = await buildDuplicateScoreReport(entities, { student_email: ' ANA@EXEMPLO.COM ', dry_run: false });
    expect(report).toMatchObject({ success: true, dryRun: true, totalItems: 2, duplicateGroups: 1, deletedThisRun: 0 });
    expect(report.candidates[0].ids).toEqual(['score-1', 'score-2']);
    expectNoWrites(entities);
  });

  it('audita apenas o lote selecionado e mantém entregas e notas', async () => {
    const entities = fixture();
    const all = await buildAllScoreAuditReport(entities);
    const batch = await buildBatchScoreAuditReport(entities);
    expect(all).toMatchObject({ totalScoreItemsScanned: 3, totalDeleted: 0, dryRun: true });
    expect(batch).toMatchObject({ totalStudents: 1, studentsInBatch: 1, deleted: 0, studentsRecalculated: 0 });
    expect(batch.breakdown).toMatchObject({ duplicates: 1, orphanExam: 0 });
    expectNoWrites(entities);
  });

  it('revisa fórum usando o pai, sem misturar cursos nem gravar caches', async () => {
    const entities = fixture();
    entities.ScoreItem = store([{ id: 'already', student_email: 'ANA@exemplo.com', category: 'forum', ref_id: 'tc-post' }]);
    const report = await buildRetroForumReport(entities);
    expect(report).toMatchObject({ success: true, dryRun: true, created: 0, posts: 2, replies: 3 });
    expect(report.candidates).toEqual(expect.arrayContaining([
      { id: 'psi-post', student_email: 'bia@exemplo.com', course: 'psicanalise', type: 'post' },
      { id: 'psi-reply', student_email: 'ana@exemplo.com', course: 'psicanalise', type: 'reply' },
    ]));
    expect(report.candidates.map((item) => item.id)).not.toContain('tc-post');
    expect(report.candidates.map((item) => item.id)).not.toContain('own-reply');
    expect(report.unresolved).toContainEqual({ type: 'reply', id: 'orphan', reason: 'publicacao_pai_ausente' });
    expectNoWrites(entities);
  });

  it('não declara relatório concluído quando uma fonte falha', async () => {
    const entities = fixture();
    entities.ForumReply.list.mockRejectedValue(new Error('offline'));
    await expect(buildRetroForumReport(entities)).rejects.toThrow('offline');
    expectNoWrites(entities);
  });
});
