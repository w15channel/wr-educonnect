import { Suspense, lazy } from 'react';
import { Toaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { CustomAuthProvider, useCustomAuth } from '@/lib/CustomAuthContext';
// REQUIRED platform imports — do NOT remove
import { AuthProvider } from '@/lib/AuthContext';
import { BRAND_LEGAL_NAME } from '@/lib/brand';

// ──────────────────────────────────────────────────────────────────────────
// Code splitting: cada página vira um chunk carregado sob demanda.
// O bundle inicial caiu de ~3,7MB para apenas o shell + página pública.
// A Luna e os módulos de conteúdo seguem intactos — só a forma de
// carregamento muda (lazy loading via React).
// ──────────────────────────────────────────────────────────────────────────
const LandingPage = lazy(() => import('./pages/LayoutPreview2'));
const CourseSyllabus = lazy(() => import('./pages/CourseSyllabus'));
const WRTec = lazy(() => import('./pages/WRTec'));
const CourseLobby = lazy(() => import('./pages/CourseLobby'));
const CoursePreview = lazy(() => import('@/pages/CoursePreview'));
const PoliticaDeTrabalho = lazy(() => import('./pages/PoliticaDeTrabalho'));
const TermosDeUso = lazy(() => import('./pages/TermosDeUso'));
const PoliticaDePrivacidade = lazy(() => import('./pages/PoliticaDePrivacidade'));
const AppLayout = lazy(() => import('./components/layout/AppLayout'));
const CourseWorkspaceGuard = lazy(() => import('@/components/courses/CourseWorkspaceGuard'));
const DiplomaLayout = lazy(() => import('./pages/DiplomaLayout'));
const DiplomaDashboard = lazy(() => import('./pages/DiplomaDashboard'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Lessons = lazy(() => import('./pages/Lessons'));
const LessonAnswers = lazy(() => import('./pages/LessonAnswers'));
const TaskAnswers = lazy(() => import('./pages/TaskAnswers'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Tests = lazy(() => import('./pages/Tests'));
const Support = lazy(() => import('./pages/Support'));
const SalaDebates = lazy(() => import('./pages/SalaDebates'));
const Students = lazy(() => import('./pages/Students'));
const Announcements = lazy(() => import('./pages/Announcements'));
const Profile = lazy(() => import('./pages/Profile'));
const StudyProfile = lazy(() => import('./pages/StudyProfile'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Tuitions = lazy(() => import('./pages/Tuitions'));
const TutorDigital = lazy(() => import('./pages/TutorDigital'));
const ScoreControl = lazy(() => import('./pages/ScoreControl'));
const Certificadora = lazy(() => import('./pages/Certificadora'));
const Monitores = lazy(() => import('./pages/Monitores'));
const TerapeutaDaSemana = lazy(() => import('./pages/TerapeutaDaSemana'));
const Ofensivas = lazy(() => import('./pages/Ofensivas'));
const Apostila = lazy(() => import('./pages/Apostila'));
const Exams = lazy(() => import('./pages/Exams'));
const Checklist = lazy(() => import('./pages/Checklist'));
const ExamQuizView = lazy(() => import('./pages/ExamQuizView'));
const Podcasts = lazy(() => import('./pages/Podcasts'));

const MeuBestSeller = lazy(() => import('./pages/MeuBestSeller'));
const ClassChat = lazy(() => import('./pages/ClassChat'));
const HistoricoAcademico = lazy(() => import('./pages/HistoricoAcademico'));
const StudentDetail = lazy(() => import('./pages/StudentDetail'));
const Keys = lazy(() => import('./pages/Keys'));
const TaskQuizView = lazy(() => import('./pages/TaskQuizView'));
const TaskExamBuilder = lazy(() => import('./pages/TaskExamBuilder'));
const DirectMessage = lazy(() => import('./pages/DirectMessage'));
const Classe = lazy(() => import('./pages/Classe'));
const Notifications = lazy(() => import('./pages/Notifications'));
const MonitorCertificate = lazy(() => import('./pages/MonitorCertificate'));
const MeuCertificado = lazy(() => import('./pages/MeuCertificado'));
const AdminCertificateGenerator = lazy(() => import('./pages/AdminCertificateGenerator'));
const AtendimentoSocial = lazy(() => import('./pages/AtendimentoSocial'));
const Practice = lazy(() => import('./pages/Practice'));
const CertificateVerifier = lazy(() => import('./pages/CertificateVerifier'));
const Assinatura = lazy(() => import('./pages/Assinatura'));

// Fallback de carregamento alinhado à identidade do portal (dark + dourado).
function PageLoader({ label = `Carregando ${BRAND_LEGAL_NAME}` }) {
  return (
    <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center gap-3 app-shell-bg">
      <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      <p className="text-sm text-foreground/40 font-medium">{label}…</p>
    </div>
  );
}

// Guard: admin-only pages redirect non-admins (teacher/student) to their dashboard
function AdminOnly({ children }) {
  const { session } = useCustomAuth();
  if (session?.role !== 'admin') {
    const base = session?.role === 'admin' ? '/adm' : '/student';
    return <Navigate to={`${base}/dashboard`} replace />;
  }
  return children;
}

// All app routes — no courseSlug in URL, course comes from session
function AppRoutesTree() {
  return (
    <Routes>
      <Route element={<CourseWorkspaceGuard><AppLayout /></CourseWorkspaceGuard>}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="lessons" element={<Lessons />} />
        <Route path="lessons/answer" element={<AdminOnly><LessonAnswers /></AdminOnly>} />
        <Route path="live" element={<Navigate to="../apostila" replace />} />
        <Route path="tasks" element={<Tasks mode="tasks" />} />
        <Route path="tasks/answer" element={<AdminOnly><TaskAnswers /></AdminOnly>} />
        <Route path="tests" element={<Tests />} />
        <Route path="exams" element={<Exams />} />
        <Route path="checklist" element={<Checklist />} />
        <Route path="exams/quiz/:id" element={<ExamQuizView />} />
        <Route path="tasks/quiz/:id" element={<TaskQuizView />} />
        <Route path="tasks/builder/:id" element={<TaskExamBuilder />} />
        <Route path="forum" element={<Support />} />
        <Route path="suporte" element={<Support />} />
        <Route path="debates" element={<SalaDebates />} />
        <Route path="chat" element={<ClassChat />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetail />} />
        <Route path="keys" element={<Keys />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="profile" element={<Profile />} />
        <Route path="study-profile" element={<StudyProfile />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="tuitions" element={<Tuitions />} />
        <Route path="tutor" element={<TutorDigital />} />
        <Route path="scorecontrol" element={<ScoreControl />} />
        <Route path="scorecontrol/detail" element={<ScoreControl />} />
        <Route path="pontuacao-geral" element={<ScoreControl />} />
        <Route path="pontuacao-geral/detail" element={<ScoreControl />} />
        <Route path="scores" element={<Navigate to="../scorecontrol" replace />} />
        <Route path="certificadora" element={<Certificadora />} />
        <Route path="meu-certificado" element={<MeuCertificado />} />
        <Route path="gerar-certificado" element={<AdminOnly><AdminCertificateGenerator /></AdminOnly>} />
        <Route path="monitores" element={<Monitores />} />
        <Route path="monitor-certificate/:id" element={<MonitorCertificate />} />
        <Route path="terapeuta" element={<TerapeutaDaSemana />} />
        <Route path="bestseller" element={<MeuBestSeller />} />
        <Route path="historico" element={<HistoricoAcademico />} />
        <Route path="dm/:email" element={<DirectMessage />} />
        <Route path="classe" element={<Classe />} />
        <Route path="ofensivas" element={<Ofensivas />} />
        <Route path="apostila" element={<Apostila />} />
        <Route path="podcasts" element={<Podcasts />} />
        <Route path="ring" element={<Notifications />} />
        <Route path="practice" element={<Practice />} />
      </Route>
    </Routes>
  );
}

const AuthenticatedApp = () => {
  const { session, loading, login } = useCustomAuth();
  const location = useLocation();
  const pathname = location.pathname;

  const handleLogin = (redirect) => {
    login();
    if (redirect && window.location.pathname !== '/' + redirect) {
      window.location.href = '/' + redirect;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 app-shell-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <p className="text-sm text-foreground/40 font-medium">Carregando {BRAND_LEGAL_NAME}...</p>
        </div>
      </div>
    );
  }

  // Public pages — no auth required
  if (!session) {
    let page;
    if (pathname === '/politica') page = <PoliticaDeTrabalho />;
    else if (pathname === '/ementa-cursos') page = <CourseSyllabus />;
    else if (pathname === '/termos') page = <TermosDeUso />;
    else if (pathname === '/privacidade') page = <PoliticaDePrivacidade />;
    else if (pathname === '/wr-tec') page = <WRTec />;
    else if (pathname === '/atendimento-social') page = <AtendimentoSocial />;
    else if (pathname === '/validar-certificado') page = <CertificateVerifier />;
    else if (pathname === '/assinatura') page = <Assinatura />;
    else page = <LandingPage onLogin={handleLogin} />;
    return (
      <Suspense fallback={<PageLoader />}>
        {page}
      </Suspense>
    );
  }

  if (pathname === '/lobby') {
    return (
      <Suspense fallback={<PageLoader />}>
        <CourseLobby />
      </Suspense>
    );
  }

  const isAdmin = session.role === 'admin';
  const base = isAdmin ? '/adm' : '/student';

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Diploma isolated shell */}
        <Route path="/degree/student/*" element={<CourseWorkspaceGuard><DiplomaLayout /></CourseWorkspaceGuard>}>
          <Route index element={<DiplomaDashboard />} />
          <Route path="dashboard" element={<DiplomaDashboard />} />
          <Route path="lessons" element={<Lessons />} />
          <Route path="tasks" element={<Tasks mode="tasks" />} />
          <Route path="tasks/quiz/:id" element={<TaskQuizView />} />
          <Route path="exams" element={<Exams />} />
          <Route path="exams/quiz/:id" element={<ExamQuizView />} />
          <Route path="checklist" element={<Checklist />} />
          <Route path="debates" element={<SalaDebates />} />
          <Route path="chat" element={<ClassChat />} />
          <Route path="dm/:email" element={<DirectMessage />} />
          <Route path="practice" element={<Practice />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="tuitions" element={<Tuitions />} />
          <Route path="historico" element={<HistoricoAcademico />} />
          <Route path="certificadora" element={<Certificadora />} />
          <Route path="apostila" element={<Apostila />} />
          <Route path="podcasts" element={<Podcasts />} />
          <Route path="profile" element={<Profile />} />
          <Route path="study-profile" element={<StudyProfile />} />
          <Route path="classe" element={<Classe />} />
        </Route>

        <Route path="/courses/:courseId" element={<CoursePreview />} />

        {/* Main student routes */}
        <Route path="/student/*" element={<AppRoutesTree />} />

        {/* Main admin routes */}
        <Route path="/adm/*" element={<AppRoutesTree />} />

        {/* Root & legacy redirects → flat paths */}
        <Route path="/" element={<Navigate to={isAdmin ? '/adm/dashboard' : '/lobby'} replace />} />
        <Route path="/dashboard" element={<Navigate to={`${base}/dashboard`} replace />} />
        <Route path="/lessons" element={<Navigate to={`${base}/lessons`} replace />} />
        <Route path="/live" element={<Navigate to={`${base}/apostila`} replace />} />
        <Route path="/tasks" element={<Navigate to={`${base}/tasks`} replace />} />
        <Route path="/tests" element={<Navigate to={`${base}/exams`} replace />} />
        <Route path="/exams" element={<Navigate to={`${base}/exams`} replace />} />
        <Route path="/forum" element={<Navigate to={`${base}/forum`} replace />} />
        <Route path="/debates" element={<Navigate to={`${base}/debates`} replace />} />
        <Route path="/chat" element={<Navigate to={`${base}/chat`} replace />} />
        <Route path="/students" element={<Navigate to={`${base}/students`} replace />} />
        <Route path="/keys" element={<Navigate to={`${base}/keys`} replace />} />
        <Route path="/announcements" element={<Navigate to={`${base}/announcements`} replace />} />
        <Route path="/profile" element={<Navigate to={`${base}/profile`} replace />} />
        <Route path="/study-profile" element={<Navigate to={`${base}/study-profile`} replace />} />
        <Route path="/calendar" element={<Navigate to={`${base}/calendar`} replace />} />
        <Route path="/tuitions" element={<Navigate to={`${base}/tuitions`} replace />} />
        <Route path="/tutor" element={<Navigate to={`${base}/tutor`} replace />} />
        <Route path="/scores" element={<Navigate to={`${base}/scorecontrol`} replace />} />
        <Route path="/scorecontrol" element={<Navigate to={`${base}/scorecontrol`} replace />} />
        <Route path="/pontuacao-geral" element={<Navigate to={`${base}/pontuacao-geral`} replace />} />
        <Route path="/certificadora" element={<Navigate to={`${base}/certificadora`} replace />} />
        <Route path="/gerar-certificado" element={<Navigate to={`${base}/gerar-certificado`} replace />} />
        <Route path="/monitores" element={<Navigate to={`${base}/monitores`} replace />} />
        <Route path="/terapeuta" element={<Navigate to={`${base}/terapeuta`} replace />} />
        <Route path="/bestseller" element={<Navigate to={`${base}/bestseller`} replace />} />
        <Route path="/historico" element={<Navigate to={`${base}/historico`} replace />} />
        <Route path="/classe" element={<Navigate to={`${base}/classe`} replace />} />
        <Route path="/ofensivas" element={<Navigate to={`${base}/ofensivas`} replace />} />
        <Route path="/apostila" element={<Navigate to={`${base}/apostila`} replace />} />
        <Route path="/podcasts" element={<Navigate to={`${base}/podcasts`} replace />} />
        <Route path="/practice" element={<Navigate to={`${base}/practice`} replace />} />

        {/* Old scoped paths with courseSlug → strip slug */}
        <Route path="/student/tcc/*" element={<Navigate to="/student/*" replace />} />
        <Route path="/adm/tcc/*" element={<Navigate to="/adm/*" replace />} />
        <Route path="/student/psi/*" element={<Navigate to="/student/*" replace />} />
        <Route path="/adm/psi/*" element={<Navigate to="/adm/*" replace />} />
        <Route path="/student/sex/*" element={<Navigate to="/student/*" replace />} />
        <Route path="/adm/sex/*" element={<Navigate to="/adm/*" replace />} />

        {/* Public pages */}
        <Route path="/politica" element={<PoliticaDeTrabalho />} />
        <Route path="/ementa-cursos" element={<CourseSyllabus />} />
        <Route path="/wr-tec" element={<WRTec />} />
        <Route path="/atendimento-social" element={<AtendimentoSocial />} />
        <Route path="/validar-certificado" element={<CertificateVerifier />} />
        <Route path="/assinatura" element={<Assinatura />} />
        <Route path="/termos" element={<TermosDeUso />} />
        <Route path="/privacidade" element={<PoliticaDePrivacidade />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
  );
};

function App() {
  return (
    <AuthProvider>
      <CustomAuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </CustomAuthProvider>
    </AuthProvider>
  )
}

export default App