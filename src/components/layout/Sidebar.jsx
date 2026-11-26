import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { applyTheme, getStoredTheme } from '@/components/layout/MobileHeader';
import ThemeToggle from '@/components/layout/ThemeToggle';
import LunaLauncher from '@/components/luna/LunaLauncher';

import {
  MessageSquare, FileText,
  BarChart3, Users, LogOut, Play, X, Bell, User, Key,
  CalendarDays, DollarSign, Brain, Sparkles,
  ChevronRight, ChevronDown, Trophy, Award, Crown, Heart, BookOpen, Hash, UsersRound, Flame,
  ScrollText, ClipboardList, Medal, HandHeart, Headphones, ClipboardCheck
} from 'lucide-react';
import { useCustomAuth } from '@/lib/CustomAuthContext';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BRAND_CNPJ, BRAND_LEGAL_NAME, BRAND_SHORT_NAME, WR_PRIMARY_LOGO } from '@/lib/brand';
import useApostilaModuleUnlocks from '@/hooks/useApostilaModuleUnlocks';
import { functionLabel } from '@/lib/profileRoles';
import MyCoursesLink from '@/components/courses/MyCoursesLink';
import { loadVisibleAnnouncements } from '@/lib/announcementVisibility';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';


const STUDENT_BADGE_PATHS = new Set(['/ofensivas', '/lessons', '/tasks', '/exams', '/chat', '/forum', '/debates', '/terapeuta', '/announcements', '/tuitions']);
const VIEW_BADGE_PATHS = new Set(['/chat', '/forum', '/debates', '/announcements', '/tuitions']);
const SIDEBAR_STALE_TIME = 60 * 1000;
const SIDEBAR_REFETCH_INTERVAL = 2 * 60 * 1000;
const SIDEBAR_ACTIVITY_REFETCH_INTERVAL = 60 * 1000;
const badgeStorageKey = (email, course, path) => `wr_sidebar_seen_${course || 'tcc'}_${email || 'guest'}_${path}`;
const getBadgeStorage = () => {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window.localStorage;
    if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
      return null;
    }
    return storage;
  } catch {
    return null;
  }
};
const getSeenAt = (email, course, path) => {
  const storage = getBadgeStorage();
  if (!storage) return 0;
  const raw = storage.getItem(badgeStorageKey(email, course, path));
  const parsed = raw ? Number(raw) : 0;
  return Number.isFinite(parsed) ? parsed : 0;
};
const setSeenNow = (email, course, path) => {
  const storage = getBadgeStorage();
  if (!storage || !email || !VIEW_BADGE_PATHS.has(path)) return;
  storage.setItem(badgeStorageKey(email, course, path), String(Date.now()));
};
const itemTime = (item) => {
  if (!item || typeof item !== 'object') return 0;
  return new Date(item.created_date || item.submitted_at || item.updated_date || item.due_date || 0).getTime() || 0;
};
const countNewSince = (items = [], seenAt = 0, ownEmail = '') => (
  Array.isArray(items) ? items : []
).filter(item => itemTime(item) > seenAt && (item?.author_email || '') !== ownEmail).length;
const capBadge = (count) => count > 99 ? '99+' : String(count);

// ── Nav groups
const adminGroups = [
  {
    label: 'Conteúdo',
    items: [
      { icon: BarChart3,     label: 'Dashboard',              path: '/dashboard',         color: 'text-blue-400' },
      { icon: ClipboardCheck,label: 'Trilha do módulo',       path: '/checklist',         color: 'text-indigo-400' },
      { icon: Play,          label: 'Aulas',                  path: '/lessons',           color: 'text-purple-400' },
      { icon: BookOpen,      label: 'Apostila',               path: '/apostila',          color: 'text-emerald-400' },
      { icon: FileText,      label: 'Tarefas',                path: '/tasks',             color: 'text-orange-400' },
      { icon: ClipboardList, label: 'Provas',                 path: '/exams',             color: 'text-violet-400' },
      { icon: Headphones,    label: 'Podcast',                path: '/podcasts',          color: 'text-fuchsia-400' },
      { icon: Flame,         label: 'Ofensivas',              path: '/ofensivas',         color: 'text-orange-500' },
      { icon: HandHeart,     label: 'Mentorias',               path: '/practice',          color: 'text-rose-400' },
    ],
  },
  {
    label: 'Comunidade',
    items: [
      { icon: UsersRound,    label: 'Mural de Superação',      path: '/chat',              color: 'text-blue-400' },
      { icon: MessageSquare, label: 'Suporte ao Aluno',       path: '/forum',             color: 'text-green-400' },
      { icon: Hash,          label: 'Sala de Debates',        path: '/debates',           color: 'text-fuchsia-400' },
      { icon: Heart,         label: 'Terapeuta da Semana',    path: '/terapeuta',         color: 'text-pink-400' },
      { icon: Crown,         label: 'Monitores',              path: '/monitores',         color: 'text-yellow-400' },
    ],
  },
  {
    label: 'Gestão',
    items: [
      { icon: Users,         label: 'Gestão de Alunos',       path: '/students',          color: 'text-indigo-400' },
      { icon: Key,           label: 'Códigos de Acesso',      path: '/keys',              color: 'text-emerald-400' },
      { icon: DollarSign,    label: 'Mensalidades',           path: '/tuitions',          color: 'text-teal-400' },
      { icon: Trophy,        label: 'Participações & Ranking', path: '/scorecontrol',      color: 'text-yellow-400' },
      { icon: ScrollText,    label: 'Histórico Acadêmico',    path: '/historico',         color: 'text-cyan-400' },
      { icon: Bell,          label: 'Avisos',                 path: '/announcements',     color: 'text-amber-400' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { icon: Brain,         label: 'Luna — Assistente IA',   path: '/tutor',             color: 'text-amber-400' },
      { icon: CalendarDays,  label: 'Calendário',             path: '/calendar',          color: 'text-cyan-400' },
      { icon: Medal,         label: 'Certificação',           path: '/certificadora',     color: 'text-yellow-400' },
      { icon: Award,         label: 'Gerar Certificado',      path: '/gerar-certificado', color: 'text-amber-300' },
    ],
  },
];

// ── Student nav groups (consolidated: 20 items, down from 24)
// Alunos não veem o atalho de Aulas (gravação indisponível);
// a Apostila já cobre o conteúdo de estudo.
const studentGroups = [
  {
    label: 'Conteúdo',
    items: [
      { icon: BarChart3,     label: 'Dashboard',              path: '/dashboard',         color: 'text-blue-400' },
      { icon: ClipboardCheck,label: 'Trilha do módulo',       path: '/checklist',         color: 'text-indigo-400' },
      { icon: BookOpen,      label: 'Apostila',               path: '/apostila',          color: 'text-teal-400' },
      { icon: FileText,      label: 'Tarefas',                path: '/tasks',             color: 'text-orange-400' },
      { icon: ClipboardList, label: 'Provas',                 path: '/exams',             color: 'text-violet-400' },
      { icon: Headphones,    label: 'Podcast',                path: '/podcasts',          color: 'text-fuchsia-400' },
      { icon: Flame,         label: 'Ofensivas',              path: '/ofensivas',         color: 'text-orange-500' },
      { icon: HandHeart,     label: 'Mentorias',               path: '/practice',          color: 'text-rose-400' },
    ],
  },
  {
    label: 'Comunidade',
    items: [
      { icon: UsersRound,    label: 'Mural de Superação',      path: '/chat',              color: 'text-blue-400' },
      { icon: MessageSquare, label: 'Suporte ao Aluno',       path: '/forum',             color: 'text-green-400' },
      { icon: Hash,          label: 'Sala de Debates',        path: '/debates',           color: 'text-fuchsia-400' },
      { icon: Heart,         label: 'Terapeuta da Semana',    path: '/terapeuta',         color: 'text-rose-400' },
      { icon: Users,         label: 'Turma',                   path: '/classe',            color: 'text-sky-400' },
    ],
  },
  {
    label: 'Acadêmico',
    items: [
      { icon: Trophy,        label: 'Participações & Histórico', path: '/historico',       color: 'text-yellow-400' },
      { icon: Medal,         label: 'Certificação',           path: '/certificadora',     color: 'text-amber-400' },
      { icon: ScrollText,    label: 'Meu Best Seller',        path: '/bestseller',        color: 'text-emerald-400' },
    ],
  },
  {
    label: 'Minha Área',
    items: [
      { icon: Bell,          label: 'Avisos',                 path: '/announcements',     color: 'text-amber-400' },
      { icon: DollarSign,    label: 'Mensalidades',           path: '/tuitions',          color: 'text-teal-400' },
      { icon: CalendarDays,  label: 'Calendário',             path: '/calendar',          color: 'text-cyan-400' },
      { icon: User,          label: 'Meu Perfil',             path: '/profile',           color: 'text-indigo-400' },
    ],
  },
];

// Determine which groups should start open (if any item is active)
function getInitialOpenGroups(groups, base, pathname) {
  const open = {};
  groups.forEach((g, gi) => {
    if (g.items.some(item => {
      const target = base + item.path;
      return pathname === target || (item.path === '/dashboard' && (pathname === base || pathname === base + '/'));
    })) {
      open[gi] = true;
    }
  });
  return open;
}

export default function Sidebar({ session, mobileOpen: mobileOpenProp, onMobileClose }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logout } = useCustomAuth();
  const [theme, setTheme] = useState(() => getStoredTheme());

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
  };

  useEffect(() => {
    const syncTheme = (event) => setTheme(event.detail || getStoredTheme());
    window.addEventListener('wr-theme-change', syncTheme);
    return () => window.removeEventListener('wr-theme-change', syncTheme);
  }, []);

  const isAdmin = session?.role === 'admin';
  const base = isAdmin ? '/adm' : '/student';
  const groups = isAdmin ? adminGroups : studentGroups;
  const studentEmail = session?.email || session?.code || '';
  const userCourse = session?.course || 'tcc';
  const today = new Date().toISOString().slice(0, 10);
  const studentQueryEnabled = !isAdmin && !!studentEmail && !!userCourse && !session?.code && !session?.codeId;
  const queryDefaults = {
    enabled: studentQueryEnabled,
    staleTime: SIDEBAR_STALE_TIME,
    refetchOnWindowFocus: false,
  };

  const { data: lessons = [] } = useQuery({
    queryKey: ['sidebar-lessons', userCourse],
    queryFn: () => filterCourseRecords(base44.entities.RecordedLesson, userCourse, {}, 'order', 300),
    ...queryDefaults,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: lessonProgress = [] } = useQuery({
    queryKey: ['sidebar-lesson-progress', studentEmail],
    queryFn: () => base44.entities.LessonProgress.filter({ student_email: studentEmail }, '-created_date', 500),
    ...queryDefaults,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ['sidebar-tasks', userCourse],
    queryFn: () => filterCourseRecords(base44.entities.Task, userCourse, {}, '-created_date', 300),
    ...queryDefaults,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: taskSubmissions = [] } = useQuery({
    queryKey: ['sidebar-task-submissions', studentEmail, userCourse, tasks.map((task) => task.id)],
    queryFn: () => filterByParentIds(base44.entities.TaskSubmission, 'task_id', tasks.map((task) => task.id), { student_email: studentEmail }, '-created_date', 500),
    ...queryDefaults,
    enabled: studentQueryEnabled && tasks.length > 0,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: exams = [] } = useQuery({
    queryKey: ['sidebar-exams', userCourse],
    queryFn: () => filterCourseRecords(base44.entities.Exam, userCourse, { is_published: true }, '-created_date', 300),
    ...queryDefaults,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: examSubmissions = [] } = useQuery({
    queryKey: ['sidebar-exam-submissions', studentEmail, userCourse, exams.map((exam) => exam.id)],
    queryFn: () => filterByParentIds(base44.entities.ExamSubmission, 'exam_id', exams.map((exam) => exam.id), { student_email: studentEmail }, '-submitted_at', 500),
    ...queryDefaults,
    enabled: studentQueryEnabled && exams.length > 0,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: challenges = [] } = useQuery({
    queryKey: ['sidebar-daily-challenge', userCourse, today],
    queryFn: () => filterCourseRecords(base44.entities.DailyChallenge, userCourse, { date: today }, '-created_date', 5),
    ...queryDefaults,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: challengeResponses = [] } = useQuery({
    queryKey: ['sidebar-daily-response', studentEmail, userCourse, today, challenges.map((item) => item.id)],
    queryFn: () => filterByParentIds(base44.entities.DailyChallengeResponse, 'challenge_id', challenges.map((item) => item.id), { student_email: studentEmail, date: today }, '-created_date', 5),
    ...queryDefaults,
    enabled: studentQueryEnabled && challenges.length > 0,
    refetchInterval: SIDEBAR_REFETCH_INTERVAL,
  });
  const { data: chatMessages = [] } = useQuery({
    queryKey: ['overcoming-wall-messages', `class_chat_${userCourse}`],
    queryFn: () => base44.functions.invoke('saveStudentRecord', {
      action: 'listChatMessages', session_id: `class_chat_${userCourse}`,
      actor_email: session?.email, access_code: session?.code, access_code_id: session?.codeId,
    }).then(res => res?.data?.records || res?.data || []),
    ...queryDefaults,
    refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL,
  });
  const { data: forumPosts = [] } = useQuery({ queryKey: ['sidebar-forum-posts', userCourse], queryFn: () => base44.entities.ForumPost.filter({ course: userCourse, space: 'forum' }, '-created_date', 100), ...queryDefaults, refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL });
  const { data: forumReplies = [] } = useQuery({ queryKey: ['sidebar-forum-replies', userCourse], queryFn: () => base44.entities.ForumReply.filter({ course: userCourse, space: 'forum' }, '-created_date', 300), ...queryDefaults, refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL });
  const { data: debatePosts = [] } = useQuery({ queryKey: ['sidebar-debate-posts', userCourse], queryFn: () => filterCourseRecords(base44.entities.ForumPost, userCourse, { space: 'debates' }, '-created_date', 100), ...queryDefaults, refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL });
  const { data: debateReplies = [] } = useQuery({ queryKey: ['sidebar-debate-replies', userCourse, debatePosts.map((post) => post.id)], queryFn: () => filterByParentIds(base44.entities.ForumReply, 'post_id', debatePosts.map((post) => post.id), {}, '-created_date', 300), ...queryDefaults, enabled: studentQueryEnabled && debatePosts.length > 0, refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL });
  const { data: pairings = [] } = useQuery({ queryKey: ['sidebar-therapist-pairings', studentEmail], queryFn: () => base44.entities.TherapistPairing.filter({ therapist_email: studentEmail }, '-created_date', 20), ...queryDefaults, refetchInterval: SIDEBAR_REFETCH_INTERVAL });
  const { data: announcements = [] } = useQuery({ queryKey: ['visible-announcements', studentEmail, userCourse, 100], queryFn: () => loadVisibleAnnouncements(base44.entities.Announcement, { email: studentEmail, course: userCourse }), ...queryDefaults, refetchInterval: SIDEBAR_ACTIVITY_REFETCH_INTERVAL });
  const { data: tuitions = [] } = useQuery({ queryKey: ['sidebar-tuitions', studentEmail], queryFn: () => base44.entities.Tuition.filter({ student_email: studentEmail }, '-due_date', 100), ...queryDefaults, refetchInterval: SIDEBAR_REFETCH_INTERVAL });
  const { moduleUnlocked } = useApostilaModuleUnlocks(userCourse, studentQueryEnabled ? session : null);

  useEffect(() => {
    if (isAdmin || !studentEmail) return;
    const current = location.pathname.replace(base, '') || '/dashboard';
    setSeenNow(studentEmail, userCourse, current);
  }, [base, isAdmin, location.pathname, studentEmail, userCourse]);

  useEffect(() => {
    if (isAdmin || !studentEmail) return;
    VIEW_BADGE_PATHS.forEach((path) => {
      if (getSeenAt(studentEmail, userCourse, path) === 0) {
        setSeenNow(studentEmail, userCourse, path);
      }
    });
  }, [isAdmin, studentEmail, userCourse]);

  const studentBadges = useMemo(() => {
    if (isAdmin || !studentEmail) return {};
    const lessonDone = new Set(lessonProgress.filter(progress => progress?.watched && progress?.lesson_id).map(progress => progress.lesson_id));
    const submittedTasks = new Set(taskSubmissions.map(submission => submission?.task_id).filter(Boolean));
    const submittedExams = new Set(examSubmissions.filter(submission => submission?.passed !== false).map(submission => submission?.exam_id).filter(Boolean));
    const latestChallenge = challenges[0];
    const response = latestChallenge && challengeResponses.find(challengeResponse => challengeResponse?.challenge_id === latestChallenge.id);
    const challengeTotal = latestChallenge?.questions?.length || 8;
    const activeTherapistPending = pairings.filter(pairing => pairing && !pairing.therapist_submitted).length;
    const validTuitions = tuitions.filter(Boolean);
    const tuitionsPending = validTuitions.filter(tuition => tuition.status !== 'paid').length;
    const tuitionsNew = countNewSince(validTuitions, getSeenAt(studentEmail, userCourse, '/tuitions'), studentEmail);
    return {
      '/ofensivas': latestChallenge && (!response || (Number(response.questions_answered) || 0) < challengeTotal) ? 1 : 0,
      '/lessons': lessons.filter(lesson => lesson?.id && !lesson.is_hidden && !lessonDone.has(lesson.id)).length,
      '/tasks': tasks.filter(task => task?.id && !task.is_hidden && !submittedTasks.has(task.id) && !(task.module_number && !moduleUnlocked[Number(task.module_number) - 1])).length,
      '/exams': exams.filter(exam => exam?.id && !exam.is_hidden && !submittedExams.has(exam.id)).length,
      '/chat': countNewSince(chatMessages, getSeenAt(studentEmail, userCourse, '/chat'), studentEmail),
      '/forum': countNewSince([...forumPosts, ...forumReplies], getSeenAt(studentEmail, userCourse, '/forum'), studentEmail),
      '/debates': countNewSince([...debatePosts, ...debateReplies], getSeenAt(studentEmail, userCourse, '/debates'), studentEmail),
      '/terapeuta': activeTherapistPending,
      '/announcements': countNewSince(announcements, getSeenAt(studentEmail, userCourse, '/announcements'), studentEmail),
      '/tuitions': Math.max(tuitionsPending, tuitionsNew),
    };
  }, [isAdmin, studentEmail, userCourse, lessons, lessonProgress, tasks, taskSubmissions, exams, examSubmissions, challenges, challengeResponses, chatMessages, forumPosts, forumReplies, debatePosts, debateReplies, pairings, announcements, tuitions, moduleUnlocked]);

  const [openGroups, setOpenGroups] = useState(() =>
    getInitialOpenGroups(groups, base, location.pathname)
  );

  useEffect(() => {
    const active = getInitialOpenGroups(groups, base, location.pathname);
    if (Object.keys(active).length > 0) {
      setOpenGroups(prev => ({ ...prev, ...active }));
    }
  }, [base, groups, location.pathname]);

  const toggleGroup = (gi) => {
    setOpenGroups(prev => ({ ...prev, [gi]: !prev[gi] }));
  };

  const isOpen = mobileOpenProp !== undefined ? mobileOpenProp : mobileOpen;
  const handleClose = () => {
    if (onMobileClose) onMobileClose();
    else setMobileOpen(false);
  };

  const initials = session?.name
    ? session.name.split(' ').map(namePart => namePart[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  const avatarBg = session?.avatarColor || (isAdmin ? '#5b5ef4' : '#7c3aed');

  const isActive = (path) => {
    const target = base + path;
    return location.pathname === target || (path === '/dashboard' && (location.pathname === base || location.pathname === base + '/'));
  };

  const NavLink = ({ item }) => {
    const active = isActive(item.path);
    const badgeCount = !isAdmin && STUDENT_BADGE_PATHS.has(item.path) ? (studentBadges[item.path] || 0) : 0;
    return (
      <Link
        to={base + item.path}
        onClick={handleClose}
        className={`group relative flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-all duration-200 ${
          active
            ? 'border-sidebar-primary/25 bg-gradient-to-r from-sidebar-primary/18 via-sidebar-primary/6 to-transparent text-sidebar-accent-foreground'
            : 'border-transparent text-sidebar-foreground/60 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
        }`}
      >
        {active && <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-sidebar-primary" />}
        <item.icon size={15} className={active ? 'text-sidebar-primary' : 'text-sidebar-foreground/40 transition-colors group-hover:text-sidebar-foreground/70'} />
        <span className="flex-1 text-[12px] font-medium leading-tight">{item.label}</span>
        {badgeCount > 0 && (
          <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[9px] font-black leading-none flex items-center justify-center shadow-[0_0_0_2px_rgba(10,10,20,0.95)] animate-pulse">
            {capBadge(badgeCount)}
          </span>
        )}
        {active && <ChevronRight size={11} className="opacity-30" />}
      </Link>
    );
  };

  function NotificationsLink() {
    const { data: notifications = [] } = useQuery({
      queryKey: ['notifications-admin'],
      queryFn: () => base44.entities.Notification.filter({ recipient_email: 'admin' }, '-created_date', 50),
      refetchInterval: 15000,
    });
    const unread = notifications.filter(notification => notification && !notification.is_read).length;
    const active = isActive('/ring');
    return (
      <div className="px-3 py-2 border-t border-sidebar-border">
        <Link
          to={base + '/ring'}
          onClick={handleClose}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
            active ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground'
          }`}
        >
          <div className="relative">
            <Bell size={15} className={unread > 0 ? 'text-orange-400' : ''} />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] font-bold min-w-[14px] h-[14px] px-0.5 rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </div>
          <span className="font-medium text-[12.5px] flex-1">Notificações</span>
          {unread > 0 && !active && (
            <span className="text-[10px] font-bold text-orange-300">{unread} nova{unread > 1 ? 's' : ''}</span>
          )}
        </Link>
      </div>
    );
  }

  return (
    <>


      {isOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={handleClose} />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-[17rem] lg:w-[16.5rem] flex flex-col
        sidebar-glass text-sidebar-foreground
        border-r border-sidebar-border
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Marca */}
        <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-3.5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sidebar-primary/30 bg-gradient-to-br from-sidebar-primary/15 to-transparent">
              <img src={WR_PRIMARY_LOGO} alt="WR" className="h-7 w-7 object-contain" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-sidebar-primary ring-2 ring-sidebar" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[12.5px] font-semibold uppercase tracking-[0.2em] text-sidebar-foreground">{BRAND_SHORT_NAME}</h1>
              <p className="mt-0.5 truncate text-[8px] uppercase leading-tight tracking-[0.14em] text-sidebar-foreground/45">Instituto de Desenvolvimento Humano</p>
            </div>
          </div>
          <button onClick={handleClose} aria-label="Fechar menu" className="rounded-lg p-1.5 text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground lg:hidden">
            <X size={16} />
          </button>
        </div>

        {/* Nav — collapsible groups */}
        <nav className="px-2 py-2 flex flex-col gap-0 flex-grow overflow-y-auto scrollbar-thin">
          <MyCoursesLink onClick={handleClose} />
          {groups.map((group, gi) => {
            const isGroupOpen = openGroups[gi] ?? false;
            const hasActiveItem = group.items.some(item => isActive(item.path));

            return (
              <div key={gi} className="mb-0.5">
                {/* Group header — clickable to expand/collapse */}
                <button
                  onClick={() => toggleGroup(gi)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors ${
                    hasActiveItem ? 'text-sidebar-foreground/85' : 'text-sidebar-foreground/45 hover:text-sidebar-foreground/70'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[8.5px] font-semibold uppercase tracking-[0.22em]">
                    <span className="h-1 w-1 rounded-full bg-sidebar-primary/70" />
                    {group.label}
                  </span>
                  {isGroupOpen
                    ? <ChevronDown size={11} className="opacity-50" />
                    : <ChevronRight size={11} className="opacity-40" />
                  }
                </button>

                {/* Items */}
                {isGroupOpen && (
                  <div className="flex flex-col gap-0.5 pl-1 pb-1">
                    {group.items.map(item => <NavLink key={item.path} item={item} />)}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Admin notifications */}
        {isAdmin && <NotificationsLink />}

        {/* Rodapé do usuário */}
        <div className="border-t border-sidebar-border p-2.5">
          <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-sidebar-border/60 bg-sidebar-accent/25 p-2">
            {session?.photoUrl ? (
              <img src={session.photoUrl} alt="Avatar" className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-sidebar-primary/30" />
            ) : (
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ring-1 ring-sidebar-primary/30"
                style={{ backgroundColor: avatarBg }}
              >
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-sidebar-foreground">{session?.name || 'Usuário'}</p>
              <p className="truncate text-[8.5px] uppercase tracking-[0.12em] text-sidebar-foreground/45">{functionLabel(session?.profileCategory, session?.role)}</p>
            </div>
            <Sparkles size={11} className="shrink-0 text-sidebar-primary/45" />
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={logout}
              className="flex flex-1 items-center gap-2 rounded-lg px-2.5 py-1.5 text-[10.5px] font-medium text-sidebar-foreground/50 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={13} />
              Sair da conta
            </button>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <LunaLauncher />
          </div>
          <p className="px-1.5 pt-1.5 text-[7.5px] leading-snug text-sidebar-foreground/30">
            {BRAND_LEGAL_NAME} · CNPJ {BRAND_CNPJ}
          </p>
        </div>
      </aside>
    </>
  );
}