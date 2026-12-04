import { useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import useModuleAccess from '@/hooks/useModuleAccess';
import useStudentRecords from '@/hooks/useStudentRecords';
import { base44 } from '@/api/base44Client';
import { buildModuleChecklist, parseModuleNumber } from '@/lib/examChecklistRules';
import { isExamPassed } from '@/lib/autoCorrectionResponses';
import { applyChecklistVerification } from '@/lib/verifiedChecklist';
import { allocateWindowActivities } from '@/lib/checklistAllocation';
import { filterCourseRecords } from '@/lib/courseScope';

const MODULE_COUNT = 10;
// O calendário define o módulo disponível; concluir atividades não antecipa datas.

/**
 * Checklist individual do aluno: calcula os requisitos de cada módulo (1–10)
 * e identifica o módulo em que ele está agora — o primeiro cuja prova ainda
 * não foi entregue. Nada é compartilhado entre alunos.
 * @param {{ course?: string, session?: { email?: string, code?: string, codeId?: string, role?: string } | null, includeOfensiva?: boolean }} options
 */
export default function useModuleChecklist({ course = 'tcc', session, includeOfensiva = true } = {}) {
  const email = session?.email || session?.code || '';
  const access = useModuleAccess(course, session);
  const queryClient = useQueryClient();

  const { data: progresses = [], isLoading: l2, error: progressError } = useStudentRecords('LessonProgress', session);
  const { data: tasks = [], isLoading: l3, error: tasksError } = useQuery({
    queryKey: ['checklist-tasks', course],
    queryFn: () => filterCourseRecords(base44.entities.Task, course, {}, '-created_date', 300),
  });
  const { data: submissions = [], isLoading: l4, error: submissionError } = useStudentRecords('TaskSubmission', session);
  // Debates antigos foram gravados sem o campo "space" — buscamos tudo do curso
  // e filtramos aqui para reconhecer também as participações já existentes.
  const { data: allPosts = [], isLoading: l5, error: postsError } = useQuery({
    queryKey: ['checklist-debates', course],
    queryFn: () => filterCourseRecords(base44.entities.ForumPost, course, {}, '-created_date', 1000),
  });
  const { data: allReplies = [], isLoading: l6, error: repliesError } = useQuery({
    queryKey: ['checklist-debate-replies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date', 2000),
  });
  const debatePosts = useMemo(() => allPosts.filter((p) => p.space !== 'forum'), [allPosts]);
  // A área da resposta pode estar ausente em registros antigos; o post pai define se ela pertence aos debates.
  const debateReplies = allReplies;
  const { data: pairings = [], isLoading: l7, error: pairingsError } = useQuery({
    queryKey: ['checklist-pairings', email],
    queryFn: () => base44.entities.TherapistPairing.list('-pairing_date', 1000),
    enabled: !!email,
  });
  // Busca por todas as identidades do aluno (email e código), em qualquer grafia.
  const { data: challengeResponses = [], isLoading: l8, error: responsesError } = useStudentRecords('DailyChallengeResponse', session, includeOfensiva);
  const { data: dailyChallenges = [], isLoading: l11, error: challengesError } = useQuery({
    queryKey: ['checklist-daily-challenges', course],
    queryFn: () => filterCourseRecords(base44.entities.DailyChallenge, course, {}, '-created_date', 2000),
    enabled: includeOfensiva,
  });
  const { data: exams = [], isLoading: l9, error: examsError } = useQuery({
    queryKey: ['checklist-exams', course],
    queryFn: () => filterCourseRecords(base44.entities.Exam, course, {}, '-created_date', 300),
  });
  const { data: examSubmissions = [], isLoading: l10, error: examSubmissionsError } = useStudentRecords('ExamSubmission', session);
  const { data: verification = null } = useQuery({
    queryKey: ['checklist-verification', session?.codeId, email, course],
    queryFn: async () => {
      const filter = session?.codeId ? { code_id: session.codeId, course } : { student_email: email, course };
      return (await base44.entities.ChecklistVerification.filter(filter, '-verified_at', 1))[0] || null;
    },
    enabled: !!email,
    staleTime: 30000,
    refetchInterval: 60000,
  });
  // Auditorias anteriores não diferenciavam a apostila de cada curso.
  const verified = verification?.rules_version === 2 ? verification : null;
  useEffect(() => {
    if (!verification?.verified_at) return;
    queryClient.invalidateQueries({ predicate: query => {
      const key = String(query.queryKey[0]);
      return key === 'student-learning-records' || key === 'module-unlocks' || (key.startsWith('checklist-') && key !== 'checklist-verification');
    } });
  }, [verification?.verified_at, queryClient]);
  const moduleUnlocks = access.unlocks;

  const isLoading = l2 || l3 || l4 || l5 || l6 || l7 || l8 || l9 || l10 || l11 || access.isLoading;
  const error = progressError || tasksError || submissionError || postsError || repliesError || pairingsError
    || responsesError || challengesError || examsError || examSubmissionsError || access.error;

  // Data em que cada módulo foi liberado para o aluno — usada para que
  // debates, terapeuta da semana, ofensiva contem apenas o que
  // foi feito dentro da janela de tempo daquele módulo.
  const unlockDateByModule = useMemo(() => {
    const map = new Map();
    moduleUnlocks.filter((u) => (u.course || 'tcc') === course).forEach((u) => {
      map.set(Number(u.module_number), u.unlocked_at);
    });
    return map;
  }, [moduleUnlocks, course]);

  const submittedExamIds = useMemo(() => new Set(examSubmissions.filter((s) => isExamPassed(s)).map((s) => s.exam_id)), [examSubmissions]);

  const identities = useMemo(() => new Set([session?.email, session?.code].filter(Boolean).map((v) => String(v).trim().toLowerCase())), [session?.email, session?.code]);

  const modules = useMemo(() => {
    const { result: allocation, otherPosts } = allocateWindowActivities({
      moduleCount: MODULE_COUNT, identities, unlockDateByModule, debatePosts, debateReplies, challengeResponses, dailyChallenges, course,
    });
    return Array.from({ length: MODULE_COUNT }, (_, index) => {
      const moduleNumber = index + 1;
      const own = allocation.get(moduleNumber);
      const checklist = buildModuleChecklist({
        moduleNumber,
        email,
        course,
        progresses: progresses.map((p) => ({ ...p, student_email: email })),
        tasks,
        submissions,
        debatePosts: [...otherPosts, ...own.posts.map((p) => ({ ...p, author_email: email }))],
        debateReplies: own.replies.map((r) => ({ ...r, author_email: email })),
        pairings,
        challengeResponses: own.days.map((date) => ({ student_email: email, date })),
        moduleWindow: null,
        includeOfensiva,
        previousExamCompleted: moduleNumber === 1 ? true : (() => {
          const previousModuleNumber = moduleNumber - 1;
          const previousModuleExams = exams.filter((exam) => parseModuleNumber(exam.module_ref) === previousModuleNumber);
          return previousModuleExams.length > 0 && previousModuleExams.every((exam) => submittedExamIds.has(exam.id));
        })(),
      });
      const confirmed = verified?.modules?.find(row => row.moduleNumber === moduleNumber);
      const reconciled = applyChecklistVerification(checklist, confirmed, {
        taskIds: tasks.filter(task => Number(task.module_number) === moduleNumber && task.type !== 'quiz' && !task.is_hidden).map(task => task.id),
        previousExamIds: exams.filter(exam => parseModuleNumber(exam.module_ref) === moduleNumber - 1).map(exam => exam.id),
      });
      const moduleExams = exams.filter((exam) => parseModuleNumber(exam.module_ref) === moduleNumber);
      const sameExams = JSON.stringify(moduleExams.map(exam => exam.id).sort()) === JSON.stringify(confirmed?.exam_ids || []);
      const examDone = moduleExams.length > 0 && (moduleExams.every((exam) => submittedExamIds.has(exam.id)) || (sameExams && confirmed?.examDone === true));
      return { moduleNumber, ...reconciled, examDone, exams: moduleExams };
    });
  }, [email, identities, course, progresses, tasks, submissions, debatePosts, debateReplies, pairings, challengeResponses, dailyChallenges, exams, submittedExamIds, unlockDateByModule, verified, includeOfensiva]);

  // Conteúdo liberado pelo calendário não equivale a acesso antecipado à
  // trilha. O checklist N só abre depois da entrega da prova N-1.
  const checklistAvailableModules = useMemo(() => access.availableModules.filter((moduleNumber) => {
    if (moduleNumber <= 5 || session?.role === 'admin') return true;
    const previousExams = exams.filter((exam) => parseModuleNumber(exam.module_ref) === moduleNumber - 1);
    return previousExams.length > 0 && previousExams.every((exam) => submittedExamIds.has(exam.id));
  }), [access.availableModules, exams, submittedExamIds, session?.role]);

  // O módulo atual é o primeiro checklist acessível que ainda tem itens pendentes.
  const currentModule = useMemo(() => {
    for (const mod of modules) {
      if (checklistAvailableModules.includes(mod.moduleNumber) && !mod.complete) {
        return mod.moduleNumber;
      }
    }
    return checklistAvailableModules.at(-1) || 1;
  }, [modules, checklistAvailableModules]);

  const isModuleUnlockedForExam = (moduleNumber) => {
    const found = modules.find((m) => m.moduleNumber === Number(moduleNumber));
    return access.moduleUnlocked[Number(moduleNumber) - 1] === true && !!found?.complete;
  };

  return { modules, currentModule, isModuleUnlockedForExam, isLoading, error, availableModules: access.availableModules, checklistAvailableModules };
}