// Registro dos 19 novos cursos (2026-12-20/22): tarefas (5 por módulo,
// enunciados ≥500 caracteres) e provas (5 múltipla escolha + 5 discursivas,
// max_grade 40) por módulo. Cada curso tem seu arquivo de dados próprio e
// entra neste registro no lote em que for publicado.
//
// Registros são idempotentes: syncCourseTasks deduplica por título e
// syncCourseExams por curso + módulo.

import type { ModuleTaskBlueprint } from '../courseTasks.ts';
import type { ModuleExamBank } from '../courseExams.ts';

export interface NewCourseEntry {
  course: string;
  courseLabel: string;
  division: 'profissionalizantes' | 'educacionais';
  tasks: ModuleTaskBlueprint[];
  exams: ModuleExamBank[];
}

import { tasks as trgTasks } from './terapia-trg.tasks.ts';
import { exams as trgExams } from './terapia-trg.exams.ts';

export const NEW_COURSES: NewCourseEntry[] = [
  {
    course: 'terapia-trg',
    courseLabel: 'Terapia TRG — Reprocessamento Generativo de Traumas',
    division: 'profissionalizantes',
    tasks: trgTasks,
    exams: trgExams,
  },
];
