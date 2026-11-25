import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { buildSecurityAuditReport } from './securityAudit.js';

describe('relatório de auditoria de segurança', () => {
  it('informa que não verificou RLS nem corrigiu dados', async () => {
    const entities = { ScoreItem: { ...mockEntity([
      { id: 'one', student_email: 'a@exemplo.com', category: 'task', ref_id: 't' },
      { id: 'two', student_email: 'a@exemplo.com', category: 'task', ref_id: 't' },
    ]), update: vi.fn(), delete: vi.fn() } };
    const report = await buildSecurityAuditReport(entities);
    expect(report).toMatchObject({ success: true, dryRun: true, securityVerified: false, correctedAutomatically: false,
      securedEntities: null, protectedBackendFunctions: null, totalScoreItemsScanned: 2, scoreIssuesFound: 1 });
    expect(report.findings).toContainEqual(expect.objectContaining({ type: 'security_not_verified' }));
    expect(entities.ScoreItem.update).not.toHaveBeenCalled();
    expect(entities.ScoreItem.delete).not.toHaveBeenCalled();
  });

  it('propaga erro de leitura em vez de declarar auditoria concluída', async () => {
    const entities = { ScoreItem: { list: vi.fn().mockRejectedValue(new Error('offline')) } };
    await expect(buildSecurityAuditReport(entities)).rejects.toThrow('offline');
  });
});
