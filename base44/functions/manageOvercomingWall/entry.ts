import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { syncAchievements } from '../../shared/wallAchievements.ts';
import { challengeResponseCourse } from '../../shared/courseProgress.js';
import { authenticateAccessCode } from '../../shared/accessCodeAuth.js';
import { getNativeUser } from '../../shared/adminReport.js';

const norm = (value) => String(value || '').trim().toLowerCase();

const PIN_MARKER_RE = /^📌\[PIN:(\d{4}-\d{2}-\d{2})\]\s*/;
const DAY_MS = 24 * 60 * 60 * 1000;

async function authenticatedUser(base44, payload) {
  const user = await authenticateAccessCode(base44, payload);
  if (!user) throw Object.assign(new Error('Acesso não autorizado.'), { status: 401 });
  return user;
}

async function adminAuth(base44, payload) {
  const user = await getNativeUser(base44);
  if (user?.role !== 'admin') {
    throw Object.assign(new Error('Acesso restrito a administradores autenticados no Base44.'), { status: 403 });
  }
  return { email: norm(user.email), name: user.full_name || 'Admin', full_name: user.full_name || 'Admin', course: payload.course || 'tcc' };
}

async function resolveRecipients(base44, payload, targetType) {
  const service = base44.asServiceRole.entities;
  const targetEntity = targetType === 'achievement' ? 'Achievement' : 'ChatMessage';
  let target = String(payload.target_id || '').startsWith('achievement-')
    ? null
    : await service[targetEntity].get(payload.target_id).catch(() => null);
  const claimedOwner = norm(payload.target_owner_email);
  if (!claimedOwner) return { recipients: [] };
  const mentioned = (target?.mentioned_emails || []).map(norm).filter(Boolean);
  if (mentioned.length) {
    return { recipients: mentioned.includes(claimedOwner) ? mentioned : [] };
  }
  const owner = norm(target?.student_email || target?.author_email);
  if (owner) return { recipients: owner === claimedOwner ? [owner] : [] };
  const codes = await service.AccessCode.filter({ student_email: claimedOwner }, '-created_date', 5);
  let known = codes.some((item) => norm(item.student_email) === claimedOwner);
  if (!known) {
    const all = await service.AccessCode.list('-created_date', 10000);
    known = all.some((item) => norm(item.student_email) === claimedOwner);
  }
  return { recipients: known ? [claimedOwner] : [] };
}


export default async function(req) {
  try {
    const base44 = createClientFromRequest(req); const payload = await req.json().catch(() => ({}));

    // ── Admin actions (no access code required) ──────────────────────────
    if (payload.action === 'adminResetContributionAwards') {
      await adminAuth(base44, payload);
      // A busca por uma palavra genérica podia apagar mensagens não relacionadas
      // em todos os cursos. Não exclua dados sem um plano auditável e homologado.
      return Response.json({ error: 'Remoção global de diamantes desativada por segurança.' }, { status: 409 });
    }
    if (payload.action === 'adminGrantContributionAward') {
      const admin = await adminAuth(base44, payload);
      const service = base44.asServiceRole.entities;
      const tuitionId = String(payload.tuition_id || '').trim();
      if (!tuitionId) return Response.json({ error: 'Selecione uma contribuição.' }, { status: 400 });
      const tuition = await service.Tuition.get(tuitionId).catch(() => null);
      const paidAmount = Number(tuition?.paid_amount);
      if (!tuition || tuition.status !== 'paid' || !Number.isFinite(paidAmount) || paidAmount <= 10) {
        return Response.json({ error: 'O Diamante exige uma contribuição voluntária quitada acima de R$ 10,00.' }, { status: 409 });
      }
      const email = norm(tuition.student_email);
      const dedupeKey = `tuition:${tuition.id}`;
      const prior = await service.Achievement.filter({ dedupe_key: dedupeKey }, '-created_date', 1);
      if (prior.length) return Response.json({ success: true, duplicate: true, achievement: prior[0] });
      const code = (await service.AccessCode.filter({ student_email: email }, '-created_date', 10)).find((item) => item.is_active !== false);
      const occurredAt = new Date().toISOString();
      const achievement = await service.Achievement.create({
        dedupe_key: dedupeKey,
        student_email: email,
        course: code?.course || payload.course || 'tcc',
        kind: 'tuition',
        title: 'Diamante da Contribuição',
        message: 'conquistou o Diamante da Contribuição por apoiar voluntariamente nossa comunidade. 💎',
        mentioned_emails: [email],
        source_id: tuition.id,
        occurred_at: occurredAt,
        student_feature_until: new Date(Date.parse(occurredAt) + 15 * DAY_MS).toISOString(),
        wall_highlight_until: new Date(Date.parse(occurredAt) + 7 * DAY_MS).toISOString(),
      });
      await service.Tuition.update(tuition.id, { wall_shared: true });
      return Response.json({ success: true, duplicate: false, achievement, grantedBy: admin.email });
    }
    if (payload.action === 'adminSettleAugust2026') {
      await adminAuth(base44, payload);
      // A rotina criava ou quitava mensalidades para todos os alunos e usava
      // primeiro nome como vínculo. Preservar dados financeiros até haver um
      // plano revisado, com identificação inequívoca e prévia auditável.
      return Response.json({ error: 'Baixa global de mensalidades desativada por segurança.' }, { status: 409 });
    }
    if (payload.action === 'adminDeleteMessage') {
      await adminAuth(base44, payload);
      const messageId = String(payload.message_id || '').trim();
      if (!messageId) return Response.json({ error: 'message_id obrigatório.' }, { status: 400 });
      await base44.asServiceRole.entities.ChatMessage.delete(messageId);
      return Response.json({ success: true, deleted: messageId });
    }
    if (payload.action === 'adminPinMessage') {
      const admin = await adminAuth(base44, payload);
      const messageId = String(payload.message_id || '').trim();
      const durationDays = Math.min(365, Math.max(1, Number(payload.duration_days) || 30));
      if (!messageId) return Response.json({ error: 'message_id obrigatório.' }, { status: 400 });
      const msg = await base44.asServiceRole.entities.ChatMessage.get(messageId).catch(() => null);
      if (!msg) return Response.json({ error: 'Mensagem não encontrada.' }, { status: 404 });
      const expiry = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      let content = String(msg.content || '').replace(PIN_MARKER_RE, '');
      content = `📌[PIN:${expiry}] ${content}`;
      await base44.asServiceRole.entities.ChatMessage.update(messageId, { content });
      return Response.json({ success: true, pinned_until: expiry, message_id: messageId });
    }
    if (payload.action === 'adminUnpinMessage') {
      const admin = await adminAuth(base44, payload);
      const messageId = String(payload.message_id || '').trim();
      if (!messageId) return Response.json({ error: 'message_id obrigatório.' }, { status: 400 });
      const msg = await base44.asServiceRole.entities.ChatMessage.get(messageId).catch(() => null);
      if (!msg) return Response.json({ error: 'Mensagem não encontrada.' }, { status: 404 });
      const content = String(msg.content || '').replace(PIN_MARKER_RE, '');
      await base44.asServiceRole.entities.ChatMessage.update(messageId, { content });
      return Response.json({ success: true, unpinned: messageId });
    }

    // ── Student actions (access code required) ────────────────────────────
    const user = await authenticatedUser(base44, payload);
    if (payload.action === 'bootstrap') {
      const service = base44.asServiceRole.entities;
      const course = payload.course || user.course || 'tcc';
      if (course !== (user.course || 'tcc')) return Response.json({ error: 'Curso não autorizado.' }, { status: 403 });
      const courseQuery = course === 'tcc' ? { $in: ['tcc', null, ''] } : course;
      const noRecipient = { $in: [null, ''] };
      const [allAccessCodes, messages, lessonProgresses, taskSubmissions, examSubmissions, challengeResponses, challengeDefinitions, forumPosts, pairings, lessons, tasks, exams, savedAchievements, shared, courseNotices, generalNotices, personalNotices, courseLiveSessions, generalLiveSessions, calendarEvents, reactions, allNotifications, personalPosts, readReceipts, monitorHistory] = await Promise.all([
        service.AccessCode.list('-created_date', 2000), service.ChatMessage.filter({ session_id: `class_chat_${course}` }, 'created_date', 150),
        service.LessonProgress.list('-created_date', 200), service.TaskSubmission.list('-created_date', 150), service.ExamSubmission.list('-submitted_at', 100),
        service.DailyChallengeResponse.list('-created_date', 150), service.DailyChallenge.list('-created_date', 2000), service.ForumPost.list('-created_date', 150), service.TherapistPairing.list('-updated_date', 100),
        service.RecordedLesson.list('-created_date', 500), service.Task.list('-created_date', 300), service.Exam.list('-created_date', 300),
        service.Achievement.filter({ course: courseQuery }, '-occurred_at', 150), service.WallPublication.filter({ course }, '-published_at', 50),
        service.Announcement.filter({ course: courseQuery, recipient_email: noRecipient }, '-created_date', 50),
        service.Announcement.filter({ is_general: true, recipient_email: noRecipient }, '-created_date', 50),
        service.Announcement.filter({ recipient_email: user.email }, '-created_date', 50),
        service.LiveSession.filter({ course: courseQuery }, '-scheduled_at', 50), service.LiveSession.filter({ is_general: true }, '-scheduled_at', 50), service.CalendarEvent.list('-date', 100),
        service.AchievementReaction.list('-created_date', 750), service.Notification.filter({ recipient_email: user.email }, '-created_date', 50),
        service.StudentWallPost.filter({ student_email: user.email }, '-published_at', 30), service.WallReadReceipt.filter({ reader_email: user.email }, '-read_at', 250),
        service.MonitorHistory.filter({ course: courseQuery }, '-period_start', 50),
      ]);
      const belongs = (item) => (item?.course || 'tcc') === course;
      // Contatos desativados permanecem reconhecíveis para leitura de DMs antigas.
      const courseCodes = allAccessCodes.filter((item) => belongs(item) && item.student_email);
      const emails = new Set(courseCodes.map((item) => norm(item.student_email)));
      // Nunca devolvemos códigos de acesso nem IDs de credencial de terceiros.
      const accessCodes = courseCodes.map((item) => ({
        id: `contact:${norm(item.student_email)}`, course: item.course || 'tcc', student_email: item.student_email,
        student_name: item.student_name, profile_name: item.profile_name,
        profile_photo_url: item.profile_photo_url, profile_avatar_color: item.profile_avatar_color,
        profile_avatar_emoji: item.profile_avatar_emoji, is_active: item.is_active,
        is_online: item.is_online, last_seen_at: item.last_seen_at,
      }));
      const courseLessons = lessons.filter(belongs);
      const courseTasks = tasks.filter(belongs);
      const courseExams = exams.filter(belongs);
      const lessonIds = new Set(courseLessons.map((item) => item.id));
      const taskIds = new Set(courseTasks.map((item) => item.id));
      const examIds = new Set(courseExams.map((item) => item.id));
      const challengeById = new Map(challengeDefinitions.map((item) => [item.id, item]));
      const activityRecords = {
        lessonProgresses: lessonProgresses.filter((item) => emails.has(norm(item.student_email)) && lessonIds.has(item.lesson_id)).map(({ id, student_email, lesson_id, watched, updated_date, created_date }) => ({ id, student_email, lesson_id, watched, updated_date, created_date })),
        taskSubmissions: taskSubmissions.filter((item) => emails.has(norm(item.student_email)) && taskIds.has(item.task_id)).map(({ id, student_email, task_id, submitted_at, created_date }) => ({ id, student_email, task_id, submitted_at, created_date })),
        examSubmissions: examSubmissions.filter((item) => emails.has(norm(item.student_email)) && examIds.has(item.exam_id)).map(({ id, student_email, exam_id, submitted_at, created_date }) => ({ id, student_email, exam_id, submitted_at, created_date })),
        challengeResponses: challengeResponses.filter((item) => emails.has(norm(item.student_email)) && challengeResponseCourse(item, challengeById) === course).map(({ id, student_email, challenge_id, updated_date, created_date, date }) => ({ id, student_email, challenge_id, course, updated_date, created_date, date })),
        // A origem é preservada mesmo após remover o conteúdo privado do post.
        forumPosts: forumPosts.filter((item) => emails.has(norm(item.author_email)) && belongs(item)).map(({ id, author_email, author_role, space, created_date }) => ({ id, author_email, author_role, space, course, created_date })),
        pairings: pairings.filter((item) => emails.has(norm(item.therapist_email)) || emails.has(norm(item.patient_email))).map(({ id, therapist_email, patient_email, therapist_submitted, patient_submitted, updated_date, created_date }) => ({ id, therapist_email, patient_email, therapist_submitted, patient_submitted, updated_date, created_date })),
        lessons: courseLessons.map(({ id, title, course }) => ({ id, title, course })),
        tasks: courseTasks.map(({ id, title, course }) => ({ id, title, course })),
        exams: courseExams.map(({ id, title, course }) => ({ id, title, course })),
      };
      const notices = [...new Map([...courseNotices, ...generalNotices, ...personalNotices]
        .filter((item) => item.type !== 'unlock_rule' && !String(item.title || '').startsWith('Solicitação de Certificado') && (item.recipient_email
          ? norm(item.recipient_email) === user.email
          : item.is_general === true || belongs(item)))
        .map((item) => [item.id, item])).values()];
      const liveSessions = [...new Map([...courseLiveSessions, ...generalLiveSessions]
        .filter((item) => item.is_general === true || belongs(item)).map((item) => [item.id, item])).values()];
      const visibleCalendar = calendarEvents.filter((item) => !item.student_email || norm(item.student_email) === user.email);
      const visibleReactions = reactions.filter((item) => emails.has(norm(item.target_owner_email)));
      const notifications = allNotifications.filter((item) => item.type === 'wall_reaction' || item.type === 'wall_reply');
      return Response.json({ success: true, accessCodes, messages, activityRecords, savedAchievements: savedAchievements.filter(belongs), institutionalRecords: { shared, notices, liveSessions, calendarEvents: visibleCalendar }, reactions: visibleReactions, notifications, personalPosts, readReceipts, monitorHistory });
    }
    if (payload.action === 'profiles') {
      const service = base44.asServiceRole.entities;
      const byCode = await service.StudentProfile.filter({ code_id: user.id }, '-created_date', 20);
      const byEmail = user.email ? await service.StudentProfile.filter({ student_email: user.email }, '-created_date', 20) : [];
      const records = [...byCode, ...byEmail].filter((item, index, all) => all.findIndex((candidate) => candidate.id === item.id) === index);
      return Response.json({ success: true, records });
    }
    if (payload.action === 'listReads') {
      const records = await base44.asServiceRole.entities.WallReadReceipt.filter({ reader_email: user.email }, '-read_at', 500);
      return Response.json({ success: true, records });
    }
    if (payload.action === 'markRead') {
      const highlightKey = String(payload.highlight_key || '').trim().slice(0, 400);
      if (!/^(personal|achievement):/.test(highlightKey)) return Response.json({ error: 'Destaque inválido.' }, { status: 400 });
      const dedupeKey = `${user.email}:${highlightKey}`;
      const prior = await base44.asServiceRole.entities.WallReadReceipt.filter({ dedupe_key: dedupeKey }, '-read_at', 1);
      if (!prior.length) await base44.asServiceRole.entities.WallReadReceipt.create({ dedupe_key: dedupeKey, reader_email: user.email, highlight_key: highlightKey, read_at: new Date().toISOString() });
      return Response.json({ success: true, duplicate: prior.length > 0 });
    }
    if (payload.action === 'sync') {
      if (payload.course && payload.course !== (user.course || 'tcc')) return Response.json({ error: 'Curso não autorizado.' }, { status: 403 });
      return Response.json({ success: true, ...(await syncAchievements(base44, user, payload.course)) });
    }
    if (payload.action === 'publish') {
      if (payload.course && payload.course !== (user.course || 'tcc')) return Response.json({ error: 'Curso não autorizado.' }, { status: 403 });
      const kind = String(payload.kind || 'achievement').trim().slice(0, 40);
      const title = String(payload.title || '').trim().slice(0, 160);
      const message = String(payload.message || '').trim().slice(0, 500);
      if (!message) return Response.json({ error: 'Informe a conquista que deseja compartilhar.' }, { status: 400 });
      const sourceId = String(payload.source_id || crypto.randomUUID()).trim().slice(0, 300);
      const dedupeKey = `shared:${norm(user.email)}:${sourceId}`;
      const prior = await base44.asServiceRole.entities.Achievement.filter({ dedupe_key: dedupeKey }, '-created_date', 1);
      if (prior.length) return Response.json({ success: true, duplicate: true, achievement: prior[0] });
      const achievement = await base44.asServiceRole.entities.Achievement.create({
        dedupe_key: dedupeKey, student_email: norm(user.email), course: payload.course || user.course || 'tcc',
        kind, title, message, source_id: sourceId, occurred_at: new Date().toISOString(),
      });
      return Response.json({ success: true, achievement });
    }
    if (payload.action === 'react') {
      const reaction = ['love', 'celebrate', 'applaud'].includes(payload.reaction) ? payload.reaction : null;
      const targetType = ['achievement', 'publication'].includes(payload.target_type) ? payload.target_type : null;
      if (!reaction || !targetType || !payload.target_id) return Response.json({ error: 'Interação inválida.' }, { status: 400 });
      const actor = norm(user.email);
      const { recipients } = await resolveRecipients(base44, payload, targetType);
      const owner = recipients[0] || '';
      if (!recipients.length) return Response.json({ error: 'Conteúdo não encontrado.' }, { status: 404 });
      if (recipients.includes(actor)) return Response.json({ error: 'Você não pode interagir com o próprio conteúdo.' }, { status: 400 });
      const dedupeKey = `${targetType}:${payload.target_id}:${actor}:${reaction}`;
      const prior = await base44.asServiceRole.entities.AchievementReaction.filter({ dedupe_key: dedupeKey }, '-created_date', 1);
      if (prior.length) return Response.json({ success: true, duplicate: true });
      const actorName = user.full_name || user.name || 'Uma pessoa da turma';
      await base44.asServiceRole.entities.AchievementReaction.create({ dedupe_key: dedupeKey, target_id: payload.target_id, target_type: targetType, target_owner_email: owner, actor_email: actor, actor_name: actorName, reaction });
      const verbs = { love: 'Amou', celebrate: 'Celebrou', applaud: 'Aplaudiu' };
      for (const recipient of recipients) {
        await base44.asServiceRole.entities.Notification.create({ recipient_email: recipient, sender_email: actor, sender_name: actorName, message: `${actorName} ${verbs[reaction]} sua ${targetType === 'achievement' ? 'Conquista' : 'Publicação'}`, type: 'wall_reaction', target_id: payload.target_id, reaction, is_read: false });
      }
      return Response.json({ success: true });
    }
    if (payload.action === 'reply') {
      const replyText = String(payload.reply_text || '').trim();
      const targetType = ['achievement', 'publication'].includes(payload.target_type) ? payload.target_type : null;
      if (!targetType || !payload.target_id || !replyText || replyText.length > 500) {
        return Response.json({ error: 'Resposta inválida. Escreva entre 1 e 500 caracteres.' }, { status: 400 });
      }
      const actor = norm(user.email);
      const { recipients } = await resolveRecipients(base44, payload, targetType);
      if (!recipients.length) {
        return Response.json({ error: 'Conteúdo não encontrado.' }, { status: 404 });
      }
      if (recipients.includes(actor)) return Response.json({ error: 'Você não pode responder à própria publicação.' }, { status: 400 });
      const actorName = user.full_name || user.name || 'Uma pessoa da turma';
      for (const recipient of recipients) {
        await base44.asServiceRole.entities.Notification.create({
          recipient_email: recipient,
          sender_email: actor,
          sender_name: actorName,
          message: `${actorName} respondeu à sua ${targetType === 'achievement' ? 'Conquista' : 'Publicação'}`,
          type: 'wall_reply',
          target_id: payload.target_id,
          reply_text: replyText,
          is_read: false,
        });
      }
      return Response.json({ success: true });
    }
    return Response.json({ error: 'Ação inválida.' }, { status: 400 });
  } catch (error) { return Response.json({ error: error.message || 'Erro interno.' }, { status: [401, 403].includes(error.status) ? error.status : 500 }); }
}