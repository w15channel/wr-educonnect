import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { courseExamBlueprints, type CourseExamBlueprint } from '../../shared/courseExams.ts';

function normalizeEmail(value: unknown): string {
  return String(value || '').trim().toLowerCase();
}

function parseModuleNumber(value: unknown): number | null {
  const digits = String(value ?? '').match(/\d+/);
  const parsed = digits ? Number(digits[0]) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

async function isAuthorizedTaskEditor(base44: any, adminEmail: string, user: any): Promise<boolean> {
  if (user?.role === 'admin') return true;
  if (!adminEmail) return false;

  const credentials = await base44.asServiceRole.entities.AdminCredential
    .list('-updated_date', 100)
    .catch(() => []);
  if (credentials.some((item: any) => normalizeEmail(item.email) === adminEmail)) return true;

  const accessCodes = await base44.asServiceRole.entities.AccessCode
    .filter({ student_email: adminEmail }, '-created_date', 10)
    .catch(() => []);
  return accessCodes.some((item: any) =>
    item.is_active !== false && ['admin', 'management', 'teacher'].includes(item.profile_category)
  );
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const adminEmail = normalizeEmail(body?.admin_email);
    const user = await base44.auth.me().catch(() => null);

    if (!await isAuthorizedTaskEditor(base44, adminEmail, user)) {
      return Response.json({ error: 'Acesso restrito à equipe autorizada.' }, { status: 403 });
    }

    const blueprints = courseExamBlueprints();
    const existingExams: any[] = await base44.asServiceRole.entities.Exam.list('-created_date', 1000).catch(() => []);

    const byCourse = new Map<string, any[]>();
    for (const exam of existingExams) {
      const key = String(exam?.course || '').trim().toLowerCase();
      if (!byCourse.has(key)) byCourse.set(key, []);
      byCourse.get(key)!.push(exam);
    }

    const report: any[] = [];
    let createdTotal = 0;

    for (const blueprint of blueprints) {
      const course = blueprint.course;
      const courseExams = byCourse.get(course) || [];
      const line = report.find((item) => item.course === course) || (() => {
        const item = {
          course,
          courseLabel: blueprint.courseLabel,
          existingBefore: courseExams.length,
          created: 0,
          filledModules: [] as number[],
          skippedModules: [] as number[],
        };
        report.push(item);
        return item;
      })();

      const alreadyThere = courseExams.some((exam) =>
        parseModuleNumber(exam?.module_ref) === blueprint.module_number
      );

      if (alreadyThere) {
        line.skippedModules.push(blueprint.module_number);
        continue;
      }

      await base44.asServiceRole.entities.Exam.create({
        title: blueprint.title,
        description: blueprint.description,
        course: blueprint.course,
        max_grade: blueprint.max_grade,
        quiz_questions: blueprint.quiz_questions,
        module_ref: blueprint.module_ref,
        generated_by_ai: false,
        is_published: true,
        is_hidden: false,
      });
      line.created += 1;
      line.filledModules.push(blueprint.module_number);
      createdTotal += 1;
    }

    for (const line of report) {
      const covered = line.skippedModules.length + line.filledModules.length;
      line.status = line.created === 0
        ? 'já possuía provas em todos os módulos'
        : line.skippedModules.length === 0
          ? `curso sem provas: ${line.created} prova(s) criada(s)`
          : `${line.created} prova(s) criada(s) em ${covered} módulo(s)`;
    }

    return Response.json({
      success: true,
      created: createdTotal,
      courses: report,
      message: createdTotal
        ? `${createdTotal} prova(s) criada(s) nos cursos que estavam sem avaliação vinculada aos módulos.`
        : 'Todos os cursos já possuem provas vinculadas aos módulos da apostila.',
    });
  } catch (error: any) {
    console.error('syncCourseExams failed:', error?.message || error);
    return Response.json({ error: error?.message || 'Falha ao sincronizar provas dos cursos.' }, { status: 500 });
  }
}
