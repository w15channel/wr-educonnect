import React, { useMemo, useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useDisplayNameResolver } from '@/hooks/useOvercomingWall';
import { Crown, Download, Calendar, RotateCcw, UserPlus, MessageCircle, BarChart3, Trash2, Activity, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { buildParticipationRanking } from '@/lib/participationUtils';
import useRankingPodcasts from '@/hooks/useRankingPodcasts';
import useRankingChallenges from '@/hooks/useRankingChallenges';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { currentMonitorBatch, groupMonitorHistory, monitorEnrollments, newMonitorBatch } from '@/lib/monitorHistory';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';
import { adminApi } from '@/lib/adminApi';
import { COMMUNITY_COURSES, communityDestinations, sendCommunityMessages } from '@/lib/communityScope';
import { resolveStudentIdentity } from '@/lib/studentIdentity';
import { BRAND_CNPJ, BRAND_LEGAL_NAME, WR_CERTIFICATE_LOGO } from '@/lib/brand';
import { saveBlobWithPicker, shareBlob } from '@/lib/fileExport';

function MonitorBadge({ rank }) {
  const colors = { 1: 'bg-yellow-400 text-yellow-900', 2: 'bg-slate-300 text-slate-800', 3: 'bg-amber-600 text-amber-100' };
  const labels = { 1: '🥇 1º Monitor', 2: '🥈 2º Monitor', 3: '🥉 3º Monitor' };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${colors[rank] || 'bg-primary/10 text-primary'}`}>
      <Crown size={11} /> {labels[rank] || 'Monitor'}
    </span>
  );
}

export default function Monitores() {
  const { user: session } = useOutletContext();
  const isTeacher = session?.role === 'admin';
  const queryClient = useQueryClient();
  const [certStudent, setCertStudent] = useState(null);
  const [defining, setDefining] = useState(false);
  const certRef = useRef(null);
  const { getDisplayName } = useDisplayNameResolver();

  const activeCourse = session?.course || 'tcc';
  const { data: rankingPodcasts = [], isLoading: podcastsLoading, error: podcastsError } = useRankingPodcasts(isTeacher ? null : activeCourse);

  const { data: accessCodes = [], isLoading: codesLoading, error: codesError } = useQuery({
    queryKey: ['access-codes'],
    queryFn: () => base44.entities.AccessCode.list('-created_date', 2000),
  });

  const { data: profiles = [], isLoading: profilesLoading, error: profilesError } = useQuery({
    queryKey: ['monitors-profiles'],
    queryFn: () => base44.entities.StudentProfile.list('-updated_date', 5000),
  });

  const { data: lessons = [], isLoading: lessonsLoading, error: lessonsError } = useQuery({
    queryKey: ['monitors-lessons', isTeacher ? 'geral' : activeCourse],
    queryFn: () => isTeacher ? base44.entities.RecordedLesson.list('order', 1000)
      : filterCourseRecords(base44.entities.RecordedLesson, activeCourse, {}, 'order', 300),
  });
  const { data: lessonProgresses = [], isLoading: progressLoading, error: progressError } = useQuery({
    queryKey: ['monitors-lesson-progress'],
    queryFn: () => base44.entities.LessonProgress.list('-created_date', 3000),
  });
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useQuery({
    queryKey: ['monitors-tasks', isTeacher ? 'geral' : activeCourse],
    queryFn: () => isTeacher ? base44.entities.Task.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Task, activeCourse, {}, '-created_date', 300),
  });
  const { data: taskSubmissions = [], isLoading: submissionsLoading, error: submissionsError } = useQuery({
    queryKey: ['monitors-task-subs'],
    queryFn: () => base44.entities.TaskSubmission.list('-created_date', 2000),
  });
  const { data: exams = [], isLoading: examsLoading, error: examsError } = useQuery({
    queryKey: ['monitors-exams', isTeacher ? 'geral' : activeCourse],
    queryFn: () => isTeacher ? base44.entities.Exam.list('-created_date', 1000)
      : filterCourseRecords(base44.entities.Exam, activeCourse, {}, '-created_date', 300),
  });
  const { data: examSubmissions = [], isLoading: examSubsLoading, error: examSubsError } = useQuery({
    queryKey: ['monitors-exam-subs', isTeacher ? 'geral' : activeCourse, exams.map((exam) => exam.id)],
    queryFn: () => isTeacher ? base44.entities.ExamSubmission.list('-submitted_at', 2000)
      : filterByParentIds(base44.entities.ExamSubmission, 'exam_id', exams.map((exam) => exam.id), {}, '-submitted_at', 2000),
    enabled: isTeacher || exams.length > 0,
  });
  const { data: forumPosts = [], isLoading: postsLoading, error: postsError } = useQuery({
    queryKey: ['monitors-forum-posts', isTeacher ? 'geral' : activeCourse],
    queryFn: () => isTeacher ? base44.entities.ForumPost.list('-created_date', 1500)
      : filterCourseRecords(base44.entities.ForumPost, activeCourse, {}, '-created_date', 1500),
  });
  const { data: forumReplies = [], isLoading: repliesLoading, error: repliesError } = useQuery({
    queryKey: ['monitors-forum-replies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date', 2000),
  });
  const { data: mentorships = [], isLoading: mentorshipsLoading, error: mentorshipsError } = useQuery({
    queryKey: ['monitors-mentorships', isTeacher ? 'geral' : activeCourse],
    queryFn: () => loadSharedAreaRecords(base44.entities.Mentorship, { course: activeCourse, isAdmin: isTeacher, sort: '-date', limit: 500 }),
  });
  const { data: therapistPairings = [], isLoading: pairingsLoading, error: pairingsError } = useQuery({
    queryKey: ['monitors-pairings'],
    queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 500),
  });
  const { dailyChallenges, challengeResponses, isLoading: challengesLoading, error: challengesError } = useRankingChallenges(isTeacher ? null : activeCourse);




  const { data: monitorHistory = [], isLoading: historyLoading, error: historyError } = useQuery({
    queryKey: ['monitor-history', isTeacher ? 'geral' : activeCourse],
    queryFn: async () => {
      const courses = isTeacher ? COMMUNITY_COURSES.map(({ id }) => id) : [activeCourse];
      const groups = await Promise.all(courses.map((course) => filterCourseRecords(base44.entities.MonitorHistory, course, {}, '-period_start', 100)));
      return groups.flat();
    },
  });


  const { data: monitorChat = [] } = useQuery({
    queryKey: ['monitor-chat', isTeacher ? 'geral' : activeCourse],
    queryFn: async () => {
      const courses = isTeacher ? COMMUNITY_COURSES.map(({ id }) => id) : [activeCourse];
      const groups = await Promise.all(courses.map((course) => base44.entities.ChatMessage.filter({ session_id: `monitor-room-${course}` }, '-created_date', 200)));
      return groups.flat().sort((a, b) => String(b.created_date || '').localeCompare(String(a.created_date || '')));
    },
    refetchInterval: 5000,
  });

  const [chatMessage, setChatMessage] = useState('');
  const [chatDestination, setChatDestination] = useState('all');

  // Não definir monitores com um ranking incompleto nem tratar uma falha ao
  // carregar o histórico como se não existisse lote anterior.
  const selectionLoading = [podcastsLoading, codesLoading, profilesLoading, lessonsLoading, progressLoading, tasksLoading,
    submissionsLoading, examsLoading, examSubsLoading, postsLoading, repliesLoading, mentorshipsLoading, pairingsLoading,
    challengesLoading, historyLoading].some(Boolean);
  const selectionError = [podcastsError, codesError, profilesError, lessonsError, progressError, tasksError,
    submissionsError, examsError, examSubsError, postsError, repliesError, mentorshipsError, pairingsError,
    challengesError, historyError].some(Boolean);

  // O ADM vê o último lote de cada turma; os alunos mantêm sua turma original.
  const courseHistory = monitorHistory;
  const currentMonitors = currentMonitorBatch(courseHistory, isTeacher ? null : activeCourse);
  const currentIds = new Set(currentMonitors.map((item) => item.id));
  const historyGroups = groupMonitorHistory(courseHistory);
  const periodStart = currentMonitors[0]?.period_start || format(new Date(), 'yyyy-MM-dd');

  const ranking = useMemo(
    () =>
      buildParticipationRanking(
        accessCodes,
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
        { course: isTeacher ? null : activeCourse }
      ),
    [
      accessCodes,
      profiles,
      lessons,
      rankingPodcasts,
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
      isTeacher,
      activeCourse,
    ]
  );
  const topMonitors = ranking.slice(0, 3);
  const rankingAmbiguous = ranking.some((entry) => entry.manualParticipationsAmbiguous);

  const currentMonitorEmails = new Set(currentMonitors.map(m => m.student_email));
  const canUseMonitorChat = isTeacher || currentMonitorEmails.has(session?.email);

  const weeklyReport = useMemo(() => {
    return currentMonitors.map(m => {
      const entry = ranking.find(r => String(r.email || '').toLowerCase() === String(m.student_email || '').toLowerCase());
      return { ...m, interactions: entry?.total || 0 };
    });
  }, [currentMonitors, ranking]);

  const getCodeByEmail = (email) => accessCodes.find(c => c.student_email === email);

  const handleDefineMonitors = async (forceReset = false) => {
    if (defining || selectionLoading || selectionError || rankingAmbiguous) return;
    if (topMonitors.length === 0) {
      toast.error('Nenhum aluno encontrado no ranking.');
      return;
    }
    const enrollments = monitorEnrollments(topMonitors, accessCodes);
    const foundEmails = new Set(enrollments.map(({ entry }) => String(entry.email).trim().toLowerCase()));
    if (topMonitors.some(({ email }) => !foundEmails.has(String(email || '').trim().toLowerCase()))) {
      toast.error('Não foi encontrada matrícula ativa para todos os selecionados.');
      return;
    }
    const affectedCourses = new Set(enrollments.map(({ course }) => course));
    if (!forceReset) {
      const hasExisting = currentMonitors.some((item) => affectedCourses.has(item.course || 'tcc'));
      const message = hasExisting
        ? 'Já existem monitores em uma das turmas selecionadas. Registrar um novo lote sem apagar o histórico?'
        : 'Registrar os primeiros colocados como monitores nas turmas das suas matrículas ativas?';
      if (!window.confirm(message)) return;
    }
    setDefining(true);
    try {
      // Um novo lote substitui a seleção anterior apenas nas turmas presentes,
      // preservando todos os registros e certificados anteriores.
      const batch = newMonitorBatch();
      const newPeriodStart = format(new Date(), 'yyyy-MM-dd');
      const newPeriodEnd = format(addDays(new Date(), 6), 'yyyy-MM-dd');
      for (const { entry, code, course, rankPosition } of enrollments) {
        const profile = profiles.find(p => String(p.student_email || '').trim().toLowerCase() === String(entry.email || '').trim().toLowerCase());
        await adminApi.create('MonitorHistory', {
          student_email: entry.email,
          student_name: resolveStudentIdentity(code, profile).name,
          period_start: newPeriodStart,
          period_end: newPeriodEnd,
          rank_position: rankPosition,
          course,
          ...batch,
        });
      }
      toast.success('✅ Novo lote de monitores registrado!');
    } catch (e) {
      toast.error(`Não foi possível concluir o lote. Confira o histórico antes de tentar novamente: ${e?.message || 'tente novamente.'}`);
    } finally {
      await queryClient.invalidateQueries({ queryKey: ['monitor-history'] });
      setDefining(false);
    }
  };

  const handleReset = async () => {
    if (defining || selectionLoading || selectionError || rankingAmbiguous) return;
    if (currentMonitors.length === 0) {
      await handleDefineMonitors(false);
      return;
    }
    if (window.confirm('Definir novo lote para as turmas dos selecionados? Outras turmas, históricos e certificados serão preservados.')) await handleDefineMonitors(true);
  };

  const getStudentInfo = (email) => {
    const code = accessCodes.find(c => c.student_email === email);
    const profile = profiles.find(p => p.student_email === email);
    const identity = resolveStudentIdentity(code, profile);
    return {
      name: identity.name,
      photo: identity.photoUrl,
      color: identity.avatarColor,
    };
  };

  const getCertificateCanvas = async () => {
    if (!certRef.current || !certStudent) return null;
    return html2canvas(certRef.current, { scale: 2, backgroundColor: '#fff', useCORS: true });
  };

  const getCertificateFileBase = () => `certificado-monitor-${(getDisplayName(certStudent?.student_email) || certStudent?.student_name || 'aluno').replace(/\s/g, '-')}`;

  const handleDownloadPDF = async () => {
    const canvas = await getCertificateCanvas();
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
    const blob = pdf.output('blob');
    await saveBlobWithPicker(blob, `${getCertificateFileBase()}.pdf`, 'application/pdf');
    toast.success('Certificado salvo em PDF.');
  };

  const handleDownloadPNG = async () => {
    const canvas = await getCertificateCanvas();
    if (!canvas) return;
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) return;
    await saveBlobWithPicker(pngBlob, `${getCertificateFileBase()}.png`, 'image/png');
    toast.success('Certificado salvo em PNG.');
  };

  const handleShare = async () => {
    const canvas = await getCertificateCanvas();
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
    const blob = pdf.output('blob');
    const shared = await shareBlob(blob, `${getCertificateFileBase()}.pdf`, 'application/pdf', 'Certificado de Monitor');
    if (shared) toast.success('Compartilhamento aberto.');
    else toast.error('Compartilhamento não suportado neste dispositivo.');
  };

  const handleDeleteHistory = async (id) => {
    if (!isTeacher || !window.confirm('Excluir este registro? O certificado associado a ele deixará de funcionar.')) return;
    try {
      await adminApi.delete('MonitorHistory', id);
      await queryClient.invalidateQueries({ queryKey: ['monitor-history'] });
      toast.success('Entrada do histórico removida.');
    } catch (error) {
      toast.error(error?.message || 'Não foi possível excluir o registro.');
    }
  };

  const handleSendChat = async () => {
    if (!chatMessage.trim()) return;
    try {
      const destinations = isTeacher ? communityDestinations(chatDestination, activeCourse) : [activeCourse];
      await sendCommunityMessages(destinations, (course) => base44.entities.ChatMessage.create({
        session_id: `monitor-room-${course}`,
        author_name: session?.full_name || session?.name || session?.email || 'Monitor',
        author_email: session?.email || '',
        content: chatMessage.trim(),
      }));
      setChatMessage('');
    } catch (e) {
      toast.error(e?.message || 'Falha ao enviar mensagem no chat.');
    } finally {
      await queryClient.invalidateQueries({ queryKey: ['monitor-chat'] });
    }
  };

  const courseLabel = isTeacher ? 'geral' : (COMMUNITY_COURSES.find((course) => course.id === activeCourse)?.title || activeCourse);

  return (
    <div className="app-page app-page--narrow space-y-5 animate-fade-in-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-foreground flex items-center gap-2">
            <Crown size={22} className="text-yellow-500" /> Monitores do Período
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isTeacher ? 'Último lote de cada curso' : `Turma ${courseLabel}`} · {currentMonitors.length > 0
              ? (isTeacher ? `${currentMonitors.length} monitores atuais` : `Definidos manualmente em ${format(new Date(periodStart + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR })}`)
              : 'Nenhum monitor definido ainda'}
          </p>
        </div>
        {isTeacher && (
          <div className="flex gap-2 flex-wrap">
            {currentMonitors.length > 0 && (
              <Button variant="outline" onClick={handleReset} disabled={defining || selectionLoading || selectionError || rankingAmbiguous} className="gap-2">
                <RotateCcw size={14} className={defining ? 'animate-spin' : ''} />
                Definir novo lote
              </Button>
            )}
            <Button onClick={() => handleDefineMonitors(false)} disabled={defining || selectionLoading || selectionError || rankingAmbiguous} className="gap-2">
              <UserPlus size={15} className={defining ? 'animate-pulse' : ''} />
              {defining ? 'Definindo...' : 'Definir Monitores'}
            </Button>
          </div>
        )}
      </div>

      {isTeacher && selectionLoading && <p role="status" className="text-sm text-muted-foreground">Carregando ranking e histórico de monitores...</p>}
      {isTeacher && selectionError && <p role="alert" className="text-sm text-destructive">Não foi possível carregar todos os dados para definir os monitores. <button type="button" className="underline" onClick={() => queryClient.invalidateQueries()}>Tentar novamente</button></p>}
      {isTeacher && rankingAmbiguous && <p role="alert" className="text-sm text-destructive">Há ajustes manuais conflitantes ou sem atribuição segura ao ranking geral. Revise os perfis antes de definir monitores.</p>}

      {/* Critérios */}
      {isTeacher && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
          <p className="font-bold mb-1">Critérios de seleção dos Monitores:</p>
          <ol className="list-decimal list-inside space-y-0.5 text-blue-700">
            <li>Ranking definido pela somatória total de participações e atividades realizadas na turma</li>
            <li>Os 3 alunos mais participativos ocupam os postos de 1º, 2º e 3º Monitor</li>
          </ol>
        </div>
      )}

      {/* Monitores atuais */}
      {historyLoading ? <p role="status" className="text-sm text-muted-foreground">Carregando monitores...</p> : historyError ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar o histórico de monitores.</p> : currentMonitors.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-10 text-center">
          <Crown size={40} className="mx-auto mb-3 text-yellow-400 opacity-40" />
          <p className="font-semibold text-muted-foreground">Nenhum monitor definido no momento</p>
          {isTeacher && (
            <p className="text-xs text-muted-foreground mt-1">Clique em "Definir Monitores" para selecionar automaticamente os 3 primeiros do ranking.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...currentMonitors].sort((a, b) => a.rank_position - b.rank_position).map(m => {
            const info = getStudentInfo(m.student_email);
            const isMe = m.student_email === session?.email;
            return (
              <div key={m.id} className={`bg-card rounded-2xl border p-5 flex flex-col items-center gap-3 text-center shadow-sm transition-all ${isMe ? 'border-yellow-300 shadow-yellow-100' : 'border-border'}`}>
                {info.photo ? (
                  <img src={info.photo} alt={info.name} className="w-16 h-16 rounded-full object-cover border-4 border-yellow-200" />
                ) : (
                  <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white border-4 border-yellow-200" style={{ backgroundColor: info.color }}>
                    {info.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-bold text-sm text-foreground">{info.name}</p>
                  {isTeacher && <p className="text-xs text-muted-foreground mb-1">{COMMUNITY_COURSES.find((course) => course.id === (m.course || 'tcc'))?.title || m.course}</p>}
                  <MonitorBadge rank={m.rank_position} />
                  <p className="text-xs text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
                    <Activity size={11} className="text-primary" />
                    Destaque em participações na turma
                  </p>
                </div>
                {(isMe || isTeacher) && (
                  <Button size="sm" variant="outline" className="gap-1.5 text-xs w-full" onClick={() => setCertStudent(m)}>
                    <Download size={12} /> Certificado
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Histórico por curso */}
      {courseHistory.length > 0 && (
        <div className="bg-card rounded-2xl border border-border p-5">
          <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2">
            <Calendar size={15} className="text-primary" /> Histórico de Monitores — Turma {courseLabel}
          </h3>
          <div className="space-y-2">
            {historyGroups.map(({ key, course, date, records }) => {
              const isCurrent = records.some((record) => currentIds.has(record.id));
              return (
                <div key={key} className={`rounded-xl p-3 ${isCurrent ? 'bg-primary/5 border border-primary/20' : 'bg-secondary/40'}`}>
                  <p className="text-xs font-bold text-muted-foreground mb-2 flex items-center gap-2">
                    {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
                    Período: {format(new Date(date + 'T00:00:00'), 'dd/MM/yyyy')}
                    {isTeacher && ` · ${COMMUNITY_COURSES.find((item) => item.id === course)?.title || course}`}
                    {isCurrent && <span className="text-green-600 font-bold">· Atual</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[...records].sort((a, b) => a.rank_position - b.rank_position).map(m => (
                      <div key={m.id} className="flex items-center gap-1.5 bg-card px-2.5 py-1.5 rounded-lg border border-border text-xs">
                        <Crown size={10} className="text-yellow-500" />
                        <span className="font-semibold">{getDisplayName(m.student_email) || m.student_name}</span>
                        <span className="text-muted-foreground">#{m.rank_position}</span>
                        {isTeacher && (
                          <button aria-label="Excluir registro de monitoria" onClick={() => handleDeleteHistory(m.id)} className="text-red-500 hover:text-red-700">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card rounded-2xl border border-border p-5">
          <h3 className="font-bold text-sm flex items-center gap-2 mb-3"><BarChart3 size={14} className="text-primary" /> Relatório Semanal dos Monitores</h3>
          <div className="space-y-2">
            {weeklyReport.length === 0 && <p className="text-xs text-muted-foreground">Sem monitores ativos no momento.</p>}
            {weeklyReport.map(item => (
              <div key={item.id} className="rounded-xl border border-border p-3 bg-secondary/20">
                <p className="text-sm font-semibold">{getDisplayName(item.student_email) || item.student_name}</p>
                {isTeacher && <p className="text-xs text-muted-foreground">{COMMUNITY_COURSES.find((course) => course.id === (item.course || 'tcc'))?.title || item.course}</p>}
                <p className="text-xs text-muted-foreground">Total de atividades realizadas: {item.interactions}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {canUseMonitorChat && (
        <div className="bg-card rounded-2xl border border-border p-5">
          <h3 className="font-bold text-sm flex items-center gap-2 mb-3"><MessageCircle size={14} className="text-primary" /> Chat de Monitores (tempo real)</h3>
          <p className="text-xs text-muted-foreground mb-3">Canal privado para troca de boas práticas entre monitores.</p>
          {isTeacher && <label className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">Enviar para:
            <select aria-label="Destino da mensagem de monitoria" className="rounded-md border border-border bg-background px-2 py-1 text-foreground" value={chatDestination} onChange={(event) => setChatDestination(event.target.value)}>
              <option value="all">Todos os cursos</option>
              {COMMUNITY_COURSES.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
          </label>}
          <div className="max-h-56 overflow-y-auto space-y-2 border rounded-xl p-3 bg-secondary/10">
            {[...monitorChat].reverse().map(msg => (
              <div key={msg.id} className="text-xs">
                {isTeacher && <span className="text-muted-foreground">[{COMMUNITY_COURSES.find((course) => msg.session_id === `monitor-room-${course.id}`)?.title || 'Turma'}] </span>}
                <span className="font-semibold text-foreground">{getDisplayName(msg.author_email) || msg.author_name || msg.author_email}: </span>
                <span className="text-muted-foreground">{msg.content}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <Input value={chatMessage} onChange={(e) => setChatMessage(e.target.value)} placeholder="Compartilhe uma dica ou dúvida..." />
            <Button onClick={handleSendChat} className="gap-2"><Send size={14} /> Enviar</Button>
          </div>
        </div>
      )}

      {/* Dialog Certificado */}
      <Dialog open={!!certStudent} onOpenChange={() => setCertStudent(null)}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Certificado de Monitor</DialogTitle></DialogHeader>
          <div className="overflow-x-auto overflow-y-auto max-h-[70vh] rounded-2xl border border-border bg-secondary/20 p-3 scroll-smooth">
          <div ref={certRef} className="bg-white text-center mx-auto" style={{ fontFamily: 'Georgia, "Times New Roman", serif', width: 820, minHeight: 520, padding: '48px 56px', border: '2px solid #1e3a5f', boxShadow: 'inset 0 0 0 8px #f0f4f8, inset 0 0 0 10px #1e3a5f' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #1e3a5f', paddingBottom: 16, marginBottom: 24 }}>
              <img src={WR_CERTIFICATE_LOGO} alt="WR" style={{ width: 60, height: 60, objectFit: 'contain' }} crossOrigin="anonymous" />
              <p style={{ fontSize: 11, letterSpacing: 4, color: '#1e3a5f', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>{BRAND_LEGAL_NAME}</p>
              <div style={{ width: 60 }} />
            </div>
            <p style={{ fontSize: 11, letterSpacing: 5, color: '#7a6a3a', textTransform: 'uppercase', margin: '0 0 8px' }}>Certificado de Reconhecimento Acadêmico</p>
            <h1 style={{ fontSize: 28, fontWeight: 'bold', color: '#1e3a5f', margin: '0 0 28px', letterSpacing: 2, textTransform: 'uppercase' }}>Monitor de Excelência</h1>
            <p style={{ fontSize: 13, color: '#444', margin: '0 0 10px' }}>Certificamos que</p>
            <h2 style={{ fontSize: 30, fontWeight: 'bold', color: '#1e3a5f', margin: '0 0 20px', fontStyle: 'italic' }}>{getDisplayName(certStudent?.student_email) || certStudent?.student_name}</h2>
            <p style={{ fontSize: 13, color: '#444', lineHeight: 1.9, maxWidth: 480, margin: '0 auto 24px', textAlign: 'justify' }}>
              foi reconhecido(a) como <strong>Monitor de Classe por Mérito Acadêmico</strong>, integrando o grupo de destaque da turma entre as melhores notas da semana, demonstrando excelência e dedicação, durante o período de{' '}
              <strong>{certStudent?.period_start ? format(new Date(certStudent.period_start + 'T00:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : ''}</strong>{' '}
              a <strong>{certStudent?.period_end ? format(new Date(certStudent.period_end + 'T00:00:00'), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : ''}</strong>.
            </p>
            <div style={{ width: 80, height: 2, background: '#c9a84c', margin: '0 auto 24px' }} />
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Georgia, serif', fontSize: 22, fontStyle: 'italic', color: '#1e3a5f', marginBottom: 2, letterSpacing: 1 }}>W.Ribeiro</div>
                <div style={{ width: 160, borderTop: '1px solid #1e3a5f', paddingTop: 6 }}>
                  <p style={{ fontSize: 10, color: '#1e3a5f', margin: 0, fontWeight: 'bold', letterSpacing: 1 }}>DIREÇÃO GERAL</p>
                  <p style={{ fontSize: 9, color: '#888', margin: 0 }}>{BRAND_LEGAL_NAME}</p>
                  <p style={{ fontSize: 9, color: '#888', margin: 0 }}>CNPJ: {BRAND_CNPJ}</p>
                </div>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #ccd6e0', marginTop: 24, paddingTop: 12 }}>
              <p style={{ fontSize: 9, color: '#aaa', margin: 0, letterSpacing: 2, textTransform: 'uppercase' }}>
                Documento emitido digitalmente pela WR-EDU Instituto de Desenvolvimento Humano · CNPJ 62.213.790/0001-40 · {format(new Date(), 'yyyy')}
              </p>
            </div>
          </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
            <Button onClick={handleDownloadPDF} className="gap-2 w-full">
              <Download size={15} /> Salvar PDF
            </Button>
            <Button variant="secondary" onClick={handleDownloadPNG} className="gap-2 w-full">
              <Download size={15} /> Salvar PNG
            </Button>
            <Button variant="outline" onClick={handleShare} className="gap-2 w-full">
              Compartilhar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}