import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterCourseRecords } from '@/lib/courseScope';
import { loadSharedAreaRecords } from '@/lib/sharedAreaRecords';
import { GraduationCap, Download, Search, Settings2, CheckSquare, Square, Layers, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import useCourseFilteredEmails from '@/hooks/useCourseFilteredEmails';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { roundScore, capScore } from '@/lib/scoreUtils';
import { BRAND_CNPJ, BRAND_LEGAL_NAME, WR_CERTIFICATE_LOGO, WR_SIGNATURE_IMAGE } from '@/lib/brand';
import { saveBlobWithPicker, shareBlob } from '@/lib/fileExport';
import { academicRowScoreKey, buildStudentAcademicData } from '@/lib/buildStudentAcademicData';
import { academicScoreKey, deduplicateAcademicScores, partitionAcademicScores } from '@/lib/academicScoreScope';
import { formatDuration } from '@/lib/durationUtils';
import { buildProfileMap } from '@/lib/avatarUtils';
import { resolveStudentIdentity } from '@/lib/studentIdentity';
import useModuleAccess from '@/hooks/useModuleAccess';

const HISTORY_MODULES = Array.from({ length: 10 }, (_, index) => index + 1);
const HISTORY_CATEGORY = {
  'Aula Gravada': 'AULAS',
  Tarefa: 'TAREFAS',
  Prova: 'PROVAS',
};
const CORE_CATEGORIES = new Set(['AULAS', 'TAREFAS', 'PROVAS']);

// ─── AcademicRecord document ──────────────────────────────────────────────────
function AcademicRecord({ student, rows, totalScore, totalMaxScore, totalMinutes = 0, approvalRate, activitiesCount = 0, onClose, isAdmin = false }) {
  const certRef = useRef(null);
  const emissionDate = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const emissionTime = format(new Date(), "HH:mm:ss");
  const fileBase = `historico-academico-${student.name?.replace(/\s+/g, '-') || 'aluno'}`;

  const getDocumentCanvas = async () => {
    if (!certRef.current) return null;
    return html2canvas(certRef.current, { scale: 2, backgroundColor: '#fff', useCORS: true });
  };

  const handleDownloadPDF = async () => {
    const canvas = await getDocumentCanvas();
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height * pdfW) / canvas.width;
    let heightLeft = imgH;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfW, imgH);
    heightLeft -= pageH;

    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfW, imgH);
      heightLeft -= pageH;
    }

    const blob = pdf.output('blob');
    await saveBlobWithPicker(blob, `${fileBase}.pdf`, 'application/pdf');
    toast.success('Histórico salvo em PDF.');
  };

  const handleDownloadPNG = async () => {
    const canvas = await getDocumentCanvas();
    if (!canvas) return;
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) return;
    await saveBlobWithPicker(pngBlob, `${fileBase}.png`, 'image/png');
    toast.success('Histórico salvo em PNG.');
  };

  const handleShare = async () => {
    const canvas = await getDocumentCanvas();
    if (!canvas) return;
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height * pdfW) / canvas.width;
    let heightLeft = imgH;
    let position = 0;
    pdf.addImage(imgData, 'PNG', 0, position, pdfW, imgH);
    heightLeft -= pageH;
    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfW, imgH);
      heightLeft -= pageH;
    }
    const blob = pdf.output('blob');
    const shared = await shareBlob(blob, `${fileBase}.pdf`, 'application/pdf', 'Histórico Acadêmico');
    if (shared) toast.success('Compartilhamento aberto.');
    else toast.error('Compartilhamento não suportado neste dispositivo.');
  };

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex items-center gap-3 flex-wrap justify-between">
        {onClose && (
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">← Voltar</button>
        )}
        <div className="flex gap-2 flex-wrap ml-auto">
          <Button onClick={handleDownloadPDF} className="gap-2">
            <Download size={15} /> Salvar PDF
          </Button>
          <Button variant="secondary" onClick={handleDownloadPNG} className="gap-2">
            <Download size={15} /> Salvar PNG
          </Button>
          <Button variant="outline" onClick={handleShare} className="gap-2">
            Compartilhar
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto overflow-y-auto max-h-[70vh] rounded-2xl border border-slate-200 bg-slate-100 p-3">
        <div
          ref={certRef}
          className="mx-auto"
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            width: 794,
            minHeight: 1123,
            padding: '40px 48px',
            border: '2px solid #1e3a5f',
            boxShadow: 'inset 0 0 0 6px #f0f4f8, inset 0 0 0 8px #1e3a5f',
            backgroundColor: '#fff',
            color: '#1e3a5f',
            colorScheme: 'light',
          }}
        >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #1e3a5f', paddingBottom: 16, marginBottom: 24 }}>
          <img src={WR_CERTIFICATE_LOGO} alt="WR Logo" style={{ width: 70, height: 70, objectFit: 'contain' }} crossOrigin="anonymous" />
          <div style={{ textAlign: 'center', flex: 1 }}>
            <p style={{ fontSize: 10, letterSpacing: 4, color: '#1e3a5f', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>
              {BRAND_LEGAL_NAME}
            </p>
            <p style={{ fontSize: 9, color: '#888', margin: '4px 0 0', letterSpacing: 2, textTransform: 'uppercase' }}>
              Terapia · Educação · Desenvolvimento Pessoal
            </p>
          </div>
          <div style={{ width: 70 }} />
        </div>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <p style={{ fontSize: 10, letterSpacing: 5, color: '#7a6a3a', textTransform: 'uppercase', margin: '0 0 6px' }}>
            Documento Oficial
          </p>
          <h1 style={{ fontSize: 22, fontWeight: 'bold', color: '#1e3a5f', margin: 0, letterSpacing: 2, textTransform: 'uppercase' }}>
            Histórico Acadêmico
          </h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', background: '#f8fafc', border: '1px solid #dde4ec', borderRadius: 8, padding: '14px 18px', marginBottom: 24, fontSize: 11 }}>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Aluno(a)</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: '#1e3a5f' }}>{student.name}</p></div>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Aproveitamento</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: Number(approvalRate) >= 60 ? '#166534' : '#991b1b' }}>{approvalRate}%</p></div>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Atividades Realizadas</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: '#1e3a5f' }}>{activitiesCount}</p></div>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Carga Horária</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: '#1e3a5f' }}>{formatDuration(totalMinutes)}</p></div>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Data de Emissão</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: '#1e3a5f' }}>{emissionDate}</p></div>
          <div><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Horário de Emissão</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: '#1e3a5f' }}>{emissionTime}</p></div>
          <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#888', textTransform: 'uppercase', fontSize: 9, letterSpacing: 1 }}>Situação</span><p style={{ margin: '2px 0 0', fontWeight: 'bold', color: Number(approvalRate) >= 60 ? '#166534' : '#991b1b' }}>{Number(approvalRate) >= 60 ? 'Aprovado(a)' : 'Em andamento'}</p></div>
        </div>

        <p style={{ fontSize: 10, letterSpacing: 3, color: '#7a6a3a', textTransform: 'uppercase', margin: '0 0 10px', fontWeight: 'bold' }}>Grade Curricular</p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
          <thead>
            <tr style={{ background: '#1e3a5f' }}>
              <th style={{ color: '#fff', padding: '6px 8px', textAlign: 'left', fontWeight: 'bold', letterSpacing: 0.5 }}>Atividade</th>
              <th style={{ color: '#fff', padding: '6px 8px', textAlign: 'left', fontWeight: 'bold' }}>Categoria</th>
              <th style={{ color: '#fff', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>CH</th>
              <th style={{ color: '#fff', padding: '6px 8px', textAlign: 'center', fontWeight: 'bold' }}>Situação</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: '16px 8px', textAlign: 'center', color: '#aaa', fontSize: 10 }}>Nenhuma atividade selecionada para este histórico.</td></tr>
            ) : rows.map((r, i) => (
              <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '5px 8px', color: '#1e3a5f', maxWidth: 200 }}>{r.title}</td>
                <td style={{ padding: '5px 8px', color: '#555' }}>{r.category}</td>
                <td style={{ padding: '5px 8px', textAlign: 'center', color: '#555', fontFamily: 'monospace' }}>{formatDuration(r.minutes)}</td>
                <td style={{ padding: '5px 8px', textAlign: 'center' }}>
                  <span style={{ fontSize: 9, fontWeight: 'bold', padding: '2px 8px', borderRadius: 20, background: r.status === 'Avaliado' ? '#dcfce7' : '#fef9c3', color: r.status === 'Avaliado' ? '#166534' : '#854d0e' }}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 20, border: '1px solid #dde4ec', background: '#f8fafc', borderRadius: 8, padding: '14px 18px', textAlign: 'center' }}>
          <p style={{ fontSize: 10, letterSpacing: 4, color: '#7a6a3a', textTransform: 'uppercase', margin: 0, fontWeight: 'bold' }}>Resumo de Participações</p>
          <p style={{ margin: '6px 0 0', fontSize: 24, fontWeight: 'bold', color: '#1e3a5f' }}>{rows.length} atividades concluídas</p>
          <p style={{ margin: '4px 0 0', fontSize: 9, color: '#888', letterSpacing: 1, textTransform: 'uppercase' }}>
            Carga horária certificada: {formatDuration(totalMinutes)} · Aproveitamento: {approvalRate}%
          </p>
        </div>

        <div style={{ width: 80, height: 2, background: '#c9a84c', margin: '24px auto 20px' }} />
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <img src={WR_SIGNATURE_IMAGE} alt="Assinatura William Ribeiro" crossOrigin="anonymous" style={{ width: 220, height: 72, objectFit: 'contain', margin: '0 auto 2px', display: 'block' }} />
            <div style={{ width: 180, borderTop: '1px solid #1e3a5f', paddingTop: 6 }}>
              <p style={{ fontSize: 9, color: '#1e3a5f', margin: 0, fontWeight: 'bold', letterSpacing: 1, textTransform: 'uppercase' }}>Direção Geral</p>
              <p style={{ fontSize: 8, color: '#888', margin: '2px 0 0' }}>{BRAND_LEGAL_NAME}</p>
              <p style={{ fontSize: 8, color: '#888', margin: '2px 0 0' }}>CNPJ: {BRAND_CNPJ}</p>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #ccd6e0', marginTop: 20, paddingTop: 10, textAlign: 'center' }}>
          <p style={{ fontSize: 8, color: '#aaa', margin: 0, letterSpacing: 2, textTransform: 'uppercase' }}>
            Documento emitido digitalmente pela WR-EDU Instituto de Desenvolvimento Humano · CNPJ 62.213.790/0001-40 · {emissionDate} às {emissionTime}
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}

function ItemCheckbox({ checked, onChange, label, sublabel }) {
  return (
    <div
      onClick={onChange}
      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${checked ? 'border-primary/40 bg-primary/5' : 'border-border bg-card hover:border-primary/20'}`}
    >
      {checked ? <CheckSquare size={16} className="text-primary mt-0.5 shrink-0" /> : <Square size={16} className="text-muted-foreground mt-0.5 shrink-0" />}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">{label}</p>
        {sublabel && <p className="text-[10px] text-muted-foreground">{sublabel}</p>}
      </div>
    </div>
  );
}

function ModuleSelector({ selectedModules, onToggle, availableModules }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-start gap-2">
        <Layers size={15} className="text-primary mt-0.5 shrink-0" />
        <div>
          <p className="text-xs font-bold text-foreground">Filtrar por Módulo</p>
          <p className="text-[10px] text-muted-foreground">Selecione os módulos para exibir as atividades disponíveis.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {(availableModules && availableModules.length > 0 ? availableModules : HISTORY_MODULES).map(m => (
          <button
            key={m}
            onClick={() => onToggle(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedModules.has(m) ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:bg-secondary/70'}`}
          >
            Módulo {m}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function HistoricoAcademico() {
  const { user: session } = useOutletContext();
  const isTeacher = session?.role === 'admin';
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showSelector, setShowSelector] = useState(false);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [selectedModules, setSelectedModules] = useState(new Set());
  const [showDocument, setShowDocument] = useState(false);

  const { emails: courseEmails, course: routeCourse, codePrefix } = useCourseFilteredEmails();
  const activeCourse = routeCourse || session?.course || 'tcc';
  // O ADM escolhe qualquer matrícula na lista geral; o histórico exibido é
  // o dessa matrícula, não o curso que estava aberto no lobby.
  const studentCourse = isTeacher ? (selectedStudent?.code?.course || 'tcc') : activeCourse;

  const { data: codes = [] } = useQuery({ queryKey: ['access-codes'], queryFn: () => base44.entities.AccessCode.list('-created_date', 2000) });
  const { data: profiles = [] } = useQuery({ queryKey: ['historico-student-profiles'], queryFn: () => base44.entities.StudentProfile.list('-updated_date', 5000) });
  const profileMap = useMemo(() => buildProfileMap(profiles), [profiles]);
  const { data: lessons = [] } = useQuery({
    queryKey: ['lessons', studentCourse],
    queryFn: () => filterCourseRecords(base44.entities.RecordedLesson, studentCourse, {}, 'order', 200),
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks', studentCourse],
    queryFn: () => filterCourseRecords(base44.entities.Task, studentCourse, {}, '-created_date', 200),
  });
  const { data: exams = [] } = useQuery({
    queryKey: ['exams', studentCourse],
    queryFn: () => filterCourseRecords(base44.entities.Exam, studentCourse, {}, '-created_date', 500),
  });
  const { data: forumPosts = [] } = useQuery({ queryKey: ['forum-posts-all'], queryFn: () => base44.entities.ForumPost.list('-created_date', 1000) });
  const { data: forumReplies = [] } = useQuery({ queryKey: ['forum-replies-all'], queryFn: () => base44.entities.ForumReply.list('-created_date', 1000) });
  const { data: pairings = [] } = useQuery({ queryKey: ['therapist-pairings-all'], queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 500) });
  const { data: challenges = [] } = useQuery({ queryKey: ['daily-challenges', studentCourse], queryFn: () => filterCourseRecords(base44.entities.DailyChallenge, studentCourse, {}, '-date', 500) });
  const { data: moduleClosures = [] } = useQuery({ queryKey: ['module-closures'], queryFn: () => base44.entities.ModuleClosure.list('-closed_at', 100) });
  const { data: mentorships = [] } = useQuery({
    queryKey: ['mentorships', studentCourse],
    queryFn: () => loadSharedAreaRecords(base44.entities.Mentorship, { course: studentCourse, sort: '-date', limit: 500 }),
  });

  const studentEmail = selectedStudent?.email;
  const { data: examSubmissions = [] } = useQuery({
    queryKey: ['exam-submissions', studentEmail],
    queryFn: () => base44.entities.ExamSubmission.filter({ student_email: studentEmail }, '-submitted_at', 200),
    enabled: !!studentEmail,
  });
  const { data: scoreItems = [] } = useQuery({
    queryKey: ['score-items', studentEmail],
    queryFn: () => base44.entities.ScoreItem.filter({ student_email: studentEmail }, '-created_date', 500),
    enabled: !!studentEmail,
  });
  const { unlocks: moduleUnlocks } = useModuleAccess(studentCourse, { email: studentEmail });
  const { data: challengeResponses = [] } = useQuery({
    queryKey: ['challenge-responses', studentEmail],
    queryFn: () => base44.entities.DailyChallengeResponse.filter({ student_email: studentEmail }, '-date', 500),
    enabled: !!studentEmail,
  });
  const { data: lessonProgress = [] } = useQuery({
    queryKey: ['lesson-progress', studentEmail],
    queryFn: () => base44.entities.LessonProgress.filter({ student_email: studentEmail }, '-created_date', 500),
    enabled: !!studentEmail,
  });
  const { data: taskSubmissions = [] } = useQuery({
    queryKey: ['task-submissions', studentEmail],
    queryFn: () => base44.entities.TaskSubmission.filter({ student_email: studentEmail }, '-created_date', 500),
    enabled: !!studentEmail,
  });

  useEffect(() => {
    if (isTeacher || !session?.email) return;
    const email = String(session.email).trim().toLowerCase();
    const matches = codes.filter((code) => String(code.student_email || '').trim().toLowerCase() === email
      && (code.course || 'tcc') === activeCourse && code.is_active !== false);
    const myCode = matches.find((code) => code.id === session.codeId)
      || matches.find((code) => String(code.code || '').trim().toUpperCase() === String(session.code || '').trim().toUpperCase())
      || matches[0]
      || { student_email: session.email, student_name: session.name, course: activeCourse };
    const identity = resolveStudentIdentity(myCode, profileMap.get(email));
    setSelectedStudent((current) => {
      if (current?.email === session.email && current?.name === identity.name
        && current?.code?.id === myCode.id && (current?.code?.course || 'tcc') === activeCourse) return current;
      return { name: identity.name, email: session.email, code: myCode };
    });
  }, [isTeacher, session?.email, session?.name, session?.code, session?.codeId, activeCourse, codes, profileMap]);

  // Trocar de matrícula deve fechar um documento e uma seleção da anterior.
  useEffect(() => {
    setShowDocument(false);
    setShowSelector(false);
    setSelectedItems(new Set());
    setSelectedModules(new Set());
  }, [session?.email, activeCourse]);

  const { rows: allRows, availableRows, availableModuleList, unresolvedScores } = useMemo(() => {
    if (!selectedStudent) return { rows: [], availableRows: [], availableModuleList: [], unresolvedScores: [] };

    const vLessons = isTeacher ? lessons : lessons.filter((l) => !l.is_hidden);
    const vTasks = isTeacher ? tasks : tasks.filter((t) => !t.is_hidden);
    const vExams = isTeacher ? exams : exams.filter((e) => !e.is_hidden);

    const norm = (value) => String(value || '').trim().toLowerCase();
    const examsForCourse = vExams.filter(e => (e.course || 'tcc') === studentCourse);
    const examSubsForStudent = examSubmissions.filter(s => norm(s.student_email) === norm(selectedStudent.email) && s.status === 'graded');
    const coursePosts = forumPosts.filter((p) => p.course === studentCourse || (studentCourse === 'tcc' && !p.course));
    const studentScores = scoreItems.filter((item) => norm(item.student_email) === norm(selectedStudent.email));
    const { scoped: courseScores, unresolved } = partitionAcademicScores({
      course: studentCourse, scoreItems: studentScores, lessons: vLessons, tasks: vTasks,
      exams: examsForCourse, forumPosts: coursePosts, forumReplies, mentorships, pairings, challenges,
    });

    const { rows } = buildStudentAcademicData({
      studentEmail: selectedStudent.email,
      course: studentCourse,
      scoreItems: courseScores,
      lessons: vLessons,
      tasks: vTasks,
      exams: examsForCourse,
      examSubs: examSubsForStudent,
      pairings,
      challengeResponses,
      lessonProgress,
      taskSubmissions,
      forumPosts: coursePosts,
      forumReplies,
      mentorships,
      challenges,
      moduleClosures,
    });

    const studentUnlocks = moduleUnlocks.filter((unlock) => norm(unlock.student_email) === norm(selectedStudent.email));
    const mappedRows = rows.map(r => ({
      ...r,
      category: HISTORY_CATEGORY[r.category] || 'ATIVIDADES COMPLEMENTARES',
      score: r.score,
      // Preserva o módulo da atividade, sem sobrescrever pela data de liberação.
      module: r.module,
    }));
    const academicRows = mappedRows.filter((r) => r.status === 'Avaliado');

    const representedKeys = new Set(academicRows.map(academicRowScoreKey));
    const complementaryRows = deduplicateAcademicScores(courseScores)
      .filter((item) => item.verified && item.category !== 'live_attendance')
      .filter((item) => !representedKeys.has(academicScoreKey(item)))
      .map((item) => ({
        key: `complementary_${item.id || `${item.category}_${item.ref_id}`}`,
        category: 'ATIVIDADES COMPLEMENTARES',
        title: item.ref_title || 'Atividade complementar',
        score: roundScore(item.score),
        max: roundScore(item.max_score || item.score),
        hours: 0,
        status: 'Avaliado',
        notes: item.notes || '',
        // Usa o módulo carimbado no ScoreItem (stampScoreModule), se existir.
        module: Number(item.module_number) || null,
      }));

    const unlockedSet = new Set([1, ...studentUnlocks.map(u => Number(u.module_number))]);

    return {
      rows: [...academicRows, ...complementaryRows].filter(r => r.module == null || unlockedSet.has(Number(r.module))),
      availableRows: [...mappedRows, ...complementaryRows].filter(r => r.module == null || unlockedSet.has(Number(r.module))),
      availableModuleList: [...unlockedSet].sort((a, b) => a - b),
      unresolvedScores: deduplicateAcademicScores(unresolved.filter((item) => item.verified && item.category !== 'live_attendance')),
    };
  }, [selectedStudent, scoreItems, examSubmissions, forumPosts, lessons, tasks, exams, isTeacher, studentCourse, pairings, challengeResponses, lessonProgress, taskSubmissions, forumReplies, mentorships, challenges, moduleClosures, moduleUnlocks]);

  function openSelector(student) {
    setSelectedStudent(student);
    setSelectedItems(new Set());
    setSelectedModules(new Set());
    setShowSelector(true);
    setShowDocument(false);
  }

  function openStudentDirect(student) {
    setSelectedStudent(student);
    setSelectedItems(new Set());
    setSelectedModules(new Set());
    setShowSelector(true);
    setShowDocument(false);
  }

  const completedRows = allRows.filter((r) => r.status === 'Avaliado');
  const byModule = (r) => selectedModules.has(r.module);
  const moduleRows = completedRows.filter(byModule);
  const availableModuleRows = availableRows.filter(byModule);
  const selectedRows = moduleRows.filter(r => selectedItems.has(r.key));
  const selectedScoreRows = selectedRows.filter(r => r.status === 'Avaliado');

  const totalScore = capScore(selectedScoreRows.reduce((sum, r) => roundScore(sum + (typeof r.score === 'number' ? roundScore(r.score) : 0)), 0));
  const totalMaxScore = 100;
  const totalMinutes = selectedRows.filter(r => r.status === 'Avaliado').reduce((sum, r) => sum + (Number(r.minutes) || 0), 0);

  // Aproveitamento: apenas atividades núcleo (AULAS, TAREFAS, PROVAS) contam
  // para o percentual. Atividades complementares contabilizam carga horária
  // mas não entram no percentual de aproveitamento.
  const coreModuleRows = moduleRows.filter(r => CORE_CATEGORIES.has(r.category));
  const coreAvailableRows = availableModuleRows.filter(r => CORE_CATEGORIES.has(r.category));
  const activitiesCount = moduleRows.length;
  const approvalRate = coreAvailableRows.length > 0
    ? Math.min(Math.round((coreModuleRows.length / coreAvailableRows.length) * 100), 100)
    : 0;

  const toggleItem = (key) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const selectAll = () => setSelectedItems(new Set(moduleRows.map(r => r.key)));
  const clearAll = () => setSelectedItems(new Set());

  const toggleModule = (moduleNumber) => {
    if (selectedModules.has(moduleNumber)) {
      setSelectedItems((previous) => new Set(
        [...previous].filter((key) => !allRows.some((row) => row.module === moduleNumber && row.key === key))
      ));
    }
    setSelectedModules((previous) => {
      const next = new Set(previous);
      if (next.has(moduleNumber)) next.delete(moduleNumber); else next.add(moduleNumber);
      return next;
    });
  };

  const groupedRows = moduleRows.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  const pontuacaoPath = (() => {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const base = parts[0] === 'adm' ? '/adm' : '/student';
    return `${base}/pontuacao-geral`;
  })();

  if (!isTeacher) {
    if (!selectedStudent) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      );
    }

    if (showDocument) {
      return (
        <div className="app-page max-w-4xl mx-auto">
          <button onClick={() => setShowDocument(false)} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4">← Voltar</button>
          <AcademicRecord
            student={selectedStudent}
            rows={selectedRows}
            totalScore={totalScore}
            totalMaxScore={totalMaxScore}
            totalMinutes={totalMinutes}
            approvalRate={approvalRate}
            activitiesCount={activitiesCount}
          />
        </div>
      );
    }

    return (
      <div className="app-page max-w-4xl mx-auto space-y-5 animate-fade-in-up">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <GraduationCap size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl lg:text-2xl font-bold text-foreground">Participações & Histórico</h2>
              <p className="text-muted-foreground text-sm mt-0.5">{selectedStudent.name}</p>
            </div>
          </div>
          <Link
            to={pontuacaoPath}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 text-xs font-bold px-4 py-2.5 rounded-xl transition hover:bg-primary/20 shrink-0"
          >
            <Trophy size={14} /> Ver Ranking de Participações
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Itens selecionados', value: selectedRows.length },
            { label: 'Atividades realizadas', value: activitiesCount },
            { label: 'Aproveitamento', value: `${approvalRate}%` },
            { label: 'Carga Horária', value: formatDuration(totalMinutes) },
          ].map(item => (
            <div key={item.label} className="bg-card border border-border rounded-xl p-3 text-center">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-base font-black text-primary">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={selectAll} className="h-8 text-xs gap-1.5">
            <CheckSquare size={13} /> Selecionar Tudo
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll} className="h-8 text-xs gap-1.5">
            <Square size={13} /> Limpar
          </Button>
          <Button size="sm" className="h-8 text-xs gap-1.5 ml-auto" disabled={selectedRows.length === 0} onClick={() => setShowDocument(true)}>
            <Download size={13} /> Gerar Histórico ({selectedRows.length})
          </Button>
        </div>

        <ModuleSelector selectedModules={selectedModules} onToggle={toggleModule} availableModules={availableModuleList} />

        {Object.entries(groupedRows).map(([cat, items]) => (
          <div key={cat}>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">{cat}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {items.map(r => (
                <ItemCheckbox key={r.key} checked={selectedItems.has(r.key)} onChange={() => toggleItem(r.key)} label={r.title} sublabel={`Módulo ${r.module} · Concluído · ${formatDuration(r.minutes)}${r.notes ? ` · ${r.notes}` : ''}`} />
              ))}
            </div>
          </div>
        ))}
        {moduleRows.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">Selecione ao menos um módulo com atividades realizadas.</div>}
      </div>
    );
  }

  if (showDocument && selectedStudent) {
    return (
      <div className="app-page max-w-4xl mx-auto">
        <button onClick={() => setShowDocument(false)} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4">← Voltar para Seleção</button>
        <AcademicRecord student={selectedStudent} rows={selectedRows} totalScore={totalScore} totalMaxScore={totalMaxScore} totalMinutes={totalMinutes} approvalRate={approvalRate} activitiesCount={activitiesCount} isAdmin={isTeacher} onClose={() => { setShowDocument(false); setShowSelector(false); setSelectedStudent(null); }} />
      </div>
    );
  }

  if (showSelector && selectedStudent) {
    return (
      <div className="app-page max-w-4xl mx-auto space-y-5 animate-fade-in-up">
        <div className="flex items-center gap-3 flex-wrap">
          <button onClick={() => { setShowSelector(false); setSelectedStudent(null); }} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">← Voltar</button>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-foreground">Selecionar Conteúdo do Histórico</h2>
            <p className="text-sm text-muted-foreground">Aluno: <span className="font-semibold text-foreground">{selectedStudent.name}</span></p>
          </div>
        </div>
        {unresolvedScores.length > 0 && <details className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <summary className="cursor-pointer font-semibold">{unresolvedScores.length} pontuação(ões) sem origem identificada nesta matrícula</summary>
          <p className="mt-2 text-xs">Podem pertencer a outro curso ou a registros antigos. Foram preservadas, mas não são incluídas no histórico deste curso sem conferência.</p>
          <ul className="mt-2 list-inside list-disc text-xs">
            {unresolvedScores.map((item, index) => <li key={item.id || `${item.ref_id}-${index}`}>{item.ref_title || item.ref_id || 'Atividade sem referência'} · {roundScore(item.score)} ponto(s)</li>)}
          </ul>
        </details>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[{ label: 'Itens selecionados', value: selectedRows.length }, { label: 'Atividades realizadas', value: activitiesCount }, { label: 'Aproveitamento', value: `${approvalRate}%` }, { label: 'Carga Horária', value: formatDuration(totalMinutes) }].map(item => (
            <div key={item.label} className="bg-card border border-border rounded-xl p-3 text-center">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-base font-black text-primary">{item.value}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={selectAll} className="h-8 text-xs gap-1.5"><CheckSquare size={13} /> Selecionar Tudo</Button>
          <Button variant="outline" size="sm" onClick={clearAll} className="h-8 text-xs gap-1.5"><Square size={13} /> Limpar</Button>
          <Button size="sm" className="h-8 text-xs gap-1.5 ml-auto" disabled={selectedRows.length === 0} onClick={() => setShowDocument(true)}><Download size={13} /> Gerar Histórico ({selectedRows.length})</Button>
        </div>
        <ModuleSelector selectedModules={selectedModules} onToggle={toggleModule} availableModules={availableModuleList} />
        {Object.entries(groupedRows).map(([cat, items]) => (
          <div key={cat}>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">{cat}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {items.map(r => <ItemCheckbox key={r.key} checked={selectedItems.has(r.key)} onChange={() => toggleItem(r.key)} label={r.title} sublabel={`Módulo ${r.module} · Concluído · ${formatDuration(r.minutes)}${r.notes ? ` · ${r.notes}` : ''}`} />)}
            </div>
          </div>
        ))}
        {moduleRows.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">Selecione ao menos um módulo com atividades realizadas.</div>}
      </div>
    );
  }

  const filtered = codes.filter(c => {
    if (!isTeacher && activeCourse && !(c.course === activeCourse || (activeCourse === 'tcc' && !c.course))) return false;
    if (!isTeacher && codePrefix && !(c.code || '').startsWith(codePrefix)) return false;
    if (!isTeacher && courseEmails && !courseEmails.has(c.student_email || '')) return false;
    const identityName = resolveStudentIdentity(c, profileMap.get(String(c.student_email || '').toLowerCase().trim())).name;
    return !search ||
      identityName.toLowerCase().includes(search.toLowerCase()) ||
      (c.student_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.student_email || '').toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="app-page max-w-4xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <GraduationCap size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-foreground">Histórico Acadêmico</h2>
          <p className="text-muted-foreground text-sm mt-0.5">Selecione um aluno para configurar e emitir o histórico</p>
        </div>
      </div>

      <div className="relative w-full sm:w-80">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar aluno..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
      </div>

      <div className="space-y-2">
        {filtered.map(code => {
          const email = code.student_email || '';
          const identity = resolveStudentIdentity(code, profileMap.get(String(email).toLowerCase().trim()));
          const name = identity.name;
          return (
            <div key={code.id} onClick={() => openSelector({ name, email, code })} className="bg-card rounded-2xl border border-border p-4 flex items-center gap-3 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0" style={{ backgroundColor: identity.avatarColor }}>
                {name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-foreground truncate">{name}</p>
                <p className="text-xs text-muted-foreground">{email} · {({'tcc': 'TC', 'psicanalise': 'Psicanálise', 'sexologia': 'Sexologia', 'aconselhamento-familiar': 'Aconselhamento Familiar'})[code.course || 'tcc'] || code.course}</p>
              </div>
              <Settings2 size={15} className="text-muted-foreground" />
            </div>
          );
        })}
      </div>
    </div>
  );
}