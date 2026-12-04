import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { buildModuleCompletions } from '@/lib/moduleAchievements';
import { filterByParentIds, filterCourseRecords } from '@/lib/courseScope';

const normalize = (value = '') => String(value || '').trim().toLowerCase();

export default function useModuleTrophies(course = 'tcc') {
  const { data: exams = [], isLoading: loadingExams } = useQuery({
    queryKey: ['module-trophy-exams', course],
    queryFn: () => course ? filterCourseRecords(base44.entities.Exam, course, {}, '-created_date', 300) : base44.entities.Exam.list('-created_date', 1000),
  });
  const { data: submissions = [], isLoading: loadingSubmissions } = useQuery({
    queryKey: ['module-trophy-submissions', course, exams.map((exam) => exam.id)],
    queryFn: () => course ? filterByParentIds(base44.entities.ExamSubmission, 'exam_id', exams.map((exam) => exam.id), {}, '-submitted_at', 3000) : base44.entities.ExamSubmission.list('-submitted_at', 3000),
    enabled: !course || exams.length > 0,
  });
  const completions = useMemo(() => buildModuleCompletions(exams, submissions), [exams, submissions]);
  const byEmail = useMemo(() => {
    const map = new Map();
    completions.forEach((item) => {
      const email = normalize(item.student_email);
      if (!map.has(email)) map.set(email, []);
      if (!map.get(email).some((entry) => entry.moduleNumber === item.moduleNumber && entry.course === item.course)) map.get(email).push(item);
    });
    map.forEach((items) => items.sort((a, b) => a.moduleNumber - b.moduleNumber));
    return map;
  }, [completions]);
  return { completions, byEmail, isLoading: loadingExams || loadingSubmissions };
}