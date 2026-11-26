import React from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { filterCourseRecords } from '@/lib/courseScope';
import ExamBuilder from '@/components/tasks/ExamBuilder';

export default function TaskExamBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: session } = /** @type {{ user: { course?: string | null, role?: string } | null }} */ (useOutletContext());
  const course = session?.course || 'tcc';
  const isAdmin = session?.role === 'admin';

  // id === 'new' means creating a new exam
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['task-detail', course, id],
    queryFn: () => filterCourseRecords(base44.entities.Task, course, { id }, '-created_date', 1),
    enabled: isAdmin && id !== 'new',
  });

  const editingExam = id === 'new' ? null : tasks.find(t => t.id === id);

  const handleBack = () => navigate('/tasks');

  if (!isAdmin) return <div className="p-6 text-center text-muted-foreground">Área disponível apenas para administradores.</div>;

  if (id !== 'new' && isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (id !== 'new' && !editingExam) return <div className="p-6 text-center text-muted-foreground">Prova não encontrada neste curso.</div>;
  return <ExamBuilder key={course} editingExam={editingExam} course={course} onBack={handleBack} />;
}