/** Remove apenas a credencial escolhida; uma pessoa pode ter outras matrículas. */
export async function deleteAccessCodePreservingHistory(accessCodeEntity, code) {
  if (!code?.id) throw new Error('Código de acesso não encontrado.');
  return accessCodeEntity.delete(code.id);
}
