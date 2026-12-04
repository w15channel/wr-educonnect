import React from 'react';
import { Navigate } from 'react-router-dom';
import { useCustomAuth } from '@/lib/CustomAuthContext';
import { PORTAL_COURSES, canPrepareCourses } from '@/components/courses/portalCourses';

export default function CourseWorkspaceGuard({ children }) {
  const { session } = useCustomAuth();
  // Sessões antigas sem vínculo explícito precisam confirmar o código no lobby.
  // Isto evita mistura acidental na interface; não é uma regra de autorização.
  if (session?.role !== 'admin' && !canPrepareCourses(session)
    && (!session?.code || !session.enrollmentCourse || session.course !== session.enrollmentCourse)) {
    return <Navigate to="/lobby" replace />;
  }
  const course = PORTAL_COURSES.find(item => item.id === (session?.course || 'tcc'));
  if (!course || (!course.available && !canPrepareCourses(session))) return <Navigate to="/lobby" replace />;
  return children;
}