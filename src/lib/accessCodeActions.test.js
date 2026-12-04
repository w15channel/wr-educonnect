import { describe, expect, it, vi } from 'vitest';
import { deleteAccessCodePreservingHistory } from './accessCodeActions';

describe('exclusão de código de acesso', () => {
  it('remove somente a credencial selecionada, sem cascata por email', async () => {
    const accessCode = { delete: vi.fn().mockResolvedValue({ ok: true }) };
    const result = await deleteAccessCodePreservingHistory(accessCode, { id: 'one-enrollment', student_email: 'a@example.com' });
    expect(result).toEqual({ ok: true });
    expect(accessCode.delete).toHaveBeenCalledOnce();
    expect(accessCode.delete).toHaveBeenCalledWith('one-enrollment');
  });

  it('não exclui nada sem ID e propaga falhas', async () => {
    const accessCode = { delete: vi.fn().mockRejectedValue(new Error('erro ao excluir')) };
    await expect(deleteAccessCodePreservingHistory(accessCode, {})).rejects.toThrow('não encontrado');
    expect(accessCode.delete).not.toHaveBeenCalled();
    await expect(deleteAccessCodePreservingHistory(accessCode, { id: 'x' })).rejects.toThrow('erro ao excluir');
  });
});
