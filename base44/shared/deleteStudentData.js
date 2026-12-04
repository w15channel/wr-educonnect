import { isNativeAdmin } from './adminReport.js';
import { fetchAllEntityRecords } from './scoreCache.js';

const norm = (value) => String(value || '').trim().toLowerCase();
const DELETE_FIELDS = [
  ['AccessCode', ['student_email']], ['ScoreItem', ['student_email']],
  ['StudentProfile', ['student_email']], ['LessonProgress', ['student_email']],
  ['TaskSubmission', ['student_email']], ['ExamSubmission', ['student_email']],
  ['LiveAttendance', ['student_email']], ['CalendarEvent', ['student_email']],
  ['Tuition', ['student_email']], ['DailyChallengeResponse', ['student_email']],
  ['MonitorHistory', ['student_email']], ['CertificateRecord', ['student_email']],
  ['ForumPost', ['author_email']], ['ForumReply', ['author_email']],
  ['ChatMessage', ['author_email']], ['TherapistPairing', ['therapist_email', 'patient_email']],
];

/** Remoção global explícita: diferente de excluir um código de matrícula.
 * Pré-carrega os registros antes de excluir e informa falhas parciais. */
export async function deleteStudentData(req, createClientFromRequest) {
  const deleted = {};
  const disabledCodeIds = [];
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ success: false, error: 'É necessário um administrador autenticado no Base44.' }, { status: 403 });
    }
    const payload = await req.json().catch(() => ({}));
    const codeId = String(payload.code_id || '').trim();
    const email = norm(payload.student_email);
    const dryRun = payload.dry_run === true;
    if (!codeId || !email) {
      return Response.json({ success: false, error: 'Informe o código da matrícula e o e-mail do aluno.' }, { status: 400 });
    }
    if (!dryRun && payload.confirm_delete_all !== true) {
      return Response.json({ success: false, error: 'A remoção global exige confirm_delete_all=true para todas as matrículas e os dados listados.' }, { status: 400 });
    }

    const entities = base44.asServiceRole.entities;
    const codes = await fetchAllEntityRecords(entities.AccessCode);
    const code = codes.find((item) => String(item.id) === codeId);
    if (!code) return Response.json({ success: false, error: 'Código de matrícula não encontrado.' }, { status: 404 });
    if (norm(code.student_email) !== email) {
      return Response.json({ success: false, error: 'O e-mail informado não corresponde à matrícula selecionada.' }, { status: 409 });
    }

    const plan = [];
    // Toda leitura é concluída antes da primeira exclusão. Isso não substitui
    // uma transação e não cobre outras entidades ou anexos não listados.
    for (const [name, fields] of DELETE_FIELDS) {
      const rows = name === 'AccessCode' ? codes : await fetchAllEntityRecords(entities[name]);
      const matching = rows.filter((row) => fields.some((field) => norm(row?.[field]) === email));
      if (matching.some((row) => !row.id)) throw new Error(`Registro de ${name} sem identificação; nenhuma exclusão iniciada.`);
      plan.push({ name, ids: [...new Set(matching.map((row) => row.id))] });
    }
    const planned = Object.fromEntries(plan.map(({ name, ids }) => [name, ids.length]));
    const note = 'A operação não é atômica: desativa os códigos e exclui o código selecionado por último. Publicações e pareamentos removidos podem afetar terceiros; novos registros, outros vínculos e anexos exigem revisão separada.';
    const codesToDisable = codes.filter((item) => norm(item.student_email) === email && item.is_active !== false);
    if (dryRun) return Response.json({ success: true, dryRun: true, student_email: email, planned,
      codesToDisable: codesToDisable.length, disabledCodeIds, deleted, note });

    // Desativar antes de excluir reduz novas entradas enquanto o trabalho está
    // em andamento. Não revoga sessões existentes nem substitui transação.
    for (const item of codesToDisable) {
      try {
        await entities.AccessCode.update(item.id, { is_active: false });
        disabledCodeIds.push(item.id);
      } catch (error) {
        return Response.json({ success: false, dryRun: false, student_email: email, planned, disabledCodeIds, deleted,
          failed: { entity: 'AccessCode', id: item.id, operation: 'deactivate', message: error.message },
          error: 'Não foi possível desativar todos os códigos. Nenhuma exclusão foi iniciada; confira as alterações antes de repetir.', note }, { status: 500 });
      }
    }

    // Manter a matrícula selecionada até o fim permite conferir e retomar a
    // operação se uma exclusão anterior falhar. Uma falha de rede na última
    // exclusão pode ter sido aplicada mesmo sem confirmação do servidor.
    const accessPlan = plan.find(({ name }) => name === 'AccessCode');
    const deletePlan = [...plan.filter(({ name }) => name !== 'AccessCode'), {
      ...accessPlan, ids: [...accessPlan.ids.filter((id) => String(id) !== codeId), code.id],
    }];
    for (const { name, ids } of deletePlan) {
      for (const id of ids) {
        try {
          await entities[name].delete(id);
          deleted[name] = (deleted[name] || 0) + 1;
        } catch (error) {
          return Response.json({ success: false, dryRun: false, student_email: email, planned, disabledCodeIds, deleted,
            failed: { entity: name, id, operation: 'delete', message: error.message },
            error: 'Exclusão interrompida. Algumas alterações podem ter sido aplicadas; confira os registros antes de repetir.', note }, { status: 500 });
        }
      }
    }
    return Response.json({ success: true, dryRun: false, student_email: email, planned, disabledCodeIds, deleted, note });
  } catch (error) {
    return Response.json({ success: false, disabledCodeIds, deleted, error: error.message }, { status: 500 });
  }
}
