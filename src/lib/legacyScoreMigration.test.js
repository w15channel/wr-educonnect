import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('SQL histórico de pontuações', () => {
  it('preserva a referência sem conter comandos executáveis', () => {
    const sql = readFileSync(new URL('../../docs/score-rules-recalculation-2026.sql', import.meta.url), 'utf8');
    expect(sql).toContain('NÃO EXECUTAR COMO MIGRAÇÃO');
    expect(sql).toContain('UPDATE score_items');
    const executable = sql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--[^\n]*/g, '').trim();
    expect(executable).toBe('');
  });
});
