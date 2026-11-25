import { describe, expect, it, vi } from 'vitest';
import { currentMonitorBatch, groupMonitorHistory, monitorEnrollments, newMonitorBatch } from './monitorHistory';

describe('histórico de monitorias', () => {
  const history = [
    { id: 'old-tc', period_start: '2026-01-01', student_email: 'a' },
    { id: 'tc-legacy-1', period_start: '2026-02-01', rank_position: 1 },
    { id: 'tc-legacy-2', period_start: '2026-02-01', rank_position: 2 },
    { id: 'psi-old-batch', course: 'psicanalise', period_start: '2026-02-01', batch_id: 'b1', batch_created_at: '2026-02-01T10:00:00Z' },
    { id: 'psi-new-1', course: 'psicanalise', period_start: '2026-02-01', batch_id: 'b2', batch_created_at: '2026-02-01T11:00:00Z' },
    { id: 'psi-new-2', course: 'psicanalise', period_start: '2026-02-01', batch_id: 'b2', batch_created_at: '2026-02-01T11:00:00Z' },
    { id: 'sex', course: 'sexologia', period_start: '2026-03-01' },
  ];

  it('seleciona o último lote de cada curso sem alterar os registros originais', () => {
    const before = structuredClone(history);
    expect(currentMonitorBatch(history).map((item) => item.id).sort()).toEqual(['psi-new-1', 'psi-new-2', 'sex', 'tc-legacy-1', 'tc-legacy-2']);
    expect(currentMonitorBatch(history, 'tcc').map((item) => item.id).sort()).toEqual(['tc-legacy-1', 'tc-legacy-2']);
    expect(currentMonitorBatch(history, 'psicanalise').map((item) => item.id)).toEqual(['psi-new-1', 'psi-new-2']);
    expect(currentMonitorBatch(history, 'aconselhamento-familiar')).toEqual([]);
    expect(history).toEqual(before);
  });

  it('distingue lotes criados no mesmo dia e agrupa legados sem curso em TC', () => {
    const groups = groupMonitorHistory(history);
    expect(groups.find((group) => group.key === 'tcc|2026-02-01|legado').records.map((r) => r.id)).toEqual(['tc-legacy-1', 'tc-legacy-2']);
    expect(groups.filter((group) => group.course === 'psicanalise').map((group) => group.key)).toEqual([
      'psicanalise|2026-02-01|b2', 'psicanalise|2026-02-01|b1',
    ]);
    expect(groups[0].key).toBe('sexologia|2026-03-01|legado');
  });

  it('registra os selecionados do ranking geral em cada matrícula ativa, sem duplicar por curso', () => {
    const ranking = [{ email: 'ANA@EXEMPLO.COM' }, { email: 'bia@example.com' }];
    const codes = [
      { id: 'ana-tc', student_email: 'ana@exemplo.com' },
      { id: 'ana-psi', student_email: 'ana@exemplo.com', course: 'psicanalise' },
      { id: 'duplicate', student_email: 'ana@exemplo.com', course: 'psicanalise' },
      { id: 'inactive', student_email: 'ana@exemplo.com', course: 'sexologia', is_active: false },
      { id: 'staff', student_email: 'ana@exemplo.com', course: 'sexologia', profile_category: 'teacher' },
      { id: 'bia', student_email: 'bia@example.com', course: 'sexologia' },
    ];
    expect(monitorEnrollments(ranking, codes).map(({ code, course, rankPosition }) => [code.id, course, rankPosition]))
      .toEqual([['ana-tc', 'tcc', 1], ['ana-psi', 'psicanalise', 1], ['bia', 'sexologia', 2]]);
  });

  it('não inclui registros sem início de período e cria identificadores de lote distintos', () => {
    expect(currentMonitorBatch([{ id: 'invalid' }])).toEqual([]);
    expect(groupMonitorHistory([{ id: 'invalid' }])).toEqual([]);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-01T12:00:00Z'));
    try {
      const first = newMonitorBatch();
      const second = newMonitorBatch();
      expect(first.batch_created_at).toBe('2026-04-01T12:00:00.000Z');
      expect(first.batch_id).not.toBe(second.batch_id);
    } finally {
      vi.useRealTimers();
    }
  });
});
