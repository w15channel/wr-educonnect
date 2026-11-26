import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Verifica apenas o schema versionado; as políticas implantadas no Base44
// ainda precisam de auditoria e teste direto com contas distintas.
describe('schema local da credencial administrativa legada', () => {
  it('não concede operações diretas nas credenciais reversíveis', () => {
    const schema = JSON.parse(readFileSync(new URL('./AdminCredential.jsonc', import.meta.url), 'utf8'));
    expect(schema.rls).toEqual({ create: false, read: false, update: false, delete: false });
  });
});
