import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterCourseRecords } from '@/lib/courseScope';
import { useOutletContext } from 'react-router-dom';
import ExamQuizRenderer from '@/components/exams/ExamQuizView';

export default function ExamQuizView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Use outlet context (same pattern as all other pages) so session works on published site
  const { user: session } = useOutletContext();

  const course = session?.course || 'tcc';
  const { data: exams = [], isLoading } = useQuery({
    queryKey: ['exam-detail', course, id],
    queryFn: () => filterCourseRecords(base44.entities.Exam, course, { id }, '-created_date', 1),
    enabled: !!id,
  });

  const exam = exams.find(e => e.id === id);
  const isAdmin = session?.role === 'admin';
  const isHiddenForStudent = !isAdmin && (exam?.is_hidden || exam?.is_published !== true);

  const handleBack = () => {
    queryClient.invalidateQueries({ queryKey: ['exam-submissions'] });
    queryClient.invalidateQueries({ queryKey: ['student-learning-records', 'ExamSubmission'] });
    queryClient.invalidateQueries({ queryKey: ['module-trophy-submissions'] });
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!exam || isHiddenForStudent) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p>Prova não encontrada.</p>
        <button onClick={() => navigate(-1)} className="text-primary text-sm hover:underline mt-2 block mx-auto">
          Voltar
        </button>
      </div>
    );
  }

  // Todas as provas (Módulo 1 ao 10) ficam liberadas o tempo todo para o aluno.
  return <ExamQuizRenderer exam={exam} user={session} onBack={handleBack} />;
}