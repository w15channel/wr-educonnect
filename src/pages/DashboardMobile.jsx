/**
 * DashboardMobile — Dashboard exclusiva para mobile.
 * Otimizada para Moto G53 (720x1600, Android 13+).
 *
 * Layout:
 * - Cards em grid 2 colunas, sem scroll horizontal
 * - Live banner com tap de tela cheia
 * - Ranking compacto em lista
 * - Não tem painel de ranking administrativo (usa ScoreControl)
 */
import React, { useState, useMemo } from 'react';
import { useOutletContext, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';
import { loadVisibleAnnouncements } from '@/lib/announcementVisibility';
import {
  FileText, Users, Trophy, Activity, Bell, BookOpen, TrendingUp, RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { buildParticipationRanking } from '@/lib/participationUtils';
import useRankingPodcasts from '@/hooks/useRankingPodcasts';
import useRankingChallenges from '@/hooks/useRankingChallenges';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { getAvatarPrefixedName, getInitials, buildProfileMap } from '@/lib/avatarUtils';
import { toast } from 'sonner';
import useApostilaModuleUnlocks from '@/hooks/useApostilaModuleUnlocks';

function getScopedPrefix(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if ((parts[0] === 'student' || parts[0] === 'adm') && parts[1]) return `/${parts[0]}/${parts[1]}`;
  return '';
}

const isTaskAvailable = (task, moduleUnlocked = []) =>
  !task.module_number || moduleUnlocked[Number(task.module_number) - 1];

export default function DashboardMobile() {
  const { user: session } = useOutletContext();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const prefix = getScopedPrefix(location.pathname);
  const scoped = (p) => prefix + p;
  const isTeacher = session?.role === 'admin';
  const userCourse = session?.course;
  const { data: rankingPodcasts = [] } = useRankingPodcasts(isTeacher ? null : userCourse || 'tcc');
  const [refreshing, setRefreshing] = useState(false);

  const firstName = (session?.name || 'Usuário').split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  const { data: tasks = [] } = useQuery({
    queryKey: ['mobile-current-tasks', userCourse || 'tcc'],
    queryFn: () => filterCourseRecords(base44.entities.Task, userCourse || 'tcc', {}, '-created_date', 300),
    enabled: !isTeacher,
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['mobile-submissions', isTeacher ? 'admin' : session?.email || session?.code],
    queryFn: () => base44.entities.TaskSubmission.filter(
      isTeacher ? {} : { student_email: session?.email || '' },
      '-created_date',
      isTeacher ? 1000 : 50
    ),
    enabled: !!session,
  });

  const { data: allTaskSubmissions = [] } = useQuery({
    queryKey: ['mobile-all-task-subs'],
    queryFn: () => base44.entities.TaskSubmission.list('-created_date', 2000),
  });
  const { data: allLessonProgresses = [] } = useQuery({
    queryKey: ['mobile-all-lesson-progress'],
    queryFn: () => base44.entities.LessonProgress.list('-created_date', 3000),
  });
  const { data: rankingLessons = [] } = useQuery({
    queryKey: ['mobile-ranking-lessons', 'geral'],
    queryFn: () => base44.entities.RecordedLesson.list('order', 1000),
    enabled: isTeacher,
  });
  const { data: rankingTasks = [] } = useQuery({
    queryKey: ['mobile-ranking-tasks', 'geral'],
    queryFn: () => base44.entities.Task.list('-created_date', 1000),
    enabled: isTeacher,
  });
  const { data: allExams = [] } = useQuery({
    queryKey: ['mobile-all-exams', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => isTeacher
      ? base44.entities.Exam.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Exam, userCourse || 'tcc', {}, '-created_date', 300),
  });
  const { data: allExamSubmissions = [] } = useQuery({
    queryKey: ['mobile-all-exam-subs', isTeacher ? 'geral' : userCourse || 'tcc', allExams.map((exam) => exam.id)],
    queryFn: () => isTeacher ? base44.entities.ExamSubmission.list('-submitted_at', 2000)
      : filterByParentIds(base44.entities.ExamSubmission, 'exam_id', allExams.map((exam) => exam.id), {}, '-submitted_at', 2000),
    enabled: isTeacher || allExams.length > 0,
  });
  const { data: allForumPosts = [] } = useQuery({
    queryKey: ['mobile-all-forum-posts', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => isTeacher
      ? base44.entities.ForumPost.list('-created_date', 1500)
      : filterCourseRecords(base44.entities.ForumPost, userCourse || 'tcc', {}, '-created_date', 1500),
  });
  const { data: allForumReplies = [] } = useQuery({
    queryKey: ['mobile-all-forum-replies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date', 2000),
  });
  const { data: allMentorships = [] } = useQuery({
    queryKey: ['mobile-all-mentorships', isTeacher ? 'geral' : userCourse || 'all'],
    queryFn: () => loadSharedAreaRecords(base44.entities.Mentorship, { course: userCourse || 'tcc', isAdmin: isTeacher, sort: '-date', limit: 500 }),
  });
  const { data: allPairings = [] } = useQuery({
    queryKey: ['mobile-all-pairings'],
    queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 500),
  });
  const { dailyChallenges, challengeResponses: allChallenges } = useRankingChallenges(isTeacher ? null : userCourse || 'tcc');

  const { data: publishedScores = [] } = useQuery({
    queryKey: ['student-profiles-score-overview'],
    queryFn: () => base44.entities.StudentProfile.list('-updated_date', 10000),
  });

  const { data: accessCodes = [] } = useQuery({
    queryKey: ['access-codes'],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 2000),
  });

  const profileMap = useMemo(() => buildProfileMap(publishedScores), [publishedScores]);

  const { data: lessons = [] } = useQuery({
    queryKey: ['mobile-current-lessons', userCourse || 'tcc'],
    queryFn: () => filterCourseRecords(base44.entities.RecordedLesson, userCourse || 'tcc', {}, 'order', 300),
    enabled: !isTeacher,
  });

  const { data: progresses = [] } = useQuery({
    queryKey: ['lesson-progress', session?.email],
    queryFn: () => base44.entities.LessonProgress.filter({ student_email: session?.email }, '-created_date', 200),
    enabled: !isTeacher && !!session?.email,
  });

  const { moduleUnlocked } = useApostilaModuleUnlocks(userCourse, session);

  const { data: announcements = [] } = useQuery({
    queryKey: ['visible-announcements', isTeacher ? 'admin' : session?.email, isTeacher ? 'geral' : userCourse || 'tcc', 20],
    queryFn: () => loadVisibleAnnouncements(base44.entities.Announcement, { email: session?.email, course: userCourse || 'tcc', isAdmin: isTeacher, limit: 20 }),
  });

  const visibleTasks = isTeacher ? tasks : tasks.filter((task) => !task.is_hidden);
  const visibleLessons = isTeacher ? lessons : lessons.filter((lesson) => !lesson.is_hidden);

  const pendingTasks = isTeacher
    ? submissions.filter(s => s.status === 'submitted').length
    : visibleTasks.filter(t => isTaskAvailable(t, moduleUnlocked) && !submissions.find(s => s.task_id === t.id)).length;

  const studentCount = isTeacher
    ? new Set(accessCodes.filter((c) => c.is_active && c.student_email).map((c) => c.student_email.trim().toLowerCase())).size
    : accessCodes.filter((c) => c.is_active && (!userCourse || c.course === userCourse || (userCourse === 'tcc' && !c.course))).length;

  const watchedCount = progresses.filter(p => p.watched && visibleLessons.some((lesson) => lesson.id === p.lesson_id)).length;
  const progressPct = visibleLessons.length > 0 ? Math.round(watchedCount / visibleLessons.length * 100) : 0;

  const expectedPrefix = { tcc: 'EDU-', psicanalise: 'PSI-', sexologia: 'SEX-', 'aconselhamento-familiar': 'FAM-' }[userCourse];
  const visibleRanking = useMemo(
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
          therapistPairings: allPairings,
          challengeResponses: allChallenges,
          dailyChallenges,
        },
        { course: isTeacher ? null : userCourse || 'tcc', codePrefix: isTeacher ? null : expectedPrefix }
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
      allPairings,
      allChallenges,
      dailyChallenges,
      isTeacher,
      userCourse,
      expectedPrefix,
    ]
  );
  const myRank = visibleRanking.findIndex(r => String(r.email || '').toLowerCase() === String(session?.email || '').toLowerCase()) + 1;
  const myParticipations = myRank > 0 ? visibleRanking[myRank - 1]?.total || 0 : 0;

  const handleRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries();
    setTimeout(() => { setRefreshing(false); toast.success('Atualizado!'); }, 700);
  };

  return (
    <div className="px-3.5 py-4 space-y-4 min-h-full">

      {/* Saudação */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[#c8bfa8]/35 uppercase tracking-[0.25em] font-light">{format(new Date(), "EEE, dd MMM", { locale: ptBR })}</p>
          <h2 className="text-lg font-light text-[#e8dfc8] tracking-wide mt-0.5">
            {greeting}, <span className="text-[#d4b96a]">{firstName}</span>
          </h2>
        </div>
        <button onClick={handleRefresh} className="w-9 h-9 flex items-center justify-center border border-[#1e2540] rounded-full text-[#c8bfa8]/40 active:scale-95 transition-all">
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stat Cards — 2 colunas */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          {
            label: isTeacher ? 'Para Corrigir' : 'Tarefas',
            value: pendingTasks,
            icon: FileText,
            color: 'bg-orange-500/15',
            iconColor: 'text-orange-400',
            path: isTeacher ? '/scorecontrol' : '/tasks',
          },
          {
            label: isTeacher ? 'Alunos' : 'Participações',
            value: isTeacher ? studentCount : myParticipations,
            icon: isTeacher ? Users : Activity,
            color: isTeacher ? 'bg-emerald-500/15' : 'bg-indigo-500/15',
            iconColor: isTeacher ? 'text-emerald-400' : 'text-indigo-400',
            path: isTeacher ? '/students' : '/pontuacao-geral',
          },
          {
            label: isTeacher ? 'Aulas (todos os cursos)' : 'Aulas Assistidas',
            value: isTeacher ? rankingLessons.length : `${watchedCount}/${visibleLessons.length}`,
            icon: BookOpen,
            color: 'bg-purple-500/15',
            iconColor: 'text-purple-400',
            path: '/lessons',
          },
          {
            label: 'Meu Rank',
            value: myRank > 0 ? `#${myRank}` : '—',
            icon: Trophy,
            color: 'bg-yellow-500/15',
            iconColor: 'text-yellow-400',
            path: '/dashboard',
            hideAdmin: true,
          },
        ].filter(c => !(isTeacher && c.hideAdmin)).map((card, i) => (
          <button
            key={i}
            onClick={() => navigate(scoped(card.path))}
            className="bg-[#0d1120] border border-[#1e2540] rounded-2xl p-4 flex flex-col gap-2.5 text-left active:scale-95 transition-all"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
              <card.icon size={17} className={card.iconColor} />
            </div>
            <div>
              <p className="text-[10px] text-[#c8bfa8]/35 uppercase tracking-[0.15em] font-light leading-tight">{card.label}</p>
              <p className="text-xl font-light text-[#e8dfc8] mt-0.5">{card.value}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Progresso — apenas aluno */}
      {!isTeacher && (
        <button
          onClick={() => navigate(scoped('/lessons'))}
          className="w-full bg-[#0d1120] border border-[#1e2540] rounded-2xl p-4 text-left active:scale-[0.99] transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 flex items-center justify-center">
                <TrendingUp size={15} className="text-purple-400" />
              </div>
              <div>
                <p className="text-[12px] font-light text-[#e8dfc8]/80">Progresso</p>
                <p className="text-[10px] text-[#c8bfa8]/30">{watchedCount} de {visibleLessons.length} aulas</p>
              </div>
            </div>
            <span className="text-lg font-light text-[#d4b96a]">{progressPct}%</span>
          </div>
          <div className="h-1.5 bg-[#161c32] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5b5ef4] to-[#d4b96a] transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {submissions.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {submissions.slice(0, 3).map((s, i) => {
                const task = tasks.find(t => t.id === s.task_id);
                return (
                  <div key={i} className="bg-[#161c32] rounded-xl p-2 text-center">
                    <p className="text-xs font-semibold text-emerald-400">✓ Entregue</p>
                    <p className="text-[9px] text-[#c8bfa8]/30 truncate mt-0.5">{task?.title || 'Tarefa'}</p>
                  </div>
                );
              })}
            </div>
          )}
        </button>
      )}

      {/* Ranking compacto — apenas aluno */}
      {!isTeacher && visibleRanking.length > 0 && (
        <div className="bg-[#0d1120] border border-[#1e2540] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-yellow-500/15 flex items-center justify-center">
                <Trophy size={15} className="text-yellow-400" />
              </div>
              <p className="text-[12px] font-light text-[#e8dfc8]/80">Ranking</p>
            </div>
            {myRank > 0 && (
              <span className="text-[10px] font-light border border-[#d4b96a]/20 text-[#d4b96a] px-2 py-0.5 rounded-full">#{myRank}</span>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto pr-1 space-y-1">
            {visibleRanking.map((r, i) => {
              const isMe = r.email === session?.email;
              const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null;
              const nameWithAvatar = getAvatarPrefixedName(r.name, r.avatarEmoji);
              return (
                <div key={r.email} className={`flex items-center gap-2.5 p-2 rounded-xl ${isMe ? 'bg-[#d4b96a]/8 border border-[#d4b96a]/12' : ''}`}>
                  <span className="w-5 text-center text-sm shrink-0">
                    {medal || <span className="text-[11px] text-[#c8bfa8]/30 font-light">{i + 1}</span>}
                  </span>
                  {r.photoUrl
                    ? <img src={r.photoUrl} alt={r.name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                    : r.avatarEmoji
                    ? <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0" style={{ background: r.avatarColor }}>{r.avatarEmoji}</div>
                    : <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-light text-white shrink-0" style={{ background: r.avatarColor }}>{getInitials(r.name)}</div>
                  }
                  <span className={`flex-1 text-[12px] font-light truncate ${isMe ? 'text-[#d4b96a]' : 'text-[#e8dfc8]/70'}`}>{nameWithAvatar}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <Activity size={10} className="text-[#d4b96a]" />
                    <span className="text-[11px] font-light text-[#e8dfc8]/75">{r.total} ativ.</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Painel admin — quick stats */}
      {isTeacher && (
        <div className="bg-[#0d1120] border border-[#1e2540] rounded-2xl p-4">
          <p className="text-[10px] text-[#c8bfa8]/30 uppercase tracking-[0.25em] font-light mb-3">Turma · Resumo</p>
          <div className="space-y-2">
            <button onClick={() => navigate(scoped('/students'))} className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#0a0c18] active:scale-[0.98] transition-all">
              <div className="flex items-center gap-2.5">
                <Users size={15} className="text-emerald-400" />
                <span className="text-[12px] font-light text-[#e8dfc8]/70">Alunos ativos</span>
              </div>
              <span className="text-sm font-light text-[#d4b96a]">{studentCount}</span>
            </button>
            <button onClick={() => navigate(scoped('/scorecontrol'))} className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#0a0c18] active:scale-[0.98] transition-all">
              <div className="flex items-center gap-2.5">
                <FileText size={15} className="text-orange-400" />
                <span className="text-[12px] font-light text-[#e8dfc8]/70">Entregas para corrigir</span>
              </div>
              <span className="text-sm font-light text-[#d4b96a]">{pendingTasks}</span>
            </button>
            <button onClick={() => navigate(scoped('/lessons'))} className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#0a0c18] active:scale-[0.98] transition-all">
              <div className="flex items-center gap-2.5">
                <BookOpen size={15} className="text-purple-400" />
                <span className="text-[12px] font-light text-[#e8dfc8]/70">Aulas de todos os cursos</span>
              </div>
              <span className="text-sm font-light text-[#d4b96a]">{rankingLessons.length}</span>
            </button>
          </div>
        </div>
      )}

      {/* Avisos recentes */}
      {announcements.length > 0 && (
        <div className="bg-[#0d1120] border border-[#1e2540] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell size={14} className="text-yellow-400" />
              <p className="text-[12px] font-light text-[#e8dfc8]/80">Avisos</p>
            </div>
            <button onClick={() => navigate(scoped('/announcements'))} className="text-[10px] text-[#d4b96a]/60 active:opacity-60">Ver todos</button>
          </div>
          <div className="space-y-2.5">
            {announcements.slice(0, 2).map(a => (
              <div key={a.id} className="border-b border-[#1e2540] pb-2.5 last:border-0 last:pb-0">
                <p className="text-[9px] text-[#c8bfa8]/25 font-light mb-0.5">{a.created_date ? format(new Date(a.created_date), 'dd/MM') : ''}</p>
                <p className="text-[12px] text-[#e8dfc8]/60 font-light leading-snug">{a.title || a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}