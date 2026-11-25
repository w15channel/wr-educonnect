import React, { useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';
import { MessageCircle, Crown, Star, Activity, Search, Phone, X, Users, Award } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import useCourseFilteredEmails from '@/hooks/useCourseFilteredEmails';
import { startOfWeek, format } from 'date-fns';
import { buildParticipationRanking } from '@/lib/participationUtils';
import useRankingPodcasts from '@/hooks/useRankingPodcasts';
import useRankingChallenges from '@/hooks/useRankingChallenges';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { COMMUNITY_COURSES } from '@/lib/communityScope';
import { currentMonitorBatch } from '@/lib/monitorHistory';
import { getAvatarPrefixedName, getInitials, resolveAvatarEmoji, resolveDisplayName } from '@/lib/avatarUtils';
import Monitores from './Monitores';
import useModuleTrophies from '@/hooks/useModuleTrophies';
import ModuleTrophies from '@/components/achievements/ModuleTrophies';
import AchievementShowcase from '@/components/achievements/AchievementShowcase';

function getBrTime() {
  // GMT-3
  const now = new Date();
  return new Date(now.getTime() - 3 * 60 * 60 * 1000);
}

function StudentAvatar({ name, photoUrl, avatarColor, avatarEmoji, size = 56 }) {
  const initials = getInitials(name);
  const bg = avatarColor || '#5b5ef4';

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className="rounded-full object-cover ring-4 ring-white/30"
        style={{ width: size, height: size, border: `3px solid ${bg}` }}
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold text-white ring-4 ring-white/30"
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.34, border: `3px solid ${bg}` }}
    >
      {avatarEmoji ? <span style={{ fontSize: size * 0.45 }}>{avatarEmoji}</span> : initials}
    </div>
  );
}

function StudentCard({ profile, code, rank, participations = 0, isMonitor, monitorRank, isTopTask, trophies, contributionAwards = [], beginnerAwards = [], session, navigate, onOpenDetails }) {
  const name = resolveDisplayName({ email: code?.student_email, code, profile });
  const nickname = profile?.nickname || '';
  const photoUrl = profile?.photo_url || code?.profile_photo_url || '';
  const avatarColor = profile?.avatar_color || code?.profile_avatar_color || '#5b5ef4';
  const avatarEmoji = resolveAvatarEmoji(profile?.avatar_emoji || code?.profile_avatar_emoji);
  const bio = profile?.bio || '';
  const whatsapp = profile?.whatsapp || '';
  const email = code?.student_email || '';
  const publicName = getAvatarPrefixedName(name, profile?.avatar_emoji || code?.profile_avatar_emoji);

  const isMe = session?.email === email;

  const handleDM = (e) => {
    e.stopPropagation();
    if (email && !isMe) navigate(`../dm/${encodeURIComponent(email)}`);
  };

  const handleWhatsapp = (e) => {
    e.stopPropagation();
    if (whatsapp) {
      const num = whatsapp.replace(/\D/g, '');
      window.open(`https://wa.me/${num}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div role="button" tabIndex={0} onClick={() => onOpenDetails?.({ profile, code })} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenDetails?.({ profile, code }); }} className="relative w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col items-center gap-3 text-center shadow-sm hover:shadow-lg hover:border-white/20 transition-all duration-200 cursor-pointer">
      <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
        {isMonitor && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-400 border border-yellow-400/30">
            <Crown size={9} /> Monitor
            {monitorRank && <span>#{monitorRank}</span>}
          </span>
        )}
        {isTopTask && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-400 border border-emerald-400/30">
            <Star size={9} /> Top Participação
          </span>
        )}
      </div>
      {rank && (
        <div className="absolute top-3 left-3">
          <span className="text-[10px] font-bold text-primary/70 bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-full">
            #{rank}
          </span>
        </div>
      )}
      <StudentAvatar
        name={name}
        photoUrl={photoUrl}
        avatarColor={avatarColor}
        avatarEmoji={avatarEmoji}
        size={64}
      />
      <div className="w-full min-w-0">
        <div className="flex items-center justify-center gap-1"><p className="min-w-0 truncate font-bold text-foreground text-sm leading-tight">{publicName}</p><ModuleTrophies completions={trophies} compact />{beginnerAwards.length > 0 && <span title="Coroa Bronze do Iniciante" aria-label="Coroa Bronze do Iniciante" className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-700/40 bg-amber-800/15 text-amber-700"><Crown size={12} /></span>}{contributionAwards.length > 0 && <span title="Diamante da Contribuição" aria-label="Diamante da Contribuição" className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cyan-300 bg-cyan-100 text-[11px] shadow-sm dark:border-cyan-400/60 dark:bg-cyan-950 dark:text-cyan-100">💎</span>}</div>
        {nickname && nickname !== name && <p className="text-xs text-muted-foreground truncate">"{nickname}"</p>}
        {bio && <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-snug">{bio}</p>}
        <div className="flex items-center justify-center gap-1 mt-1.5">
          <Activity size={11} className="text-primary" />
          <span className="text-[11px] font-bold text-primary">{participations} participações</span>
        </div>
      </div>
      {!isMe && (
        <div className="flex gap-2 w-full mt-1">
          <button
            onClick={handleDM}
            className="flex-1 flex items-center justify-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl py-2 text-xs font-bold transition-colors"
          >
            <MessageCircle size={13} /> Mensagem
          </button>
          {whatsapp && (
            <button
              onClick={handleWhatsapp}
              className="flex-1 flex items-center justify-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-600 border border-green-500/20 rounded-xl py-2 text-xs font-bold transition-colors"
            >
              <Phone size={13} /> WhatsApp
            </button>
          )}
        </div>
      )}
      {isMe && (
        <span className="text-[10px] text-primary font-bold bg-primary/10 px-3 py-1 rounded-full border border-primary/20">Você</span>
      )}
    </div>
  );
}

function getAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(`${birthDate}T12:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const now = getBrTime();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age >= 0 ? age : null;
}

export default function Classe() {
  const { user: session } = useOutletContext();
  const isAdmin = session?.role === 'admin';
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('turma');
  const { emails: courseEmails, course: routeCourse, codePrefix } = useCourseFilteredEmails();
  const activeCourse = routeCourse || session?.course || 'tcc';
  const { data: rankingPodcasts = [] } = useRankingPodcasts(isAdmin ? null : activeCourse);
  const { completions: moduleCompletions, byEmail: moduleTrophiesByEmail } = useModuleTrophies(isAdmin ? null : activeCourse);

  const { data: codes = [], isLoading: loadingCodes } = useQuery({
    queryKey: ['access-codes'],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 2000),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['student-profiles'],
    queryFn: () => base44.entities.StudentProfile.list('-created_date', 10000),
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ['classe-lessons', isAdmin ? 'geral' : activeCourse],
    queryFn: () => isAdmin ? base44.entities.RecordedLesson.list('order', 1000)
      : filterCourseRecords(base44.entities.RecordedLesson, activeCourse, {}, 'order', 300),
  });
  const { data: lessonProgresses = [] } = useQuery({
    queryKey: ['classe-lesson-progress'],
    queryFn: () => base44.entities.LessonProgress.list('-created_date', 3000),
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ['classe-tasks', isAdmin ? 'geral' : activeCourse],
    queryFn: () => isAdmin ? base44.entities.Task.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Task, activeCourse, {}, '-created_date', 300),
  });
  const { data: taskSubmissions = [] } = useQuery({
    queryKey: ['classe-task-subs'],
    queryFn: () => base44.entities.TaskSubmission.list('-created_date', 2000),
  });
  const { data: exams = [] } = useQuery({
    queryKey: ['classe-exams', isAdmin ? 'geral' : activeCourse],
    queryFn: () => isAdmin ? base44.entities.Exam.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Exam, activeCourse, {}, '-created_date', 300),
  });
  const { data: examSubmissions = [] } = useQuery({
    queryKey: ['classe-exam-subs', isAdmin ? 'geral' : activeCourse, exams.map((exam) => exam.id)],
    queryFn: () => isAdmin ? base44.entities.ExamSubmission.list('-submitted_at', 2000)
      : filterByParentIds(base44.entities.ExamSubmission, 'exam_id', exams.map((exam) => exam.id), {}, '-submitted_at', 2000),
    enabled: isAdmin || exams.length > 0,
  });
  const { data: forumPosts = [] } = useQuery({
    queryKey: ['classe-forum-posts', isAdmin ? 'geral' : activeCourse],
    queryFn: () => isAdmin ? base44.entities.ForumPost.list('-created_date', 1500)
      : filterCourseRecords(base44.entities.ForumPost, activeCourse, {}, '-created_date', 1500),
  });
  const { data: forumReplies = [] } = useQuery({
    queryKey: ['classe-forum-replies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date', 2000),
  });
  const { data: mentorships = [] } = useQuery({
    queryKey: ['classe-mentorships', isAdmin ? 'geral' : activeCourse],
    queryFn: () => loadSharedAreaRecords(base44.entities.Mentorship, { course: activeCourse, isAdmin, sort: '-date', limit: 500 }),
  });
  const { data: therapistPairings = [] } = useQuery({
    queryKey: ['classe-pairings'],
    queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 500),
  });
  const { dailyChallenges, challengeResponses } = useRankingChallenges(isAdmin ? null : activeCourse);

  const { data: monitorHistory = [] } = useQuery({
    queryKey: ['monitor-history', isAdmin ? 'geral' : activeCourse],
    queryFn: async () => {
      const courses = isAdmin ? COMMUNITY_COURSES.map(({ id }) => id) : [activeCourse];
      const groups = await Promise.all(courses.map((course) => filterCourseRecords(base44.entities.MonitorHistory, course, {}, '-period_start', 100)));
      return groups.flat();
    },
  });

  const { data: contributionAwards = [] } = useQuery({
    queryKey: ['class-contribution-awards', isAdmin ? 'geral' : activeCourse],
    queryFn: () => base44.entities.Achievement.filter(isAdmin ? { kind: 'tuition' } : { course: activeCourse, kind: 'tuition' }, '-occurred_at', 2000),
  });
  const { data: beginnerAwards = [] } = useQuery({
    queryKey: ['class-beginner-awards', isAdmin ? 'geral' : activeCourse],
    queryFn: () => base44.entities.Achievement.filter(isAdmin ? { kind: 'beginner' } : { course: activeCourse, kind: 'beginner' }, '-occurred_at', 2000),
  });

  const today = new Date();
  const weekStart = format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const currentMonitors = currentMonitorBatch(monitorHistory, isAdmin ? null : activeCourse);
  const monitorEmails = new Set(currentMonitors.map(m => m.student_email));
  const weekStartTime = new Date(`${weekStart}T00:00:00`).getTime();
  const weeklyTrophies = moduleCompletions.filter((item) => new Date(item.submitted_at || item.created_date).getTime() >= weekStartTime);

  const courseEmailSet = courseEmails || new Set(
    codes
      .filter(c => c.course === activeCourse && c.student_email && (!codePrefix || (c.code || '').startsWith(codePrefix)))
      .map(c => c.student_email)
  );

  const participationRanking = buildParticipationRanking(
    codes,
    profiles,
    {
      lessons,
      podcasts: rankingPodcasts,
      lessonProgresses,
      tasks,
      taskSubmissions,
      exams,
      examSubmissions,
      forumPosts,
      forumReplies,
      mentorships,
      therapistPairings,
      challengeResponses,
      dailyChallenges,
    },
    { course: isAdmin ? null : activeCourse, codePrefix: isAdmin ? null : codePrefix }
  );
  const rankPosition = {};
  const participationsByEmail = {};
  participationRanking.forEach((entry, idx) => {
    rankPosition[entry.email] = idx + 1;
    participationsByEmail[entry.email] = entry.total;
  });

  const weeklyTopEmail = participationRanking[0]?.total > 0 ? participationRanking[0].email : null;

  const activeStudents = codes.filter(c =>
    c.is_active !== false &&
    c.student_email &&
    (isAdmin || !codePrefix || (c.code || '').startsWith(codePrefix)) &&
    (isAdmin || !courseEmailSet || courseEmailSet.has(c.student_email))
  ).filter((code, index, all) => !isAdmin || all.findIndex((item) => String(item.student_email || '').trim().toLowerCase() === String(code.student_email || '').trim().toLowerCase()) === index);

  const students = activeStudents.map(code => {
    const profile = profiles.find(p => p.student_email === code.student_email);
    return { code, profile };
  });

  const sorted = [...students].sort((a, b) => {
    const nameA = resolveDisplayName({ email: a.code?.student_email, code: a.code, profile: a.profile }).toLowerCase();
    const nameB = resolveDisplayName({ email: b.code?.student_email, code: b.code, profile: b.profile }).toLowerCase();
    return nameA.localeCompare(nameB, 'pt-BR');
  });

  const filtered = sorted.filter(({ code, profile }) => {
    const name = resolveDisplayName({ email: code?.student_email, code, profile }).toLowerCase();
    const nick = (profile?.nickname || '').toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || nick.includes(q);
  });

  return (
    <div className="app-page max-w-6xl mx-auto animate-fade-in-up">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl lg:text-2xl font-bold text-foreground">Turma</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Conheça seus colegas e os monitores da semana</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-5 flex-wrap h-auto">
          <TabsTrigger value="turma"><Users size={13} className="mr-1.5" /> Colegas</TabsTrigger>
          <TabsTrigger value="podio"><Crown size={13} className="mr-1.5" /> Pódio & Monitores</TabsTrigger>
        </TabsList>

        <TabsContent value="turma">
          {/* Destaques da semana */}
          {(currentMonitors.length > 0 || weeklyTrophies.length > 0 || weeklyTopEmail) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {(currentMonitors.length > 0 || weeklyTrophies.length > 0) && (
                <div className="bg-yellow-500/5 backdrop-blur-md border border-yellow-400/20 rounded-2xl p-4 flex items-center gap-3">
                  <Award size={28} className="text-yellow-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-yellow-600 uppercase tracking-wide">Conquistas da Semana</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {currentMonitors.sort((a, b) => a.rank_position - b.rank_position).map(m => { const code = codes.find((entry) => entry.student_email === m.student_email); const profile = profiles.find((entry) => entry.student_email === m.student_email); return <span key={m.id} className="text-xs font-semibold text-foreground bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded-full">{m.rank_position === 1 ? '🥇' : m.rank_position === 2 ? '🥈' : '🥉'} {resolveDisplayName({ email: m.student_email, code, profile })}</span>; })}
                      {weeklyTrophies.map((item) => { const code = codes.find((entry) => entry.student_email === item.student_email); const profile = profiles.find((entry) => entry.student_email === item.student_email); return <span key={item.id} className="inline-flex items-center gap-1 text-xs font-semibold text-foreground bg-violet-400/10 border border-violet-400/20 px-2 py-0.5 rounded-full"><ModuleTrophies completions={[item]} compact /> {resolveDisplayName({ email: item.student_email, code, profile })} · Módulo {item.moduleNumber}</span>; })}
                    </div>
                  </div>
                </div>
              )}
              {weeklyTopEmail && (
                <div className="bg-emerald-500/5 backdrop-blur-md border border-emerald-400/20 rounded-2xl p-4 flex items-center gap-3">
                  <Star size={28} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Líder em Participações</p>
                    <p className="text-sm font-bold text-foreground mt-0.5">
                      {(() => {
                        const c = codes.find(c => c.student_email === weeklyTopEmail);
                        const p = profiles.find(p => p.student_email === weeklyTopEmail);
                        return resolveDisplayName({ email: weeklyTopEmail, code: c, profile: p });
                      })()}
                    </p>
                    <p className="text-xs text-muted-foreground">1º lugar no ranking de atividades realizadas ({participationsByEmail[weeklyTopEmail] || 0} atividades)</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search */}
          <div className="relative mb-5">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar colega por nome ou apelido..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
          </div>

          {/* Grid */}
          {loadingCodes ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="bg-card rounded-2xl border border-border animate-pulse h-52" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg font-semibold">Nenhum aluno encontrado</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map(({ code, profile }) => (
                <StudentCard
                  key={code.id}
                  code={code}
                  profile={profile}
                  rank={rankPosition[code.student_email]}
                  participations={participationsByEmail[code.student_email] || 0}
                  isMonitor={monitorEmails.has(code.student_email)}
                  monitorRank={currentMonitors.find(m => m.student_email === code.student_email)?.rank_position}
                  isTopTask={code.student_email === weeklyTopEmail}
                  trophies={moduleTrophiesByEmail.get(String(code.student_email).toLowerCase()) || []}
                  beginnerAwards={beginnerAwards.filter((item) => String(item.student_email).toLowerCase() === String(code.student_email).toLowerCase())}
                  contributionAwards={(() => {
                    const matched = contributionAwards.filter((item) => String(item.student_email).toLowerCase() === String(code.student_email).toLowerCase());
                    return matched.length > 0 ? matched : [{ id: `default-diamond-${code.id}`, kind: 'tuition' }];
                  })()}
                  onOpenDetails={setSelectedStudent}
                  session={session}
                  navigate={navigate}
                />
              ))}
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground mt-6">{filtered.length} aluno{filtered.length !== 1 ? 's' : ''} na turma</p>
        </TabsContent>

        <TabsContent value="podio">
          <Monitores />
        </TabsContent>
      </Tabs>

      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedStudent(null)}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto border border-white/15 rounded-3xl p-5 relative" style={{ backgroundColor: (selectedStudent?.profile?.avatar_color || selectedStudent?.code?.profile_avatar_color || '#0f172a') }} onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setSelectedStudent(null)} className="absolute right-3 top-3 text-white/70 hover:text-white">
              <X size={18} />
            </button>
            {(() => {
              const code = selectedStudent.code;
              const profile = selectedStudent.profile;
              const name = resolveDisplayName({ email: code?.student_email, code, profile });
              const photoUrl = profile?.photo_url || code?.profile_photo_url || '';
              const avatarColor = profile?.avatar_color || code?.profile_avatar_color || '#5b5ef4';
              const avatarEmoji = resolveAvatarEmoji(profile?.avatar_emoji || code?.profile_avatar_emoji);
              const bio = profile?.bio || code?.profile_bio || '';
              const nickname = profile?.nickname || '';
              const age = getAge(profile?.birth_date);
              const whatsapp = profile?.whatsapp || '';
              const publicName = getAvatarPrefixedName(name, profile?.avatar_emoji || code?.profile_avatar_emoji);
              return (
                <div className="text-white">
                  <div className="mx-auto w-fit mb-4">
                    <StudentAvatar name={name} photoUrl={photoUrl} avatarColor={avatarColor} avatarEmoji={avatarEmoji} size={132} />
                  </div>
                  <h3 className="text-xl font-bold text-center">{publicName}</h3>
                  {nickname && nickname !== name && <p className="text-center text-sm text-white/70 mt-0.5">"{nickname}"</p>}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                      <p className="text-white/60">Idade</p>
                      <p className="font-semibold">{age !== null ? `${age} anos` : 'Não informado'}</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                      <p className="text-white/60">WhatsApp</p>
                      <p className="font-semibold">{whatsapp || 'Não informado'}</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                      <p className="text-white/60">E-mail</p>
                      <p className="font-semibold break-all">{code?.student_email || profile?.email || 'Não informado'}</p>
                    </div>
                  </div>
                  <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-3">
                    <p className="text-xs text-white/60 mb-1">Apresentação pessoal / descrição completa</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{bio || 'Este colega ainda não adicionou descrição no perfil.'}</p>
                  </div>
                  <AchievementShowcase dark trophies={moduleTrophiesByEmail.get(String(code?.student_email || '').toLowerCase()) || []} monitorAwards={monitorHistory.filter((item) => item.student_email === code?.student_email)} contributionAwards={(() => { const matched = contributionAwards.filter((item) => String(item.student_email).toLowerCase() === String(code?.student_email).toLowerCase()); return matched.length > 0 ? matched : [{ id: `default-diamond-${code?.id || code?.student_email}`, kind: 'tuition' }]; })()} beginnerAwards={beginnerAwards.filter((item) => String(item.student_email).toLowerCase() === String(code?.student_email).toLowerCase())} />
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}