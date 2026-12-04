import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  examScoreNote,
  pickAutoCorrectionResponse,
  preserveOrGenerateFeedback,
  taskScoreNote,
} from '../../shared/scoreMessages.ts';
import { getNativeUser } from '../../shared/adminReport.js';
import { authenticateAccessCode } from '../../shared/accessCodeAuth.js';
import { authorizeChat, hasAmbiguousDirectMessages } from '../../shared/chatAccess.js';
import { certificateCodeVariants, certificateEnrollmentStatus, findCertificatesByVerificationCode, findCertificatesForEnrollment, normalizeCertificateCode, publicCertificateRecord } from '../../shared/certificateVerification.js';

const ALLOWED_ENTITIES = new Set([
  'ForumPost',
  'ForumReply',
  'ChatMessage',
  'TaskSubmission',
  'ExamSubmission',
  'LiveAttendance',
]);

function norm(value) {
  return String(value || '').trim().toLowerCase();
}

function isSubstantiveText(rawText = '') {
  const cleaned = String(rawText || '').trim();
  if (cleaned.length < 25) return false;
  const words = cleaned.split(/\s+/).filter((w) => w.replace(/[^a-zA-ZÀ-ÿ0-9]/g, '').length >= 2);
  if (words.length < 5) return false;
  return new Set(words.map((w) => w.toLowerCase())).size >= 4;
}

async function evaluateAndSaveExamSubmission(base44, record) {
  if (!record?.id || !record?.exam_id) return record;
  const exam = await base44.asServiceRole.entities.Exam.get(record.exam_id).catch(() => null);
  const questions = Array.isArray(exam?.quiz_questions) ? exam.quiz_questions : [];
  const answers = Array.isArray(record.quiz_answers) ? record.quiz_answers : [];

  let correctCount = typeof record.correct_count === 'number' ? record.correct_count : 0;
  const totalQuestions = questions.length || Number(record.total_questions) || 0;

  if (questions.length > 0 && typeof record.correct_count !== 'number') {
    correctCount = 0;
    questions.forEach((q, idx) => {
      const rawAns = answers[idx];
      if (q.answer_type === 'text') {
        const text = typeof rawAns === 'object' ? rawAns?.text : rawAns;
        if (isSubstantiveText(text)) correctCount += 1;
      } else {
        const hasSelection = rawAns !== undefined && rawAns !== null && rawAns !== '';
        const selectedIdx = hasSelection ? Number(rawAns) : -1;
        const expectedIdx = q.correct_index !== undefined && q.correct_index !== null ? Number(q.correct_index) : 0;
        if (hasSelection && selectedIdx === expectedIdx) correctCount += 1;
      }
    });
  }

  const accuracyPercent = totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : (typeof record.accuracy_percent === 'number' ? record.accuracy_percent : 100);
  const passed = typeof record.passed === 'boolean'
    ? record.passed
    : (totalQuestions > 0 ? correctCount / totalQuestions >= 0.5 : true);

  const defaultFeedback = passed
    ? `${examScoreNote(record.exam_id)} Resultado: ${correctCount} de ${totalQuestions} questões corretas (${accuracyPercent}%).`
    : `Você acertou ${correctCount} de ${totalQuestions} questões (${accuracyPercent}%). Como o mínimo para aprovação é 50%, revise os conteúdos do módulo e refaça a prova.`;

  const feedback = preserveOrGenerateFeedback(record.feedback, null, defaultFeedback);

  return await base44.asServiceRole.entities.ExamSubmission.update(record.id, {
    passed,
    correct_count: correctCount,
    total_questions: totalQuestions,
    accuracy_percent: accuracyPercent,
    grade: accuracyPercent,
    feedback,
    status: 'graded',
    graded_at: record.graded_at || new Date().toISOString(),
  });
}

async function autoReplyForumParticipation(base44, entity, record) {
  if (!record?.id) return;
  const isReply = entity === 'ForumReply';

  if (!isReply && record.author_role !== 'teacher' && !record.bot_replied) {
    const autoReplyText = pickAutoCorrectionResponse(record.id, 'participation');
    await base44.asServiceRole.entities.ForumReply.create({
      post_id: record.id,
      content: autoReplyText,
      author_name: 'Prof. William Ribeiro · Autocorreção',
      author_email: 'professor@wr-edu.com',
      author_role: 'teacher',
      course: record.course || 'tcc',
      space: record.space || 'debates',
    }).catch(() => null);

    await base44.asServiceRole.entities.ForumPost.update(record.id, {
      bot_replied: true,
      reply_count: (Number(record.reply_count) || 0) + 1,
    }).catch(() => null);
  }
}

function uniqueNormList(values = []) {
  return Array.from(new Set((values || []).map(norm).filter(Boolean)));
}

function cleanObject(obj = {}) {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    if (value !== undefined) out[key] = value;
  }
  return out;
}

function getDMSessionId(emailA, emailB) {
  const sorted = [emailA, emailB].sort();
  return `dm_${sorted[0]}_${sorted[1]}`;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const action = payload.action;

    if (action === 'migrateAnnouncementsToDM') {
      const user = await getNativeUser(base44);
      if (user?.role !== 'admin') {
        return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
      }
      if (payload.confirm_migration !== true) {
        return Response.json({ error: 'A migração altera e exclui avisos; confirme com confirm_migration=true após revisar o impacto.' }, { status: 400 });
      }

      const adminEmail = norm(user.email);
      const lunaEmail = 'luna@wr-edu.internal';
      const lunaName = 'Luna · Assistente digital';
      const distributionId = `luna-migration-${Date.now()}`;
      const searchText = payload.search_text || 'Eu sou a Luna';

      const announcements = await base44.asServiceRole.entities.Announcement.filter(
        { content: { $regex: searchText } },
        '-created_date',
        200
      );

      let migrated = 0;
      let failed = 0;
      const errors = [];

      for (const ann of announcements) {
        try {
          const studentEmail = String(ann.recipient_email || '').trim();
          if (!studentEmail) {
            errors.push({ id: ann.id, error: 'No recipient_email' });
            failed++;
            continue;
          }

          const sessionId = getDMSessionId(lunaEmail, studentEmail);
          const fullContent = ann.title
            ? `${ann.title}\n\n${ann.content}`
            : ann.content;

          await base44.asServiceRole.entities.ChatMessage.create({
            session_id: sessionId,
            author_name: lunaName,
            author_email: lunaEmail,
            content: fullContent,
            is_hand_raised: false,
            is_luna_distribution: true,
            distributed_by: adminEmail,
            distribution_id: distributionId,
          });

          await base44.asServiceRole.entities.Notification.create({
            recipient_email: studentEmail,
            sender_email: lunaEmail,
            sender_name: lunaName,
            message: `Você recebeu uma mensagem particular da coordenação: "${ann.title || 'Recado importante'}"`,
            type: 'wall_reply',
          });

          await base44.asServiceRole.entities.Announcement.delete(ann.id);
          migrated++;
        } catch (err) {
          errors.push({ id: ann.id, error: err.message });
          failed++;
        }
      }

      return Response.json({
        success: true,
        migrated,
        failed,
        total: announcements.length,
        errors: errors.length ? errors : undefined,
      });
    }

    if (action === 'lessonProgressUpsert') {
      const lessonId = payload.lesson_id;
      const studentEmail = norm(payload.student_email);
      const identifiers = uniqueNormList([studentEmail, ...(payload.student_identifiers || [])]);
      if (!lessonId || identifiers.length === 0) {
        return Response.json({ error: 'Dados do aluno ou da aula ausentes.' }, { status: 400 });
      }

      const records = await base44.asServiceRole.entities.LessonProgress.list('-updated_date', 5000);
      const existing = records.find((item) => item.lesson_id === lessonId && identifiers.includes(norm(item.student_email)));
      const canonicalStudentEmail = studentEmail || identifiers[0];
      const data = cleanObject({ lesson_id: lessonId, student_email: canonicalStudentEmail, ...payload.patch });

      const record = existing
        ? await base44.asServiceRole.entities.LessonProgress.update(existing.id, data)
        : await base44.asServiceRole.entities.LessonProgress.create(data);

      return Response.json({ success: true, record });
    }

    if (action === 'certificateSearch') {
      const code = payload.verification_code || payload.code;
      if (!certificateCodeVariants(code).length) {
        return Response.json({ error: 'Informe o código completo de autenticidade.' }, { status: 400 });
      }
      const records = await findCertificatesByVerificationCode(base44.asServiceRole.entities.CertificateRecord, code);
      if (records.length > 1) {
        return Response.json({ error: 'Há certificados com o mesmo código. A autenticidade precisa de revisão.' }, { status: 409 });
      }
      return Response.json({ success: true, records: records.map(publicCertificateRecord) });
    }

    if (action === 'certificateUpsert') {
      const user = await getNativeUser(base44);
      if (user?.role !== 'admin') {
        return Response.json({ error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
      }
      const data = cleanObject(payload.data || {});
      const verificationCode = normalizeCertificateCode(data.verification_code);
      const studentName = String(data.student_name || '').trim();
      if (!certificateCodeVariants(data.verification_code).length || !studentName || !data.course_name) {
        return Response.json({ error: 'Código, aluno e curso são obrigatórios para salvar o certificado.' }, { status: 400 });
      }

      const enrollment = { student_email: data.student_email, code: data.student_access_code, course: data.course_slug };
      data.verification_code = verificationCode;
      data.student_name = studentName;
      data.student_email = norm(data.student_email);
      data.student_access_code = String(data.student_access_code || '').trim();
      const store = base44.asServiceRole.entities.CertificateRecord;
      const records = await findCertificatesByVerificationCode(store, verificationCode);
      if (records.some((item) => !payload.id || item.id !== payload.id)) {
        return Response.json({ error: 'Código de autenticidade já utilizado por outro certificado.' }, { status: 409 });
      }
      // Nas novas emissões, reconsulte por matrícula antes de gravar; uma
      // edição explícita do registro resgatado não cria um novo diploma.
      if (!payload.id && enrollment.student_email && enrollment.course) {
        const existing = await findCertificatesForEnrollment(store, enrollment);
        const status = certificateEnrollmentStatus(existing, enrollment);
        if (status === 'issued') return Response.json({ error: 'Esta matrícula já possui certificado. Resgate o registro existente para editá-lo.' }, { status: 409 });
        if (status === 'ambiguous') return Response.json({ error: 'Certificado antigo ou vínculo conflitante exige revisão manual antes de emitir.' }, { status: 409 });
      }
      // Consultas e gravação não são atômicas: emissões concorrentes exigem
      // restrição de unicidade na plataforma e homologação em ambiente isolado.
      const record = payload.id ? await store.update(payload.id, data) : await store.create(data);
      return Response.json({ success: true, record });
    }

    if (action === 'listChatMessages') {
      const sessionId = String(payload.session_id || '').trim();
      if (!sessionId) return Response.json({ error: 'session_id obrigatório.' }, { status: 400 });
      const authorization = await authorizeChat(base44, payload, sessionId);
      if (authorization.error) return Response.json({ error: authorization.error }, { status: authorization.status });
      const records = await base44.asServiceRole.entities.ChatMessage.filter({ session_id: sessionId }, 'created_date', 300);
      if (hasAmbiguousDirectMessages(records, authorization)) {
        return Response.json({ error: 'A conversa contém autoria que não corresponde aos participantes. O histórico precisa de revisão.' }, { status: 409 });
      }
      return Response.json({ success: true, records });
    }

    if (action === 'setPresence') {
      const access = await authenticateAccessCode(base44, payload, { claimedEmailField: 'student_email' });
      if (!access) return Response.json({ error: 'Acesso não autorizado. Entre novamente com seu código completo.' }, { status: 401 });
      await base44.asServiceRole.entities.AccessCode.update(access.id, {
        is_online: payload.is_online === true,
        last_seen_at: new Date().toISOString(),
      });
      return Response.json({ success: true });
    }

    if (action === 'create') {
      const entity = payload.entity;
      if (!ALLOWED_ENTITIES.has(entity)) {
        return Response.json({ error: 'Área não permitida para salvamento.' }, { status: 400 });
      }
      const data = cleanObject(payload.data || {});

      if (entity === 'ChatMessage') {
        const sessionId = String(data.session_id || '').trim();
        if (!sessionId || typeof data.content !== 'string' || !data.content.trim()) {
          return Response.json({ error: 'Conversa e conteúdo são obrigatórios.' }, { status: 400 });
        }
        const authorization = await authorizeChat(base44, payload, sessionId);
        if (authorization.error) return Response.json({ error: authorization.error }, { status: authorization.status });
        // O aluno não pode declarar outro autor nem marcar uma mensagem como
        // distribuição administrativa da Luna.
        const message = authorization.role === 'admin' ? data : {
          session_id: sessionId,
          author_email: authorization.actor.email,
          author_name: authorization.actor.name,
          content: data.content,
          is_hand_raised: data.is_hand_raised === true,
        };
        const record = await base44.asServiceRole.entities.ChatMessage.create(message);
        return Response.json({ success: true, record });
      }

      if (entity === 'TaskSubmission') {
        const taskId = data.task_id;
        const identifiers = uniqueNormList([data.student_email, ...(payload.student_identifiers || [])]);
        const autoFeedback = preserveOrGenerateFeedback(
          data.feedback,
          null,
          taskScoreNote(taskId, 0, Boolean(data.quiz_answers?.length)),
        );
        const enrichedData = cleanObject({
          ...data,
          status: 'graded',
          feedback: autoFeedback,
        });

        if (taskId && identifiers.length > 0) {
          const records = await base44.asServiceRole.entities.TaskSubmission.list('-updated_date', 5000);
          const existing = records.find((item) => item.task_id === taskId && identifiers.includes(norm(item.student_email)));
          if (existing) {
            const merged = cleanObject({
              ...existing,
              ...enrichedData,
              student_email: norm(data.student_email) || norm(existing.student_email),
            });
            const record = await base44.asServiceRole.entities.TaskSubmission.update(existing.id, merged);
            return Response.json({ success: true, record, restored: true });
          }
        }

        const record = await base44.asServiceRole.entities.TaskSubmission.create(enrichedData);
        return Response.json({ success: true, record });
      }

      if (entity === 'ExamSubmission') {
        const examId = data.exam_id;
        const identifiers = uniqueNormList([data.student_email, ...(payload.student_identifiers || [])]);
        let record = null;

        if (examId && identifiers.length > 0) {
          const records = await base44.asServiceRole.entities.ExamSubmission.list('-submitted_at', 3000);
          const existing = records.find(
            (item) => item.exam_id === examId && identifiers.includes(norm(item.student_email)),
          );
          if (existing) {
            record = await base44.asServiceRole.entities.ExamSubmission.update(
              existing.id,
              cleanObject({ ...existing, ...data, student_email: norm(data.student_email) || norm(existing.student_email) }),
            );
          }
        }
        if (!record) {
          record = await base44.asServiceRole.entities.ExamSubmission.create(data);
        }
        const gradedRecord = await evaluateAndSaveExamSubmission(base44, record);
        return Response.json({ success: true, record: gradedRecord });
      }

      const record = await base44.asServiceRole.entities[entity].create(data);
      if (entity === 'ForumPost' || entity === 'ForumReply') {
        await autoReplyForumParticipation(base44, entity, record);
      }
      return Response.json({ success: true, record });
    }

    if (action === 'autoCorrectPending') {
      const identifiers = uniqueNormList([payload.student_email, ...(payload.student_identifiers || [])]);
      const filterByStudent = identifiers.length > 0;
      const course = String(payload.course || '').trim();
      if (!['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar'].includes(course)) {
        return Response.json({ error: 'Informe um curso válido para a autocorreção.' }, { status: 400 });
      }
      const service = base44.asServiceRole.entities;

      const [taskSubs, examSubs, tasks, exams] = await Promise.all([
        service.TaskSubmission.list('-updated_date', 2000),
        service.ExamSubmission.list('-submitted_at', 2000),
        course ? service.Task.filter({ course: course === 'tcc' ? { $in: ['tcc', null, ''] } : course }, '-created_date', 1000) : [],
        course ? service.Exam.filter({ course: course === 'tcc' ? { $in: ['tcc', null, ''] } : course }, '-created_date', 1000) : [],
      ]);
      // A atividade, e não o campo legado da entrega, é a fonte de verdade.
      const taskIds = new Set(tasks.filter((task) => (task.course || 'tcc') === course).map((task) => task.id));
      const examIds = new Set(exams.filter((exam) => (exam.course || 'tcc') === course).map((exam) => exam.id));

      let correctedTasks = 0;
      let correctedExams = 0;

      for (const sub of taskSubs) {
        if (course && !taskIds.has(sub.task_id)) continue;
        if (filterByStudent && !identifiers.includes(norm(sub.student_email))) continue;
        if (sub.status !== 'graded' || !sub.feedback) {
          const feedback = preserveOrGenerateFeedback(sub.feedback, null, taskScoreNote(sub.task_id, 0, Boolean(sub.quiz_answers?.length)));
          await base44.asServiceRole.entities.TaskSubmission.update(sub.id, { status: 'graded', feedback });
          correctedTasks++;
        }
      }

      for (const exSub of examSubs) {
        if (course && !examIds.has(exSub.exam_id)) continue;
        if (filterByStudent && !identifiers.includes(norm(exSub.student_email))) continue;
        if (exSub.status !== 'graded' || !exSub.feedback) {
          await evaluateAndSaveExamSubmission(base44, exSub);
          correctedExams++;
        }
      }

      return Response.json({
        success: true,
        correctedTasks,
        correctedExams,
      });
    }

    if (action === 'creditOfensiva') {
      return Response.json({ success: true });
    }

    if (action === 'updateForumReplyCount') {
      const postId = payload.post_id;
      const replyCount = Number(payload.reply_count || 0);
      if (!postId) return Response.json({ error: 'Publicação não informada.' }, { status: 400 });
      const record = await base44.asServiceRole.entities.ForumPost.update(postId, { reply_count: replyCount });
      return Response.json({ success: true, record });
    }

    return Response.json({ error: 'Ação inválida.' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}