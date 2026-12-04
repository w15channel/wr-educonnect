import React, { useEffect } from 'react';
import { loadVisibleAnnouncements } from '@/lib/announcementVisibility';
import { isIncomingDirectMessage } from '@/lib/lunaDM';
import { monitorEnrollments, newMonitorBatch } from '@/lib/monitorHistory';
import { useOutletContext, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';
import { adminApi } from '@/lib/adminApi';
import { FileText, Users, Trophy, Activity, Bell, BookOpen, ArrowRight, AlertTriangle, RefreshCw, Crown, Heart, Send, Smile, Sparkles, PartyPopper, Hand, MessageCircle, Share2, Gem, Pin } from 'lucide-react';
import ServicosCard from '@/components/dashboard/ServicosCard';
import LessonCommentsPanel from '@/components/dashboard/LessonCommentsPanel';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { buildParticipationRanking } from '@/lib/participationUtils';
import useRankingPodcasts from '@/hooks/useRankingPodcasts';
import useRankingChallenges from '@/hooks/useRankingChallenges';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { getAvatarPrefixedName, getInitials, resolveAvatarEmoji, buildProfileMap, resolveDisplayNameFromMaps } from '@/lib/avatarUtils';
import useOvercomingWall from '@/hooks/useOvercomingWall';
import { format, addDays } from 'date-fns';
import useApostilaModuleUnlocks from '@/hooks/useApostilaModuleUnlocks';
import { ptBR } from 'date-fns/locale';
import { publishToStudentWallBatch } from '@/lib/studentWallPost';
import useModuleTrophies from '@/hooks/useModuleTrophies';
import ModuleTrophies from '@/components/achievements/ModuleTrophies';
import LunaDashboardGreetingVoice from '@/components/dashboard/LunaDashboardGreetingVoice';
import TuitionPlanCard from '@/components/tuitions/TuitionPlanCard';
import { isContributionAwardFeatured, isContributionWallHighlight } from '@/lib/contributionAwards';
import useSocialIdentity from '@/hooks/useSocialIdentity';


const isTaskAvailable = (task, moduleUnlocked = []) =>
  !task.module_number || moduleUnlocked[Number(task.module_number) - 1];
const MINI_CHAT_EMOJIS = ['😀', '😁', '😂', '😊', '😍', '😘', '🤗', '🤩', '😎', '🥳', '🤝', '👏', '🙌', '💪', '🫶', '❤️', '🔥', '✨', '🎉', '🌟', '💡', '📚', '🧠', '🚀', '☕', '🌈', '🙏', '🤔', '😅', '😮', '😢', '👍', '👌', '🙋', '✅', '🎯', '💬', '📝', '🎓', '🌻', '🦋', '🌙'];

function useScopedPrefix() {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'student' || parts[0] === 'adm') {
    return `/${parts[0]}`;
  }
  return '';
}

/** @param {{ title: string, value: React.ReactNode, icon: React.ElementType, iconBg: string, to: string, subtitle?: string, pulse?: boolean }} props */
function StatCard({ title, value, icon: Icon, iconBg, to, subtitle, pulse }) {
  const navigate = useNavigate();
  const prefix = useScopedPrefix();
  return (
    <button
      onClick={() => navigate(prefix + to)}
      className="group bg-card rounded-2xl border border-border p-4 sm:p-5 text-left hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 w-full">
      
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg} group-hover:scale-110 transition-transform`}>
          <Icon size={18} className="text-white" />
        </div>
        {pulse && <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full border border-red-100">
          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" /> AO VIVO
        </span>}
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs font-medium text-muted-foreground mt-0.5">{title}</p>
      {subtitle &&
      <p className="text-xs text-primary mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {subtitle} <ArrowRight size={11} />
        </p>
      }
    </button>);

}

export default function Dashboard() {
  const { user: session } = useOutletContext();
  const navigate = useNavigate();
  const prefix = useScopedPrefix();
  const scoped = (p) => prefix + p;
  const queryClient = useQueryClient();
  const isTeacher = session?.role === 'admin';
  const { firstName: socialFirstName, isLoading: isSocialIdentityLoading } = useSocialIdentity(session);
  const userCourse = session?.course;
  const { data: rankingPodcasts = [], isLoading: podcastsLoading, error: podcastsError } = useRankingPodcasts(isTeacher ? null : userCourse || 'tcc');
  const { byEmail: moduleTrophiesByEmail } = useModuleTrophies(isTeacher ? null : userCourse || 'tcc');
  const [refreshing, setRefreshing] = React.useState(false);
  const [monitorSelectMode, setMonitorSelectMode] = React.useState(false);
  const [selectedMonitorEmails, setSelectedMonitorEmails] = React.useState(new Set());
  const [savingMonitors, setSavingMonitors] = React.useState(false);
  const [importingPoints, setImportingPoints] = React.useState(false);
  const [draggedEmail, setDraggedEmail] = React.useState(null);
  const [customRanking, setCustomRanking] = React.useState([]);
  const [scoreDrafts, setScoreDrafts] = React.useState({});
  const [manualScoreEmails, setManualScoreEmails] = React.useState(new Set());
  const [miniChatText, setMiniChatText] = React.useState('');
  const [showMiniChatEmojiPicker, setShowMiniChatEmojiPicker] = React.useState(false);
  const [replyTarget, setReplyTarget] = React.useState(null);
  const [replyText, setReplyText] = React.useState('');


  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('wr_lobby_music_enabled', 'off');
    }
  }, []);

  // Ranking definido exclusivamente pela soma total de atividades realizadas

  const toggleMonitorEmail = (email) => {
    setSelectedMonitorEmails((prev) => {
      const next = new Set(prev);
      if (next.has(email)) {next.delete(email);return next;}
      if (next.size >= 3) {return prev;}
      next.add(email);
      return next;
    });
  };

  const { data: tasks = [] } = useQuery({
    queryKey: ['dashboard-current-tasks', userCourse || 'tcc'],
    queryFn: () => filterCourseRecords(base44.entities.Task, userCourse || 'tcc', {}, '-created_date', 300),
    enabled: !isTeacher,
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['dashboard-submissions', isTeacher ? 'admin' : session?.email || session?.code],
    queryFn: () => base44.entities.TaskSubmission.filter(
      isTeacher ? {} : { student_email: session?.email || '' },
      '-created_date',
      isTeacher ? 1000 : 50
    ),
    enabled: !!session
  });

  const { data: allTaskSubmissions = [], isLoading: submissionsLoading, error: submissionsError } = useQuery({
    queryKey: ['dashboard-all-task-subs', userCourse || 'all'],
    queryFn: () => base44.entities.TaskSubmission.list('-created_date', 2000),
  });

  const { data: allLessonProgresses = [], isLoading: progressLoading, error: progressError } = useQuery({
    queryKey: ['dashboard-all-lesson-progress'],
    queryFn: () => base44.entities.LessonProgress.list('-created_date', 3000),
  });
  const { data: rankingLessons = [], isLoading: lessonsLoading, error: lessonsError } = useQuery({
    queryKey: ['dashboard-ranking-lessons', 'geral'],
    queryFn: () => base44.entities.RecordedLesson.list('order', 1000),
    enabled: isTeacher,
  });
  const { data: rankingTasks = [], isLoading: tasksLoading, error: tasksError } = useQuery({
    queryKey: ['dashboard-ranking-tasks', 'geral'],
    queryFn: () => base44.entities.Task.list('-created_date', 1000),
    enabled: isTeacher,
  });

  const { data: allExams = [], isLoading: examsLoading, error: examsError } = useQuery({
    queryKey: ['dashboard-all-exams', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => isTeacher
      ? base44.entities.Exam.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Exam, userCourse || 'tcc', {}, '-created_date', 300),
  });

  const { data: allExamSubmissions = [], isLoading: examSubsLoading, error: examSubsError } = useQuery({
    queryKey: ['dashboard-all-exam-subs', isTeacher ? 'geral' : userCourse || 'tcc', allExams.map((exam) => exam.id)],
    queryFn: () => isTeacher ? base44.entities.ExamSubmission.list('-submitted_at', 2000)
      : filterByParentIds(base44.entities.ExamSubmission, 'exam_id', allExams.map((exam) => exam.id), {}, '-submitted_at', 2000),
    enabled: isTeacher || allExams.length > 0,
  });

  const { data: allForumPosts = [], isLoading: postsLoading, error: postsError } = useQuery({
    queryKey: ['dashboard-all-forum-posts', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => isTeacher
      ? base44.entities.ForumPost.list('-created_date', 1500)
      : filterCourseRecords(base44.entities.ForumPost, userCourse || 'tcc', {}, '-created_date', 1500),
  });

  const { data: allForumReplies = [], isLoading: repliesLoading, error: repliesError } = useQuery({
    queryKey: ['dashboard-all-forum-replies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date', 2000),
  });

  const { data: allMentorships = [], isLoading: mentorshipsLoading, error: mentorshipsError } = useQuery({
    queryKey: ['dashboard-all-mentorships', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => loadSharedAreaRecords(base44.entities.Mentorship, { course: userCourse || 'tcc', isAdmin: isTeacher, sort: '-date', limit: 500 }),
  });

  const { dailyChallenges, challengeResponses: allChallengeResponses, isLoading: challengesLoading, error: challengesError } = useRankingChallenges(isTeacher ? null : userCourse || 'tcc');

  const { data: publishedScores = [], isLoading: profilesLoading, error: profilesError } = useQuery({
    queryKey: ['student-profiles-score-overview'],
    queryFn: () => base44.entities.StudentProfile.list('-updated_date', 10000)
  });

  const { data: therapistPairings = [], isLoading: pairingsLoading, error: pairingsError } = useQuery({
    queryKey: ['therapist-pairings-dashboard'],
    queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 500)
  });

  const { data: accessCodes = [], isLoading: codesLoading, error: codesError } = useQuery({
    queryKey: ['access-codes'],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 2000)
  });

  // ── Resolvedor de nomes sociais (nickname → profile_name → full_name → student_name) ──
  const profileMap = React.useMemo(() => buildProfileMap(publishedScores), [publishedScores]);
  const getDisplayName = (email) => {
    const name = resolveDisplayNameFromMaps(email, profileMap, accessCodes);
    return name !== email ? name : email;
  };

  // Mural de Superação — base única compartilhada com o chat da turma.
  const wall = useOvercomingWall({ course: userCourse || 'tcc', session, enabled: !isTeacher && !!session?.email });
  const wallReactions = wall.reactions;

  // ── Detecção de mensagens privadas (DM) não lidas para alerta no mural ──
  const { data: recentDMs = [] } = useQuery({
    queryKey: ['dm-unread-check', session?.email],
    queryFn: () => base44.entities.ChatMessage.list('-created_date', 500),
    enabled: !isTeacher && !!session?.email,
    refetchInterval: 30000,
    staleTime: 20000,
  });

  const studentEmailLower = (session?.email || '').toLowerCase().trim();
  const dmLastSeenKey = `wr_dm_last_seen_${studentEmailLower}`;
  const dmLastSeen = typeof window !== 'undefined' ? localStorage.getItem(dmLastSeenKey) || '0' : '0';

  const unreadDMs = React.useMemo(() => {
    if (!recentDMs.length || !studentEmailLower) return [];
    return recentDMs.filter((msg) => isIncomingDirectMessage(msg, studentEmailLower))
      .filter((msg) => new Date(msg.created_date || 0).getTime() > new Date(dmLastSeen).getTime());
  }, [recentDMs, studentEmailLower, dmLastSeen]);

  const unreadDMCount = unreadDMs.length;

  const markDMsAsRead = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(dmLastSeenKey, new Date().toISOString());
    }
  };

  const { data: lessons = [] } = useQuery({
    queryKey: ['dashboard-current-lessons', userCourse || 'tcc'],
    queryFn: () => filterCourseRecords(base44.entities.RecordedLesson, userCourse || 'tcc', {}, 'order', 300),
    enabled: !isTeacher,
  });

  const { data: progresses = [] } = useQuery({
    queryKey: ['lesson-progress', session?.email],
    queryFn: () => base44.entities.LessonProgress.filter({ student_email: session?.email }, '-created_date', 200),
    enabled: !isTeacher && !!session?.email
  });

  const { moduleUnlocked } = useApostilaModuleUnlocks(userCourse, session);

  useEffect(() => {
    if (isTeacher || !session?.email) return;
    const email = String(session.email).trim().toLowerCase();
    const candidates = accessCodes.filter((code) => String(code.student_email || '').trim().toLowerCase() === email
      && (code.course || 'tcc') === (userCourse || 'tcc') && code.is_active !== false);
    const myCode = candidates.find((code) => code.id === session.codeId)
      || candidates.find((code) => String(code.code || '').toUpperCase() === String(session.code || '').toUpperCase())
      || candidates[0];
    if (!myCode?.id) return;
    const markOnline = () => base44.entities.AccessCode.update(myCode.id, { is_online: true, last_seen_at: new Date().toISOString() });
    markOnline();
    const timer = setInterval(markOnline, 30000);
    return () => clearInterval(timer);
  }, [accessCodes, isTeacher, session?.email, session?.code, session?.codeId, userCourse]);

  const { data: announcements = [] } = useQuery({
    queryKey: ['visible-announcements', isTeacher ? 'admin' : session?.email, isTeacher ? 'geral' : userCourse || 'tcc', 20],
    queryFn: () => loadVisibleAnnouncements(base44.entities.Announcement, { email: session?.email, course: userCourse || 'tcc', isAdmin: isTeacher, limit: 20 }),
  });

  const visibleTasks = isTeacher ? tasks : tasks.filter((task) => !task.is_hidden);
  const visibleLessons = isTeacher ? lessons : lessons.filter((lesson) => !lesson.is_hidden);

  const pendingTasks = isTeacher ?
  submissions.filter((s) => s.status === 'submitted').length :
  visibleTasks.filter((t) => isTaskAvailable(t, moduleUnlocked) && !submissions.find((s) => s.task_id === t.id)).length;

  const studentCount = isTeacher
    ? new Set(accessCodes.filter((c) => c.is_active && c.student_email).map((c) => c.student_email.trim().toLowerCase())).size
    : accessCodes.filter((c) => c.is_active && (!userCourse || c.course === userCourse || (userCourse === 'tcc' && !c.course))).length;
  const getTherapistContact = (email) => {
    const profile = publishedScores.find((p) => p.student_email === email);
    return profile?.whatsapp || profile?.email || email || 'contato não informado';
  };

  React.useEffect(() => {
    if (isTeacher || !session?.email || therapistPairings.length === 0) return;
    const latestPairingDate = therapistPairings
      .filter((p) => p.is_published === true)
      .reduce((max, p) => (!max || p.pairing_date > max ? p.pairing_date : max), null);
    if (!latestPairingDate) return;
    const entries = therapistPairings
      .filter((p) => p.is_published === true && p.pairing_date === latestPairingDate)
      .flatMap((p) => {
        const therapistName = p.therapist_name || p.therapist_email;
        const patientName = p.patient_name || p.patient_email;
        if (p.therapist_email === session.email) {
          return [{
            studentEmail: p.therapist_email,
            title: 'Sua dupla desta semana',
            message: `${therapistName}, você é o(a) terapeuta de ${patientName} nesta rodada do Terapeuta da Semana. Contato do paciente: ${getTherapistContact(p.patient_email)}.`,
            sourceType: 'therapist_pairing',
            sourceId: p.id,
            relatedEmail: p.patient_email,
            relatedName: patientName,
          }];
        }
        if (p.patient_email === session.email) {
          return [{
            studentEmail: p.patient_email,
            title: 'Sua dupla desta semana',
            message: `${patientName}, seu(sua) terapeuta nesta rodada do Terapeuta da Semana é ${therapistName}. Contato do terapeuta: ${getTherapistContact(p.therapist_email)}.`,
            sourceType: 'therapist_pairing',
            sourceId: p.id,
            relatedEmail: p.therapist_email,
            relatedName: therapistName,
          }];
        }
        return [];
      });
    if (entries.length > 0) {
      publishToStudentWallBatch(entries).then(() => {
        queryClient.invalidateQueries({ queryKey: ['student-wall-posts'] });
      });
    }
  }, [isTeacher, session?.email, therapistPairings.map(p => `${p.id}:${p.is_published}`).join('|'), publishedScores.length]);

  const lessonIds = new Set(visibleLessons.map((l) => l.id));
  const watchedCount = progresses.filter((p) => p.watched && lessonIds.has(p.lesson_id)).length;
  const progressPct = visibleLessons.length > 0 ? Math.round(watchedCount / visibleLessons.length * 100) : 0;

  const ranking = React.useMemo(
    () =>
      buildParticipationRanking(
        accessCodes,
        publishedScores,
        {
          lessons: isTeacher ? rankingLessons : lessons,
          podcasts: rankingPodcasts,
          lessonProgresses: allLessonProgresses,
          tasks: isTeacher ? rankingTasks : tasks,
          taskSubmissions: allTaskSubmissions,
          exams: allExams,
          examSubmissions: allExamSubmissions,
          forumPosts: allForumPosts,
          forumReplies: allForumReplies,
          mentorships: allMentorships,
          therapistPairings,
          challengeResponses: allChallengeResponses,
          dailyChallenges,
        },
        { course: isTeacher ? null : userCourse || 'tcc' }
      ),
    [
      accessCodes,
      publishedScores,
      rankingLessons,
      rankingPodcasts,
      lessons,
      allLessonProgresses,
      rankingTasks,
      tasks,
      allTaskSubmissions,
      allExams,
      allExamSubmissions,
      allForumPosts,
      allForumReplies,
      allMentorships,
      therapistPairings,
      allChallengeResponses,
      dailyChallenges,
      isTeacher,
      userCourse,
    ]
  );

  // Nunca selecionar monitores a partir de um ranking incompleto.
  const selectionLoading = [podcastsLoading, submissionsLoading, progressLoading, lessonsLoading, tasksLoading,
    examsLoading, examSubsLoading, postsLoading, repliesLoading, mentorshipsLoading, challengesLoading,
    profilesLoading, pairingsLoading, codesLoading].some(Boolean);
  const selectionError = [podcastsError, submissionsError, progressError, lessonsError, tasksError,
    examsError, examSubsError, postsError, repliesError, mentorshipsError, challengesError,
    profilesError, pairingsError, codesError].some(Boolean);
  const rankingAmbiguous = ranking.some((entry) => entry.manualParticipationsAmbiguous);

  const myRankingEntry = ranking.find((r) => String(r.email || '').toLowerCase() === studentEmailLower);
  const myParticipations = myRankingEntry?.total || 0;

  const handleSaveMonitors = async () => {
    if (!isTeacher || selectedMonitorEmails.size === 0 || savingMonitors || selectionLoading || selectionError || rankingAmbiguous) return;
    const selected = [...selectedMonitorEmails].map((email) => ({ email }));
    const enrollments = monitorEnrollments(selected, accessCodes);
    const foundEmails = new Set(enrollments.map(({ entry }) => entry.email.toLowerCase().trim()));
    if (selected.some(({ email }) => !foundEmails.has(email.toLowerCase().trim()))) {
      toast.error('Não foi encontrada matrícula ativa para todos os selecionados.');
      return;
    }
    if (!window.confirm('Registrar um novo lote nas turmas dos alunos selecionados? A seleção atual dessas turmas será substituída, mas o histórico e os certificados serão preservados.')) return;
    setSavingMonitors(true);
    try {
      const periodStart = format(new Date(), 'yyyy-MM-dd');
      const periodEnd = format(addDays(new Date(), 6), 'yyyy-MM-dd');
      const batch = newMonitorBatch();
      const byCourse = new Map();
      // Um aluno com várias matrículas recebe um registro em cada curso, sem
      // atribuir arbitrariamente o primeiro código ao lote geral.
      for (const { entry, course, rankPosition } of enrollments) {
        const email = entry.email;
        const studentName = getDisplayName(email);
        const { record: monitorRecord } = await adminApi.create('MonitorHistory', {
          student_email: email, student_name: studentName, period_start: periodStart,
          period_end: periodEnd, rank_position: rankPosition, course, ...batch,
        });
        await adminApi.create('Announcement', {
          title: '🏅 Você é Monitor(a) da Semana!',
          content: `${studentName}, parabéns! Você foi selecionado(a) como ${rankPosition}º monitor(a) da semana. Abra o link do certificado para baixar o PDF e escolher onde salvar no seu dispositivo.`,
          type: 'info', course, recipient_email: email, certificate_monitor_id: monitorRecord.id,
        });
        byCourse.set(course, [...(byCourse.get(course) || []), email]);
      }
      for (const [course, emails] of byCourse) {
        const names = emails.map((email) => getDisplayName(email));
        await adminApi.create('Achievement', {
          dedupe_key: `monitor-batch:${course}:${batch.batch_id}`,
          student_email: emails[0], mentioned_emails: emails, course, kind: 'monitor',
          title: 'Monitores da Semana',
          message: `🏅 Monitores da Semana: ${names.join(', ')}. Parabéns pela dedicação — celebre com a turma!`,
          occurred_at: batch.batch_created_at,
        });
      }
      toast.success('✅ Monitores salvos com sucesso!');
      setMonitorSelectMode(false);
      setSelectedMonitorEmails(new Set());
    } catch (error) {
      toast.error(`Não foi possível concluir o lote. Confira os registros salvos antes de tentar novamente: ${error?.message || 'tente novamente.'}`);
    } finally {
      await queryClient.invalidateQueries();
      setSavingMonitors(false);
    }
  };

  const handleRefreshAll = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setTimeout(() => {
      setRefreshing(false);
      toast.success('Todos os dados atualizados!');
    }, 800);
  };

  const visibleStudentRanking = ranking;
  const myRank = ranking.findIndex((r) => String(r.email || '').toLowerCase() === studentEmailLower) + 1;

  // ── Mensagem da Luna sobre participações e colocação no ranking ──
  const lunaRankMessage = React.useMemo(() => {
    if (!myRank || myRank <= 0) return null;
    if (myRank <= 5) {
      return `Parabéns! Você está em ${myRank}º lugar no ranking da turma, com ${myParticipations} atividade(s) concluída(s). Sua participação está excelente — continue assim! 🌟`;
    }
    if (myRank <= 10) {
      return `Você está em ${myRank}º lugar no ranking, com ${myParticipations} atividade(s) concluída(s). Está indo muito bem e cada nova atividade leva você ainda mais longe! 💪`;
    }
    return `Você está em ${myRank}º lugar no ranking, com ${myParticipations} atividade(s) concluída(s). Cada participação conta na soma total — mantenha a regularidade nos estudos! 🦉✨`;
  }, [myRank, myParticipations]);

  const isStudentOnline = (student) => student.is_online && student.last_seen_at && Date.now() - new Date(student.last_seen_at).getTime() < 90000;
  const onlineClassmates = accessCodes
    .filter((c) => c.student_email && c.student_email !== session?.email && c.is_active !== false)
    .filter((c) => !userCourse || c.course === userCourse || userCourse === 'tcc' && !c.course)
    .filter(isStudentOnline)
    .sort((a, b) => (a.profile_name || a.student_name || a.student_email || '').localeCompare(b.profile_name || b.student_name || b.student_email || '', 'pt-BR'));
  const overcomingWallFeed = wall.feed.slice(0, 20);

  const sendMiniChatMutation = useMutation({
    mutationFn: (/** @type {string} */ content) => wall.sendMessageMutation.mutateAsync(content),
    onSuccess: () => {
      setMiniChatText('');
      setShowMiniChatEmojiPicker(false);
      toast.success('Sua palavra de superação foi publicada!');
    },
  });

  const reactMutation = wall.reactMutation;
  const replyMutation = wall.replyMutation;

  const reactionButtons = (item, targetType, ownerEmail, mentionedEmails = []) => {
    const isOwnContent = ownerEmail === session?.email || mentionedEmails.includes(session?.email);
    const options = [
      { key: 'love', label: 'Amar', Icon: Heart, active: 'text-rose-600 bg-rose-50' },
      { key: 'celebrate', label: 'Celebrar', Icon: PartyPopper, active: 'text-amber-700 bg-amber-50' },
      { key: 'applaud', label: 'Aplaudir', Icon: Hand, active: 'text-sky-700 bg-sky-50' },
    ];
    return <div className="mt-2 flex flex-wrap gap-1 border-t border-current/10 pt-1.5" aria-label="Interações com esta publicação">
      {options.map(({ key, label, Icon, active }) => {
        const count = wallReactions.filter((r) => r.target_id === item.id && r.reaction === key).length;
        const reacted = wallReactions.some((r) => r.target_id === item.id && r.reaction === key && r.actor_email === session?.email);
        return <button key={key} type="button" disabled={isOwnContent || reactMutation.isPending} onClick={() => { reactMutation.mutate({ target_id: item.id, target_type: targetType, target_owner_email: ownerEmail, reaction: key }); if (!isTeacher) navigate(scoped('/chat')); }} aria-pressed={reacted} title={isOwnContent ? 'Você não pode reagir ao próprio conteúdo' : label} className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${reacted ? active : 'bg-background/70 text-muted-foreground hover:bg-secondary'}`}><Icon size={12} fill={key === 'love' && reacted ? 'currentColor' : 'none'} />{label}{count > 0 && <span>{count}</span>}</button>;
      })}
      <button type="button" disabled={isOwnContent} onClick={() => { setReplyTarget({ id: item.id, targetType, ownerEmail }); setReplyText(''); }} title={isOwnContent ? 'Você não pode responder ao próprio conteúdo' : 'Responder em privado'} className="inline-flex items-center gap-1 rounded-full bg-background/70 px-2 py-1 text-[10px] font-bold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-45"><MessageCircle size={12} />Responder</button>
    </div>;
  };

  const privateReplyForm = (item) => replyTarget?.id === item.id && (
    <form className="mt-2 flex items-center gap-1.5 border-t border-current/10 pt-2" onSubmit={(event) => { event.preventDefault(); const content = replyText.trim(); if (!content || replyMutation.isPending) return; replyMutation.mutate({ target_id: replyTarget.id, target_type: replyTarget.targetType, target_owner_email: replyTarget.ownerEmail, reply_text: content }, { onSuccess: () => { setReplyTarget(null); setReplyText(''); } }); }}>
      <input autoFocus maxLength={500} value={replyText} onChange={(event) => setReplyText(event.target.value)} placeholder="Resposta privada..." aria-label="Resposta privada" className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
      <button type="submit" disabled={!replyText.trim() || replyMutation.isPending} className="h-8 rounded-lg bg-primary px-2.5 text-[10px] font-bold text-primary-foreground disabled:opacity-50">{replyMutation.isPending ? 'Enviando...' : 'Enviar'}</button>
      <button type="button" onClick={() => { setReplyTarget(null); setReplyText(''); }} className="h-8 rounded-lg px-2 text-[10px] font-bold text-muted-foreground hover:bg-secondary">Cancelar</button>
    </form>
  );

  const firstName = isTeacher
    ? (session?.name || 'Usuário').trim().split(' ')[0]
    : socialFirstName;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <div className="app-page max-w-7xl mx-auto space-y-5 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-0.5" aria-live="polite">
            {!isTeacher && isSocialIdentityLoading ? 'Preparando sua experiência…' : `${greeting}, ${firstName} 👋`}
          </p>
          <h2 className="text-xl lg:text-2xl font-bold text-foreground">
            {isTeacher ? 'Painel Administrativo' : 'Meu Dashboard'}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        {isTeacher &&
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={handleRefreshAll}
          disabled={refreshing}>
          
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Atualizando...' : 'Atualizar Gestão'}
          </Button>
        }
      </div>

      {!isTeacher && !isSocialIdentityLoading && (
        <LunaDashboardGreetingVoice
          text={`${greeting}, ${firstName}! Eu sou a Luna. Que bom ter você aqui! Antes de começar, confira as notificações no Mural de Superação logo abaixo. Depois, acesse o seu Checklist para dar sequência aos estudos do módulo.`}
        />
      )}

      {!isTeacher && <TuitionPlanCard session={session} />}

      {/* Luna Welcome Banner — saudação, orientações e mensagem de pontuação */}
      {!isTeacher && (
        <div className="luna-welcome-enter bg-gradient-to-br from-violet-500/8 via-fuchsia-500/5 to-amber-500/8 rounded-2xl border border-violet-200/40 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shrink-0 luna-bounce-soft shadow-lg shadow-violet-500/20">
              <span className="text-xl">🦉</span>
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div>
                <p className="text-sm font-bold text-foreground">
                  {greeting}, {firstName}! Eu sou a Luna 🦉
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Que bom ter você aqui! Antes de começar, confira as notificações no <strong>Mural de Superação</strong> logo abaixo — pode haver recados importantes para você. Depois, acesse o seu <strong>Checklist</strong> para dar sequência aos estudos do módulo.
                </p>
              </div>
              {lunaRankMessage && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 border border-amber-200/50 px-3 py-2">
                  <Trophy size={13} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed text-amber-900">{lunaRankMessage}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => navigate(scoped('/checklist'))}
                  className="inline-flex items-center gap-1 text-[11px] font-bold bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
                >
                  <BookOpen size={12} /> Abrir Checklist
                </button>
                {unreadDMCount > 0 && (
                  <button
                    onClick={() => { markDMsAsRead(); navigate(scoped('/chat')); }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-violet-100 text-violet-700 border border-violet-300 px-3 py-1.5 rounded-lg hover:bg-violet-200 transition-colors"
                  >
                    <Bell size={12} /> {unreadDMCount} mensagem(ns) privada(s)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student: progress + ranking */}
      {!isTeacher &&
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Ranking Geral — card próprio, abaixo do mural */}
          <div className="lg:col-span-2 order-2 bg-card rounded-2xl border border-border p-5 text-left">
            <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Trophy size={16} className="text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-foreground">Ranking Geral de Participações</h3>
                  <p className="text-xs text-muted-foreground">Classificação definida pelo total de atividades realizadas</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {myRank > 0 &&
              <span className="text-xs font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-full">#{myRank}</span>
              }
              </div>
            </div>
            {visibleStudentRanking.length === 0 ?
          <p className="text-sm text-muted-foreground text-center py-6">O ranking será exibido após as primeiras participações</p> :

          <div className="max-h-72 overflow-y-auto pr-1 space-y-1.5">
                {visibleStudentRanking.map((r, i) => {
              const isMe = r.email === session?.email;
              const code = accessCodes.find((c) => c.student_email === r.email);
              const displayName = getDisplayName(r.email);
              const avatarColor = code?.profile_avatar_color || '#5b5ef4';
              const photoUrl = code?.profile_photo_url || '';
              const avatarEmoji = resolveAvatarEmoji(code?.profile_avatar_emoji);
              const nameWithAvatar = getAvatarPrefixedName(displayName, code?.profile_avatar_emoji);
              const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null;
              return (
                <div key={r.email} className={`flex items-center gap-2.5 p-2.5 rounded-xl transition-colors ${isMe ? 'bg-primary/8 border border-primary/15' : 'hover:bg-secondary/50'}`}>
                      <span className="w-5 text-center text-sm shrink-0">
                        {medal || <span className="text-xs text-muted-foreground font-bold">{i + 1}</span>}
                      </span>
                      {photoUrl ?
                  <img src={photoUrl} alt={displayName} className="w-7 h-7 rounded-full object-cover shrink-0" /> :
                  avatarEmoji ?
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0" style={{ backgroundColor: avatarColor }}>
                          {avatarEmoji}
                        </div> :

                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ backgroundColor: avatarColor }}>
                          {getInitials(displayName)}
                        </div>
                  }
                      <span className={`flex min-w-0 flex-1 items-center gap-1 text-xs font-semibold ${isMe ? 'text-primary' : 'text-foreground'}`}><span className="truncate">{nameWithAvatar}</span><ModuleTrophies completions={moduleTrophiesByEmail.get(String(r.email).toLowerCase()) || []} compact /></span>
                      <div className="flex items-center gap-1 shrink-0 bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                        <Activity size={11} className="text-primary" />
                        <span className="text-xs font-bold text-primary">{r.total} ativ.</span>
                      </div>
                    </div>);

            })}
              </div>
          }
            </div>
          </div>

          {/* Mural de Superação */}
          <div
            className="lg:col-span-2 order-1 bg-card rounded-2xl border border-border p-5 text-left flex flex-col"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Heart size={14} className="text-rose-500 fill-rose-100" />
                  <p className="text-xs font-bold text-foreground">Mural de superação</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wide text-rose-600 bg-rose-50 border border-rose-100 px-2 py-1 rounded-full">Inspire a turma</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Compartilhe palavras de ânimo. As conquistas recentes da turma aparecem aqui para celebrar cada passo da jornada.
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-foreground">Online agora:</span>
                {onlineClassmates.length === 0 ?
                <span className="text-[11px] text-muted-foreground">sem colegas online no momento</span> :
                onlineClassmates.slice(0, 8).map((student) =>
                <span key={student.id} className="text-[11px] px-2 py-0.5 rounded-full border border-green-200 bg-green-50 text-green-700">
                      {getAvatarPrefixedName(getDisplayName(student.student_email), student.profile_avatar_emoji)}
                    </span>
                )
                }
              </div>

              <div className="rounded-xl border border-rose-100 bg-gradient-to-b from-rose-50/40 to-secondary/20 p-2 h-48 overflow-y-auto space-y-2">
                {/* Alerta de mensagem privada — fixado no topo do mural com animação */}
                {unreadDMCount > 0 && (
                  <button
                    onClick={() => { markDMsAsRead(); navigate(scoped('/chat')); }}
                    className="luna-pv-alert w-full flex items-center gap-2 rounded-lg border-2 border-violet-300 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-2 text-[11px] leading-relaxed text-violet-950 text-left hover:from-violet-100 hover:to-fuchsia-100 transition-colors"
                    role="alert"
                  >
                    <div className="relative shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                        <Bell size={14} className="text-white" />
                      </div>
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                        {unreadDMCount}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold">Mensagem privada não lida</p>
                      <p className="truncate">Toque para abrir o chat</p>
                    </div>
                  </button>
                )}
                {overcomingWallFeed.length === 0 && unreadDMCount === 0 ?
                <p className="text-xs text-muted-foreground text-center py-8">Seja a primeira pessoa a deixar uma palavra de força para a turma.</p> :
                overcomingWallFeed.map((msg) => {
                  if (msg.feedType === 'personal') return (
                    <div key={msg.id} className="flex gap-2 rounded-lg border border-violet-200 bg-violet-50 p-2 text-[11px] leading-relaxed text-violet-950" role="status">
                      <Bell size={14} className="mt-0.5 shrink-0 text-violet-600" />
                      <div className="min-w-0"><p className="font-bold">{msg.title || 'Aviso para você'}</p><p className="whitespace-pre-wrap break-words">{msg.message}</p>{msg.related_email && <p className="mt-1 font-semibold text-violet-700">Contato: {msg.related_name || msg.related_email} ({msg.related_email})</p>}<span className="text-[10px] text-violet-700">Visível somente para você</span></div>
                    </div>
                  );
                  if (msg.feedType === 'notification') return (
                    <div key={msg.id} className="flex gap-2 rounded-lg border border-violet-200 bg-violet-50 p-2 text-[11px] leading-relaxed text-violet-950" role="status">
                      <Bell size={14} className="mt-0.5 shrink-0 text-violet-600" />
                      <div><span className="font-bold">{msg.type === 'wall_reply' ? 'Resposta privada' : 'Interação na sua conquista'}</span><p>{msg.message}</p>{msg.reply_text && <p className="mt-1 rounded-md bg-white/70 px-2 py-1 text-violet-950">“{msg.reply_text}”</p>}<span className="text-[10px] text-violet-700">Visível somente para você</span></div>
                    </div>
                  );
                  if (msg.feedType === 'institutional') return (
                    <div key={msg.id} className="rounded-lg border border-sky-200 bg-gradient-to-r from-sky-50 to-indigo-50 p-2 text-[11px] leading-relaxed text-slate-900 dark:border-sky-800 dark:from-sky-950/50 dark:to-indigo-950/50 dark:text-white" role="status">
                      <div className="flex gap-2">
                        {msg.icon === 'event' ? <Bell size={14} className="mt-0.5 shrink-0 text-indigo-600" /> : msg.icon === 'content' ? <BookOpen size={14} className="mt-0.5 shrink-0 text-sky-600" /> : <Share2 size={14} className="mt-0.5 shrink-0 text-rose-600" />}
                        <div className="min-w-0"><p className="font-bold text-slate-900 dark:text-white">{msg.title || 'Destaque para a turma'}</p><p className="whitespace-pre-wrap break-words text-slate-700 dark:text-slate-200">{msg.content}</p>{msg.author_name && <span className="text-[10px] text-slate-500 dark:text-slate-400">Compartilhado por {msg.author_name}</span>}</div>
                      </div>
                    </div>
                  );
                  if (msg.feedType === 'achievement') return (
                    <div key={msg.id} className={`rounded-lg border p-2 text-[11px] leading-relaxed ${msg.kind === 'tuition' ? 'border-cyan-300 bg-gradient-to-r from-cyan-50 via-sky-50 to-violet-50 dark:border-cyan-500/70 dark:from-cyan-950 dark:via-slate-950 dark:to-indigo-950 dark:text-cyan-50' : 'border-amber-200 bg-amber-50/80 dark:border-white dark:bg-white dark:text-black'}`}>
                      <div className="flex gap-2">
                      {msg.kind === 'tuition' ? <Gem size={14} className="mt-0.5 shrink-0 text-cyan-700 dark:text-cyan-300" /> : <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" />}
                      {msg.isCollective
                        ? <p><span className="font-bold text-amber-800 dark:text-black">Conquista da turma!</span> <span className="text-muted-foreground dark:text-black">{msg.content}</span></p>
                        : <p><span className={`font-bold ${msg.kind === 'tuition' ? 'text-cyan-800 dark:text-cyan-200' : 'text-amber-800 dark:text-black'}`}>{isContributionAwardFeatured(msg, session?.email) ? 'Parabéns! Seu diamante foi conquistado!' : msg.kind === 'tuition' ? 'Diamante conquistado!' : 'Conquista desbloqueada!'}</span> <span className={`font-semibold ${msg.kind === 'tuition' ? 'text-slate-900 dark:text-white' : 'text-foreground dark:text-[#b8860b]'}`}>{msg.studentName}</span> <span className={msg.kind === 'tuition' ? 'text-slate-700 dark:text-cyan-50/90' : 'text-muted-foreground dark:text-black'}>{msg.content}</span> <span aria-hidden="true">{msg.kind === 'tuition' ? '💎' : '🎉'}</span></p>
                      }
                      </div>
                      {isContributionAwardFeatured(msg, session?.email) && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-cyan-700/10 px-2 py-1 font-bold text-cyan-800 dark:bg-cyan-300/15 dark:text-cyan-200"><Pin size={10} /> Sua conquista em destaque por 15 dias</span>}
                      {!isContributionAwardFeatured(msg, session?.email) && isContributionWallHighlight(msg) && <span className="mt-2 inline-flex rounded-full bg-cyan-700/10 px-2 py-1 font-bold text-cyan-800 dark:bg-cyan-300/15 dark:text-cyan-200">💎 Destaque da semana</span>}
                      {reactionButtons(msg, 'achievement', msg.studentEmail, msg.mentionedEmails)}
                      {privateReplyForm(msg)}
                    </div>
                  );
                  const isMe = msg.author_email === session?.email;
                  const authorCode = accessCodes.find((c) => c.student_email === msg.author_email);
                  const _authorResolved = getDisplayName(msg.author_email);
                  const authorName = _authorResolved !== msg.author_email ? _authorResolved : (msg.author_name || 'Aluno');
                  const authorDisplayName = getAvatarPrefixedName(isMe ? 'Voce' : authorName, authorCode?.profile_avatar_emoji);
                  return (
                    <div key={msg.id} className="rounded-lg border border-border/70 bg-background/85 p-2 text-[11px] leading-relaxed dark:border-white/20 dark:bg-black dark:text-white">
                      <span className={`font-semibold ${isMe ? 'text-primary' : 'text-foreground'}`}>{authorDisplayName}</span>
                      <span className="ml-1 text-muted-foreground">compartilhou:</span>
                      <p className="mt-0.5 text-foreground dark:text-white">“{msg.content}”</p>
                      {reactionButtons(msg, 'publication', msg.author_email)}
                      {privateReplyForm(msg)}
                    </div>);
                })
                }
              </div>

              {showMiniChatEmojiPicker &&
              <div className="rounded-xl border border-border bg-secondary/20 p-2">
                  <div className="grid grid-cols-7 gap-1">
                    {MINI_CHAT_EMOJIS.map((emoji) =>
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setMiniChatText((prev) => `${prev}${emoji}`)}
                    className="h-9 rounded-lg bg-background hover:bg-secondary text-lg transition-colors"
                    aria-label={`Inserir ${emoji}`}>
                    
                        {emoji}
                      </button>
                  )}
                  </div>
                </div>
              }
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const content = miniChatText.trim();
                  if (!content || sendMiniChatMutation.isPending) return;
                  sendMiniChatMutation.mutate(content);
                }}
                className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMiniChatEmojiPicker((prev) => !prev)}
                  className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-colors ${showMiniChatEmojiPicker ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background text-muted-foreground hover:text-foreground'}`}>
                  
                  <Smile size={15} />
                </button>
                <input
                  value={miniChatText}
                  onChange={(e) => setMiniChatText(e.target.value)}
                  placeholder="Deixe uma palavra de ânimo..."
                  className="flex-1 h-9 px-3 text-xs border border-border rounded-lg bg-background focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!miniChatText.trim() || sendMiniChatMutation.isPending}
                  className="h-9 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50 flex items-center gap-1">
                  
                  <Send size={12} /> {sendMiniChatMutation.isPending ? 'Publicando...' : 'Publicar'}
                </button>
              </form>
            </div>
          </div>
        </div>
      }

      {/* Admin ranking por participações */}
      {isTeacher &&
      <div className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-yellow-100 flex items-center justify-center">
                <Trophy size={16} className="text-yellow-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-foreground">Ranking Geral por Participações</h3>
                <p className="text-xs text-muted-foreground">Ordenado pela somatória total de atividades realizadas · Selecione até 3 monitores</p>
              </div>
            </div>
            {!monitorSelectMode ?
          <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={() => setMonitorSelectMode(true)}
                  disabled={selectionLoading || selectionError || rankingAmbiguous}
                  className="flex items-center gap-1.5 text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-300 px-3 py-1.5 rounded-xl hover:bg-yellow-200 disabled:opacity-50 transition-colors">
                  <Crown size={12} /> Selecionar Monitores
                </button>
              </div> :
          <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{selectedMonitorEmails.size}/3 selecionados</span>
                <button onClick={() => {setMonitorSelectMode(false);setSelectedMonitorEmails(new Set());}} className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-lg border border-border">
                  Cancelar
                </button>
                <button
              onClick={handleSaveMonitors}
              disabled={selectedMonitorEmails.size === 0 || savingMonitors || selectionLoading || selectionError || rankingAmbiguous}
              className="flex items-center gap-1.5 text-xs font-bold bg-primary text-primary-foreground px-3 py-1.5 rounded-xl disabled:opacity-50 hover:opacity-90 transition-opacity">
                  <Crown size={12} /> {savingMonitors ? 'Salvando...' : 'Salvar Monitores'}
                </button>
              </div>
            }
          </div>
          {selectionLoading && <p role="status" className="mb-3 text-xs text-muted-foreground">Carregando dados do ranking...</p>}
          {selectionError && <p role="alert" className="mb-3 text-xs text-destructive">Não foi possível carregar todos os dados do ranking. <button type="button" className="underline" onClick={() => queryClient.invalidateQueries()}>Tentar novamente</button></p>}
          {rankingAmbiguous && <p role="alert" className="mb-3 text-xs text-destructive">Há ajustes manuais conflitantes ou sem atribuição segura ao ranking geral. Revise os perfis antes de selecionar monitores.</p>}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {visibleStudentRanking.map((r, i) => {
              const code = accessCodes.find((c) => c.student_email === r.email);
              const displayName = getDisplayName(r.email);
              const avatarColor = code?.profile_avatar_color || '#5b5ef4';
              const photoUrl = code?.profile_photo_url || '';
              const isSelected = selectedMonitorEmails.has(r.email);
              return (
                <div
                  key={r.email}
                  onClick={() => { if (monitorSelectMode) toggleMonitorEmail(r.email); }}
                  className={`relative flex flex-col items-center text-center gap-2 p-3 rounded-xl border transition-colors ${
                    monitorSelectMode ? 'cursor-pointer hover:bg-yellow-50' : ''
                  } ${isSelected ? 'bg-yellow-100 border-yellow-300' : 'border-border hover:bg-secondary/50'}`}
                >
                  {monitorSelectMode && (
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-yellow-500 border-yellow-500' : 'border-muted-foreground/40'
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  )}
                  <span className="absolute top-2 left-2 text-sm font-black">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : <span className="text-xs text-muted-foreground">#{i + 1}</span>}</span>
                  {photoUrl ? (
                    <img src={photoUrl} alt={displayName} className="w-12 h-12 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ backgroundColor: avatarColor }}>
                      {displayName?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="w-full min-w-0">
                    <span className="text-xs font-bold text-foreground truncate block">{displayName}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-xl">
                    <Activity size={11} className="text-primary" />
                    <span className="text-xs font-black text-primary">{r.total} ativ.</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      }

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Apostila"
          value={`${moduleUnlocked.filter(Boolean).length}/${moduleUnlocked.length || 10}`}
          icon={BookOpen}
          iconBg="bg-emerald-500"
          to="/apostila"
          subtitle="Ir para Apostila" />
        
        <StatCard
          title={isTeacher ? 'Para Corrigir' : 'Tarefas Pendentes'}
          value={pendingTasks}
          icon={FileText}
          iconBg="bg-orange-500"
          to={isTeacher ? '/scorecontrol?filter=pending' : '/tasks'}
          subtitle={isTeacher ? 'Ver pontuações pendentes' : 'Ir para Tarefas'} />
        
        <StatCard
          title={isTeacher ? 'Alunos Ativos' : 'Participações'}
          value={isTeacher ? studentCount : myParticipations}
          icon={isTeacher ? Users : Activity}
          iconBg={isTeacher ? 'bg-emerald-500' : 'bg-indigo-500'}
          to={isTeacher ? '/students' : '/pontuacao-geral'}
          subtitle={isTeacher ? 'Ver alunos' : 'Total de atividades realizadas'} />
        
        <StatCard
          title={isTeacher ? 'Aulas de todos os cursos' : 'Aulas Assistidas'}
          value={isTeacher ? rankingLessons.length : `${watchedCount}/${visibleLessons.length}`}
          icon={BookOpen}
          iconBg="bg-purple-500"
          to="/lessons"
          subtitle={isTeacher ? "Abrir videoaulas do curso atual" : "Ir para Videoaulas"} />
        
      </div>

      {/* Ofensiva CTA — Widget animado */}
      {!isTeacher && (() => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        return (
          <button
            onClick={() => navigate(scoped('/ofensivas'))}
            className="w-full group relative overflow-hidden rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/15 via-amber-500/10 to-red-500/10 p-5 text-left hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-200"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent animate-pulse rounded-2xl" />
            <div className="absolute top-3 right-12 text-yellow-400 opacity-60 text-lg animate-bounce" style={{ animationDelay: '0.2s' }}>✨</div>
            <div className="absolute top-6 right-6 text-orange-400 opacity-40 text-sm animate-bounce" style={{ animationDelay: '0.7s' }}>🔥</div>
            <div className="absolute bottom-4 right-8 text-amber-400 opacity-30 text-xs animate-bounce" style={{ animationDelay: '1.1s' }}>⭐</div>
            <div className="relative flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30 shrink-0 group-hover:scale-110 transition-transform duration-200">
                <span className="text-2xl">🔥</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-black text-base text-foreground">Ofensiva do Dia</p>
                  <span className="text-[10px] font-bold bg-orange-500 text-white px-2 py-0.5 rounded-full animate-pulse">NOVO</span>
                </div>
                <p className="text-xs text-muted-foreground">8 desafios de revisão · Conta como participação no ranking</p>
                <p className="text-[11px] text-orange-500/80 mt-1 font-semibold">Mantenha sua sequência diária de estudos ativa! 🔥</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold bg-orange-500 text-white px-3 py-1.5 rounded-xl shrink-0 group-hover:bg-orange-600 transition-colors">
                Jogar <ArrowRight size={12} />
              </div>
            </div>
          </button>
        );
      })()}

      {/* Serviços */}
      {!isTeacher && <ServicosCard />}

      {/* Lesson Comments Panel — teacher only */}
      {isTeacher && <LessonCommentsPanel />}

      {/* Announcements */}
      {announcements.length > 0 &&
      <div className="bg-card rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-yellow-100 flex items-center justify-center">
                <Bell size={16} className="text-yellow-600" />
              </div>
              <h3 className="font-bold text-sm text-foreground">Avisos Recentes</h3>
            </div>
            <button onClick={() => navigate(scoped('/announcements'))} className="text-xs text-primary hover:underline flex items-center gap-1">
              Ver todos <ArrowRight size={11} />
            </button>
          </div>
          <div className="space-y-2">
            {announcements.slice(0, 3).map((a) => {
            const urgentClass = a.type === 'urgent' ? 'border-red-200 bg-red-50/50' : a.type === 'warning' ? 'border-yellow-200 bg-yellow-50/50' : 'border-border bg-secondary/30';
            return (
              <div key={a.id} className={`p-3 rounded-xl border text-xs ${urgentClass}`}>
                  <div className="flex items-center gap-2">
                    {a.type === 'urgent' && <AlertTriangle size={12} className="text-red-500 shrink-0" />}
                    <p className="font-semibold text-foreground truncate">{a.title || a.content}</p>
                    <span className="ml-auto text-muted-foreground shrink-0">{a.created_date ? format(new Date(a.created_date), 'dd/MM') : ''}</span>
                  </div>
                </div>);

          })}
          </div>
        </div>
      }
    </div>);

}