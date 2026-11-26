import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { isLegacyMsnAction, isSinceOvercomingWallCutoff } from '@/lib/overcomingWall';
import { personalizeWallNotice } from '@/lib/wallPersonalization';
import { buildProfileMap, resolveDisplayNameFromMaps } from '@/lib/avatarUtils';
import { isContributionAwardFeatured, isContributionWallHighlight } from '@/lib/contributionAwards';
import { COMMUNITY_COURSES, communityDestinations, communitySessionId, mergeCommunityMessages, sendCommunityMessages } from '@/lib/communityScope';
import { loadVisibleAnnouncements } from '@/lib/announcementVisibility';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { filterCourseRecords } from '@/lib/courseScope';
import { challengeResponseCourse } from '../../base44/shared/courseProgress.js';

const PIN_MARKER_RE = /^📌\[PIN:(\d{4}-\d{2}-\d{2})\]\s*/;
const HIDDEN_MESSAGE_IDS = new Set(['6ab063a728f1f7bc98693119', '6ab064bde799f6a6819fa784']);

/**
 * Base única do Mural de Superação.
 * A dashboard do aluno e o chat (aluno/admin) consomem exatamente os mesmos
 * registros, com os mesmos ids — por isso as reações, respostas e o histórico
 * aparecem espelhados nos dois lugares.
 */
export default function useOvercomingWall({ course, session, enabled = true }) {
  const queryClient = useQueryClient();
  const activeCourse = course || 'tcc';
  const chatSessionId = communitySessionId(activeCourse);
  const on = enabled && !!activeCourse;
  const isAdmin = session?.role === 'admin';
  // Uma sessão administrativa antiga pode carregar também um código. A
  // presença dele não deve reduzir a visão administrativa à turma do código.
  const customAccess = !isAdmin && !!(session?.code || session?.codeId);
  const adminCommunity = isAdmin;
  const messageQueryKey = adminCommunity ? ['overcoming-wall-messages', 'admin-geral'] : ['overcoming-wall-messages', chatSessionId];

  const { data: secureWallData, isLoading: secureLoading, error: secureError } = useQuery({
    queryKey: ['overcoming-wall-bootstrap', activeCourse, session?.email, session?.codeId || session?.code],
    queryFn: async () => {
      const response = await base44.functions.invoke('manageOvercomingWall', {
        action: 'bootstrap', course: activeCourse, actor_email: session?.email,
        access_code: session?.code, access_code_id: session?.codeId,
      });
      if (response.data?.error || response.data?.success === false) throw new Error(response.data.error || 'Falha ao carregar o mural.');
      return response.data;
    },
    enabled: on && customAccess,
    refetchInterval: 30000,
    staleTime: 15000,
  });

  const { data: directAccessCodes = [] } = useQuery({
    queryKey: ['overcoming-wall-access-codes', adminCommunity ? 'admin' : activeCourse],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 2000),
    enabled: on && !customAccess,
    staleTime: 5 * 60000,
  });
  const accessCodes = customAccess ? (secureWallData?.accessCodes || []) : directAccessCodes;

  const { data: studentProfiles = [] } = useQuery({
    queryKey: ['student-profiles-wall', activeCourse],
    queryFn: () => base44.entities.StudentProfile.list('-updated_date', 5000),
    enabled: on && !customAccess,
    staleTime: 5 * 60000,
  });

  const profileMap = useMemo(() => buildProfileMap(studentProfiles), [studentProfiles]);

  const { data: directMessages = [], isLoading: messagesLoading, error: messagesError } = useQuery({
    queryKey: messageQueryKey,
    queryFn: async () => {
      const courses = adminCommunity ? COMMUNITY_COURSES.map(({ id }) => id) : [activeCourse];
      const groups = await Promise.all(courses.map(async (item) => {
        const res = await base44.functions.invoke('saveStudentRecord', {
          action: 'listChatMessages', session_id: communitySessionId(item),
          actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId,
        });
        if (res.data?.error || res.data?.success === false) throw new Error(res.data.error || 'Falha ao carregar mensagens.');
        return res.data?.records || [];
      }));
      return mergeCommunityMessages(groups);
    },
    refetchInterval: 15000,
    staleTime: 10000,
    enabled: on && !customAccess,
  });
  const messages = customAccess ? (secureWallData?.messages || []) : directMessages;

  const { data: directActivityRecords } = useQuery({
    queryKey: ['overcoming-wall-activity', adminCommunity ? 'admin-geral' : activeCourse],
    queryFn: async () => {
      const lessonProgresses = await base44.entities.LessonProgress.list('-created_date', 400);
      const taskSubmissions = await base44.entities.TaskSubmission.list('-created_date', 300);
      const examSubmissions = await base44.entities.ExamSubmission.list('-submitted_at', 200);
      const challengeResponses = await base44.entities.DailyChallengeResponse.list('-created_date', 300);
      const challengeDefinitions = await base44.entities.DailyChallenge.list('-created_date', 2000);
      const forumPosts = await base44.entities.ForumPost.list('-created_date', 300);
      const pairings = await base44.entities.TherapistPairing.list('-updated_date', 200);
      const lessons = await base44.entities.RecordedLesson.list('-created_date', 500);
      const tasks = await base44.entities.Task.list('-created_date', 300);
      const exams = await base44.entities.Exam.list('-created_date', 300);
      return { lessonProgresses, taskSubmissions, examSubmissions, challengeResponses, challengeDefinitions, forumPosts, pairings, lessons, tasks, exams };
    },
    staleTime: 5 * 60000,
    enabled: on && !customAccess,
  });
  const activityRecords = customAccess ? secureWallData?.activityRecords : directActivityRecords;

  const { data: directAchievements = [] } = useQuery({
    queryKey: ['overcoming-wall-achievements', adminCommunity ? 'geral' : activeCourse],
    queryFn: () => adminCommunity
      ? base44.entities.Achievement.list('-occurred_at', 200)
      : base44.entities.Achievement.filter({ course: activeCourse }, '-occurred_at', 200),
    refetchInterval: 60000,
    staleTime: 30000,
    enabled: on && !customAccess,
  });
  const savedAchievements = customAccess ? (secureWallData?.savedAchievements || []) : directAchievements;

  const { data: directInstitutionalRecords } = useQuery({
    queryKey: ['overcoming-wall-institutional', adminCommunity ? 'geral' : activeCourse, session?.email],
    queryFn: async () => {
      const [shared, notices, liveSessions, calendarEvents] = await Promise.all([
        adminCommunity ? base44.entities.WallPublication.list('-published_at', 100) : base44.entities.WallPublication.filter({ course: activeCourse }, '-published_at', 100),
        loadVisibleAnnouncements(base44.entities.Announcement, { email: session?.email, course: activeCourse, isAdmin: adminCommunity }),
        loadSharedAreaRecords(base44.entities.LiveSession, { course: activeCourse, isAdmin: adminCommunity, sort: '-scheduled_at', limit: 100 }),
        base44.entities.CalendarEvent.list('-date', 200),
      ]);
      return { shared, notices, liveSessions, calendarEvents };
    },
    refetchInterval: 120000,
    staleTime: 60000,
    enabled: on && !customAccess,
  });
  const institutionalRecords = customAccess ? secureWallData?.institutionalRecords : directInstitutionalRecords;

  const { data: directReactions = [] } = useQuery({
    queryKey: ['overcoming-wall-reactions'],
    queryFn: () => base44.entities.AchievementReaction.list('-created_date', 1500),
    refetchInterval: 30000,
    staleTime: 15000,
    enabled: on && !customAccess,
  });
  const reactions = customAccess ? (secureWallData?.reactions || []) : directReactions;

  const { data: directNotifications = [] } = useQuery({
    queryKey: ['overcoming-wall-notifications', session?.email],
    queryFn: async () => {
      const records = await base44.entities.Notification.filter({ recipient_email: session.email }, '-created_date', 100);
      return records.filter((item) => item.type === 'wall_reaction' || item.type === 'wall_reply');
    },
    enabled: on && !customAccess && !!session?.email,
  });
  const notifications = customAccess ? (secureWallData?.notifications || []) : directNotifications;

  const { data: directPersonalPosts = [] } = useQuery({
    queryKey: ['student-wall-posts', session?.email],
    queryFn: () => base44.entities.StudentWallPost.filter(
      { student_email: session.email.trim().toLowerCase() },
      '-published_at',
      30
    ),
    refetchInterval: 60000,
    enabled: on && !customAccess && session?.role !== 'admin' && !!session?.email,
  });
  const personalPosts = customAccess ? (secureWallData?.personalPosts || []) : directPersonalPosts;

  const { data: directReadReceipts = [] } = useQuery({
    queryKey: ['overcoming-wall-reads', session?.email],
    queryFn: async () => {
      const response = await base44.functions.invoke('manageOvercomingWall', {
        action: 'listReads', actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId,
      });
      return response.data?.records || [];
    },
    enabled: false,
  });
  const readReceipts = customAccess ? (secureWallData?.readReceipts || []) : directReadReceipts;

  const { data: directMonitorHistory = [] } = useQuery({
    queryKey: ['overcoming-wall-monitors', adminCommunity ? 'geral' : activeCourse],
    queryFn: () => adminCommunity
      ? base44.entities.MonitorHistory.list('-period_start', 100)
      : filterCourseRecords(base44.entities.MonitorHistory, activeCourse, {}, '-period_start', 100),
    enabled: on && !customAccess,
  });
  const monitorHistory = customAccess ? (secureWallData?.monitorHistory || []) : directMonitorHistory;

  useEffect(() => {
    if (!on || customAccess) return;
    return base44.entities.ChatMessage.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] });
    });
  }, [on, queryClient, customAccess]);

  const communityEmails = useMemo(
    () => new Set(accessCodes.filter((code) => code.student_email && code.is_active !== false
      && (adminCommunity || (code.course || 'tcc') === activeCourse))
      .map((code) => String(code.student_email).trim().toLowerCase())),
    [accessCodes, activeCourse, adminCommunity],
  );

  const getStudentName = (email) => {
    const name = resolveDisplayNameFromMaps(email, profileMap, accessCodes);
    return name !== email ? name : 'Um aluno da turma';
  };

  const achievementPosts = useMemo(() => {
    if (!activityRecords) return [];
    const lessonById = Object.fromEntries(activityRecords.lessons.map((item) => [item.id, item]));
    const taskById = Object.fromEntries(activityRecords.tasks.map((item) => [item.id, item]));
    const examById = Object.fromEntries(activityRecords.exams.map((item) => [item.id, item]));
    const challengeById = new Map((activityRecords.challengeDefinitions || []).map((item) => [item.id, item]));
    const make = (record, kind, content, occurredAt, email = record.student_email, sourceCourse, isGeneral = false) => ({
      id: `achievement-${kind}-${record.id}`,
      feedType: 'achievement',
      course: sourceCourse || record.course || (isGeneral ? null : 'tcc'),
      isGeneral,
      studentEmail: email,
      studentName: getStudentName(email),
      mentionedEmails: [],
      content,
      occurredAt,
    });

    const persisted = savedAchievements.map((record) => ({
      id: record.id,
      feedType: 'achievement',
      course: record.course || 'tcc',
      studentEmail: record.student_email,
      studentName: getStudentName(record.student_email),
      mentionedEmails: record.mentioned_emails || [],
      isCollective: record.kind === 'monitor',
      kind: record.kind,
      content: record.message,
      occurredAt: record.occurred_at || record.created_date,
      studentFeatureUntil: record.student_feature_until,
      wallHighlightUntil: record.wall_highlight_until,
    }));

    return [
      ...persisted,
      ...activityRecords.lessonProgresses
        .filter((r) => r.watched && lessonById[r.lesson_id])
        .map((r) => make(r, 'lesson', `concluiu a aula “${lessonById[r.lesson_id].title}”.`, r.updated_date || r.created_date, r.student_email, lessonById[r.lesson_id].course || 'tcc')),
      ...activityRecords.taskSubmissions
        .filter((r) => taskById[r.task_id])
        .map((r) => make(r, 'task', `respondeu a tarefa “${taskById[r.task_id].title}”.`, r.submitted_at || r.created_date, r.student_email, taskById[r.task_id].course || 'tcc')),
      ...activityRecords.examSubmissions
        .filter((r) => examById[r.exam_id])
        .map((r) => make(r, 'exam', `concluiu “${examById[r.exam_id].title}”.`, r.submitted_at || r.created_date, r.student_email, examById[r.exam_id].course || 'tcc')),
      ...activityRecords.challengeResponses
        .map((r) => ({ record: r, source: customAccess ? r.course : challengeResponseCourse(r, challengeById) }))
        .filter(({ source }) => source)
        .map(({ record, source }) => make(record, 'challenge', 'venceu mais uma etapa da ofensiva diária.', record.updated_date || record.created_date || record.date, record.student_email, source)),
      ...activityRecords.forumPosts
        .filter((r) => r.author_role !== 'teacher')
        .map((r) => make(r, r.space === 'debates' ? 'debate' : 'forum', r.space === 'debates' ? 'participou da sala de debates.' : 'compartilhou conhecimento no fórum.', r.created_date, r.author_email, r.course || 'tcc')),
      ...activityRecords.pairings.flatMap((r) => [
        r.therapist_submitted && make({ ...r, id: `${r.id}-therapist` }, 'report', 'concluiu seu relato como terapeuta da semana.', r.updated_date || r.created_date, r.therapist_email, null, true),
        r.patient_submitted && make({ ...r, id: `${r.id}-patient` }, 'report', 'concluiu seu relato como paciente da semana.', r.updated_date || r.created_date, r.patient_email, null, true),
      ].filter(Boolean)),
    ]
      .filter((post) => (adminCommunity || post.isGeneral || post.course === activeCourse)
        && communityEmails.has(String(post.studentEmail || '').trim().toLowerCase()) && isSinceOvercomingWallCutoff(post.occurredAt))
      .filter((post, index, posts) => posts.findIndex((c) => c.studentEmail === post.studentEmail && c.course === post.course && c.content === post.content) === index);
  }, [activityRecords, savedAchievements, accessCodes, communityEmails, profileMap, adminCommunity, activeCourse, customAccess]);

  const institutionalPosts = useMemo(() => {
    if (!institutionalRecords) return [];
    const now = Date.now();
    const upcomingLimit = now + 45 * 24 * 60 * 60 * 1000;
    const recentLimit = now - 45 * 24 * 60 * 60 * 1000;
    return [
      ...institutionalRecords.shared.map((item) => ({ ...item, feedType: 'institutional', icon: 'share', occurredAt: item.published_at || item.created_date })),
      ...institutionalRecords.notices
        .filter((item) => item.type !== 'unlock_rule' && !item.recipient_email && new Date(item.created_date).getTime() >= recentLimit)
        .map((item) => personalizeWallNotice(item, session?.email, getStudentName))
        .map((item) => ({ id: `notice-${item.id}`, feedType: 'institutional', icon: 'notice', title: item.title || 'Recado importante', content: item.content, occurredAt: item.created_date })),
      ...institutionalRecords.liveSessions
        .filter((item) => { const date = new Date(item.scheduled_at).getTime(); return date >= now && date <= upcomingLimit; })
        .map((item) => ({ id: `live-${item.id}`, feedType: 'institutional', icon: 'event', title: 'Próximo evento', content: `${item.title} • ${new Date(item.scheduled_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`, occurredAt: item.created_date || item.scheduled_at })),
      ...institutionalRecords.calendarEvents
        .filter((item) => {
          const rawDate = item.date || item.event_date;
          const date = rawDate ? new Date(`${rawDate}T${item.time || item.event_time || '12:00'}`).getTime() : 0;
          return date >= now && date <= upcomingLimit && (!item.student_email || item.student_email === session?.email);
        })
        .map((item) => ({ id: `calendar-${item.id}`, feedType: 'institutional', icon: 'event', title: 'Compromisso próximo', content: `${item.title} • ${new Date(`${item.date || item.event_date}T${item.time || item.event_time || '12:00'}`).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`, occurredAt: item.created_date || item.date || item.event_date })),
    ].filter((item, index, items) => item.content && items.findIndex((c) => c.id === item.id) === index);
  }, [institutionalRecords, session?.email, accessCodes, profileMap]);

  // ── Pin logic: messages com 📌[PIN:YYYY-MM-DD] no início ficam no topo ──
  const isPinnedMsg = (msg) => {
    const match = String(msg?.content || '').match(PIN_MARKER_RE);
    if (!match) return false;
    const expiry = new Date(match[1] + 'T23:59:59Z').getTime();
    return Date.now() <= expiry;
  };
  const getPinnedUntil = (msg) => {
    const match = String(msg?.content || '').match(PIN_MARKER_RE);
    return match ? match[1] : null;
  };
  const stripPinMarker = (content) => String(content || '').replace(PIN_MARKER_RE, '');

  // Feed único (mais recente primeiro) — a mesma lista nas duas telas.
  const feed = useMemo(() => [
    ...notifications.map((item) => ({ ...item, id: `notification-${item.id}`, feedType: 'notification', occurredAt: item.created_date })),
    ...personalPosts.map((item) => ({ ...item, id: `personal-${item.id}`, feedType: 'personal', occurredAt: item.published_at || item.created_date })),
    ...institutionalPosts,
    ...achievementPosts,
    ...messages
      .filter((message) => !isLegacyMsnAction(message) && !HIDDEN_MESSAGE_IDS.has(message.id))
      .map((message) => {
        const pinned = isPinnedMsg(message);
        return {
          ...message,
          content: pinned ? stripPinMarker(message.content) : message.content,
          feedType: 'encouragement',
          occurredAt: message.created_date || message.updated_date,
          isPinned: pinned,
          pinnedUntil: pinned ? getPinnedUntil(message) : null,
        };
      }),
  ].sort((a, b) => {
    const aPersonalAward = isContributionAwardFeatured(a, session?.email);
    const bPersonalAward = isContributionAwardFeatured(b, session?.email);
    if (aPersonalAward !== bPersonalAward) return aPersonalAward ? -1 : 1;
    const aWallHighlight = isContributionWallHighlight(a);
    const bWallHighlight = isContributionWallHighlight(b);
    if (aWallHighlight !== bWallHighlight) return aWallHighlight ? -1 : 1;
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.occurredAt || 0) - new Date(a.occurredAt || 0);
  }), [notifications, personalPosts, institutionalPosts, achievementPosts, messages, session?.email]);

  const sharedPublications = institutionalRecords?.shared || [];

  // ── Admin mutations: delete / pin / unpin ─────────────────────────────
  const adminDeleteMessageMutation = useMutation({
    mutationFn: (messageId) => base44.functions.invoke('manageOvercomingWall', {
      action: 'adminDeleteMessage', admin_email: session?.email, message_id: messageId,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] });
      toast.success('Mensagem excluída do mural.');
    },
    onError: (error) => toast.error(error?.message || 'Não foi possível excluir.'),
  });

  const adminPinMessageMutation = useMutation({
    mutationFn: ({ messageId, durationDays }) => base44.functions.invoke('manageOvercomingWall', {
      action: 'adminPinMessage', admin_email: session?.email, message_id: messageId, duration_days: durationDays,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] });
      toast.success('Publicação fixada no topo do mural.');
    },
    onError: (error) => toast.error(error?.message || 'Não foi possível fixar.'),
  });

  const adminUnpinMessageMutation = useMutation({
    mutationFn: (messageId) => base44.functions.invoke('manageOvercomingWall', {
      action: 'adminUnpinMessage', admin_email: session?.email, message_id: messageId,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] });
      toast.success('Publicação desafixada.');
    },
    onError: (error) => toast.error(error?.message || 'Não foi possível desafixar.'),
  });

  const reactMutation = useMutation({
    mutationFn: (payload) => base44.functions.invoke('manageOvercomingWall', { action: 'react', actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId, ...payload }),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['overcoming-wall-reactions'] });
      toast.success(response?.data?.duplicate ? 'Você já registrou esta reação.' : 'Sua reação foi enviada!');
    },
    onError: (error) => toast.error(error?.message || 'Não foi possível enviar a reação.'),
  });

  const replyMutation = useMutation({
    mutationFn: (payload) => base44.functions.invoke('manageOvercomingWall', { action: 'reply', actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId, ...payload }),
    onSuccess: () => toast.success('Resposta enviada somente para a pessoa escolhida.'),
    onError: (error) => toast.error(error?.message || 'Não foi possível enviar a resposta.'),
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (/** @type {string | { content: string, destination?: string }} */ value) => {
      const content = typeof value === 'string' ? value : value?.content;
      const destination = typeof value === 'string' ? activeCourse : value?.destination;
      const courses = adminCommunity ? communityDestinations(destination, activeCourse) : [activeCourse];
      return sendCommunityMessages(courses, (item) => base44.functions.invoke('saveStudentRecord', {
        action: 'create',
        entity: 'ChatMessage',
        actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId,
        data: {
          session_id: communitySessionId(item),
          author_name: session?.name || 'Aluno',
          author_email: session?.email || session?.code || '',
          content,
          is_hand_raised: false,
        },
      }));
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] }),
        queryClient.invalidateQueries({ queryKey: ['overcoming-wall-bootstrap'] }),
      ]);
    },
  });

  const refreshMessages = () => {
    queryClient.invalidateQueries({ queryKey: ['overcoming-wall-messages'] });
    queryClient.invalidateQueries({ queryKey: ['overcoming-wall-bootstrap'] });
  };

  const markHighlightReadMutation = useMutation({
    mutationFn: (highlight_key) => base44.functions.invoke('manageOvercomingWall', {
      action: 'markRead', actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId, highlight_key,
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['overcoming-wall-reads', session?.email] }),
    onError: (error) => toast.error(error?.message || 'Não foi possível marcar o lembrete como lido.'),
  });

  return {
    chatSessionId,
    accessCodes,
    messages,
    isLoading: on && (customAccess ? secureLoading : messagesLoading),
    error: customAccess ? secureError : messagesError,
    feed,
    reactions,
    sharedPublications,
    achievementPosts,
    readReceipts,
    monitorHistory,
    markHighlightReadMutation,
    reactMutation,
    replyMutation,
    sendMessageMutation,
    refreshMessages,
    getStudentName,
    profileMap,
    isAdmin,
    adminDeleteMessageMutation,
    adminPinMessageMutation,
    adminUnpinMessageMutation,
  };
}

export function useDisplayNameResolver(course) {
  const { data: profiles = [] } = useQuery({
    queryKey: ['display-name-profiles', course || 'all'],
    queryFn: () => base44.entities.StudentProfile.list('-updated_date', 10000),
    staleTime: 60000,
  });

  const { data: accessCodes = [] } = useQuery({
    queryKey: ['display-name-codes', course || 'all'],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 5000),
    staleTime: 60000,
  });

  const profileMap = useMemo(() => buildProfileMap(profiles), [profiles]);

  const getDisplayName = (email) => {
    if (!email) return '';
    const name = resolveDisplayNameFromMaps(email, profileMap, accessCodes);
    return name !== email ? name : email;
  };

  return { getDisplayName, profileMap, accessCodes, profiles };
}
