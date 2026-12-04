import { isNativeAdmin } from './adminReport.js';
import { fetchAllEntityRecords } from './scoreCache.js';

// O prefixo EDU não deve substituir um curso que já foi registrado.
export async function syncEduCodes(req, createClientFromRequest) {
  let updated = 0;
  let skipped = 0;
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ success: false, error: 'É necessário um administrador autenticado no Base44 para sincronizar códigos.' }, { status: 403 });
    }
    const payload = await req.json().catch(() => ({}));
    const entity = base44.asServiceRole.entities.AccessCode;
    const codes = await fetchAllEntityRecords(entity);
    const candidates = codes.filter((code) => code.id && /^EDU-/i.test(String(code.code || '').trim())
      && !String(code.course || '').trim());
    if (payload.dry_run === true) {
      return Response.json({ success: true, dryRun: true, candidates: candidates.length, updated: 0,
        message: `${candidates.length} código(s) EDU sem curso estão disponíveis para revisão.` });
    }
    for (const code of candidates) {
      try {
        // Reduz o risco de sobrescrever um curso alterado após a leitura inicial.
        // Ainda não é uma atualização condicional atômica no Base44.
        const current = await entity.get(code.id);
        if (!current || !/^EDU-/i.test(String(current.code || '').trim()) || String(current.course || '').trim()) {
          skipped++;
          continue;
        }
        await entity.update(code.id, { course: 'tcc' });
        updated++;
      } catch (error) {
        return Response.json({ success: false, updated, skipped, failed_id: code.id,
          error: `Sincronização interrompida; ${updated} código(s) podem ter sido atualizados. Confira antes de repetir: ${error.message}` }, { status: 500 });
      }
    }
    return Response.json({ success: true, dryRun: false, candidates: candidates.length, updated, skipped,
      message: `${updated} código(s) EDU sem curso vinculados à turma TC; ${skipped} ignorado(s) após nova verificação.` });
  } catch (error) {
    return Response.json({ success: false, updated, error: error.message }, { status: 500 });
  }
}
