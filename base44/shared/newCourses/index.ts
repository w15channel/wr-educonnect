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
import { tasks as logoTasks } from './logoterapia.tasks.ts';
import { exams as logoExams } from './logoterapia.exams.ts';
import { tasks as hipnoTasks } from './hipnoterapia-mentalista.tasks.ts';
import { exams as hipnoExams } from './hipnoterapia-mentalista.exams.ts';
import { tasks as contTasks } from './contacao-terapeutica.tasks.ts';
import { exams as contExams } from './contacao-terapeutica.exams.ts';
import { tasks as dbtTasks } from './terapia-dialitica.tasks.ts';
import { exams as dbtExams } from './terapia-dialitica.exams.ts';
import { tasks as actTasks } from './terapia-aceitacao-compromisso.tasks.ts';
import { exams as actExams } from './terapia-aceitacao-compromisso.exams.ts';
import { tasks as abaTasks } from './analise-comportamento-aplicada.tasks.ts';
import { exams as abaExams } from './analise-comportamento-aplicada.exams.ts';
import { tasks as mindTasks } from './mindfulness-regulacao-emocional.tasks.ts';
import { exams as mindExams } from './mindfulness-regulacao-emocional.exams.ts';
import { tasks as neuroTasks } from './neurociencia-comportamental.tasks.ts';
import { exams as neuroExams } from './neurociencia-comportamental.exams.ts';
import { tasks as falarTasks } from './falar-em-publico.tasks.ts';
import { exams as falarExams } from './falar-em-publico.exams.ts';
import { tasks as finTasks } from './financas-familia.tasks.ts';
import { exams as finExams } from './financas-familia.exams.ts';
import { tasks as autoTasks } from './autoestima-autoimagem.tasks.ts';
import { exams as autoExams } from './autoestima-autoimagem.exams.ts';
import { tasks as gestTasks } from './gestao-emocional-estresse.tasks.ts';
import { exams as gestExams } from './gestao-emocional-estresse.exams.ts';
import { tasks as habTasks } from './habitos-produtividade.tasks.ts';
import { exams as habExams } from './habitos-produtividade.exams.ts';
import { tasks as comTasks } from './comunicacao-assertiva.tasks.ts';
import { exams as comExams } from './comunicacao-assertiva.exams.ts';
import { tasks as tecTasks } from './tecnicas-estudo-aprendizagem.tasks.ts';
import { exams as tecExams } from './tecnicas-estudo-aprendizagem.exams.ts';
import { tasks as sonoTasks } from './sono-qualidade-vida.tasks.ts';
import { exams as sonoExams } from './sono-qualidade-vida.exams.ts';
import { tasks as lidTasks } from './lideranca-equipes.tasks.ts';
import { exams as lidExams } from './lideranca-equipes.exams.ts';
import { tasks as criTasks } from './criatividade-solucao-problemas.tasks.ts';
import { exams as criExams } from './criatividade-solucao-problemas.exams.ts';

export const NEW_COURSES: NewCourseEntry[] = [
  {
    course: 'terapia-trg',
    courseLabel: 'Terapia TRG — Reprocessamento Generativo de Traumas',
    division: 'profissionalizantes',
    tasks: trgTasks,
    exams: trgExams,
  },
  {
    course: 'logoterapia',
    courseLabel: 'Logoterapia e Análise Existencial',
    division: 'profissionalizantes',
    tasks: logoTasks,
    exams: logoExams,
  },
  {
    course: 'hipnoterapia-mentalista',
    courseLabel: 'Hipnoterapia Mentalista',
    division: 'profissionalizantes',
    tasks: hipnoTasks,
    exams: hipnoExams,
  },
  {
    course: 'contacao-terapeutica',
    courseLabel: 'Contação de Histórias Terapêutica',
    division: 'profissionalizantes',
    tasks: contTasks,
    exams: contExams,
  },
  {
    course: 'terapia-dialitica',
    courseLabel: 'Terapia Dialética Comportamental (DBT)',
    division: 'profissionalizantes',
    tasks: dbtTasks,
    exams: dbtExams,
  },
  {
    course: 'terapia-aceitacao-compromisso',
    courseLabel: 'Terapia de Aceitação e Compromisso (ACT)',
    division: 'profissionalizantes',
    tasks: actTasks,
    exams: actExams,
  },
  {
    course: 'analise-comportamento-aplicada',
    courseLabel: 'Análise do Comportamento Aplicada (ABA)',
    division: 'profissionalizantes',
    tasks: abaTasks,
    exams: abaExams,
  },
  {
    course: 'mindfulness-regulacao-emocional',
    courseLabel: 'Mindfulness e Regulação Emocional',
    division: 'profissionalizantes',
    tasks: mindTasks,
    exams: mindExams,
  },
  {
    course: 'neurociencia-comportamental',
    courseLabel: 'Neurociência Comportamental',
    division: 'profissionalizantes',
    tasks: neuroTasks,
    exams: neuroExams,
  },
  {
    course: 'falar-em-publico',
    courseLabel: 'Falar em Público',
    division: 'educacionais',
    tasks: falarTasks,
    exams: falarExams,
  },
  {
    course: 'financas-familia',
    courseLabel: 'Finanças da Família',
    division: 'educacionais',
    tasks: finTasks,
    exams: finExams,
  },
  {
    course: 'autoestima-autoimagem',
    courseLabel: 'Autoestima e Autoimagem',
    division: 'educacionais',
    tasks: autoTasks,
    exams: autoExams,
  },
  {
    course: 'gestao-emocional-estresse',
    courseLabel: 'Gestão Emocional e Estresse',
    division: 'educacionais',
    tasks: gestTasks,
    exams: gestExams,
  },
  {
    course: 'habitos-produtividade',
    courseLabel: 'Hábitos e Produtividade',
    division: 'educacionais',
    tasks: habTasks,
    exams: habExams,
  },
  {
    course: 'comunicacao-assertiva',
    courseLabel: 'Comunicação Assertiva',
    division: 'educacionais',
    tasks: comTasks,
    exams: comExams,
  },
  {
    course: 'tecnicas-estudo-aprendizagem',
    courseLabel: 'Técnicas de Estudo e Aprendizagem',
    division: 'educacionais',
    tasks: tecTasks,
    exams: tecExams,
  },
  {
    course: 'sono-qualidade-vida',
    courseLabel: 'Sono e Qualidade de Vida',
    division: 'educacionais',
    tasks: sonoTasks,
    exams: sonoExams,
  },
  {
    course: 'lideranca-equipes',
    courseLabel: 'Liderança e Equipes',
    division: 'educacionais',
    tasks: lidTasks,
    exams: lidExams,
  },
  {
    course: 'criatividade-solucao-problemas',
    courseLabel: 'Criatividade e Solução de Problemas',
    division: 'educacionais',
    tasks: criTasks,
    exams: criExams,
  },
];
