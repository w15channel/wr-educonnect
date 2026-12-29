import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { courseTaskBlueprints, type CourseTaskBlueprint } from '../../shared/courseTasks.ts';

function normalizeEmail(value: unknown): string {
  return String(value || '').trim().toLowerCase();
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

    const blueprints = courseTaskBlueprints();
    const existingTaskTitles = new Set<string>();
    // Busca por curso (não uma lista global): quando o banco tem muitas
    // tarefas (upload + quiz), o limite da lista global omitiria títulos
    // antigos e a sincronização duplicaria trabalhos já existentes.
    const existingTasks: any[] = [];
    for (const course of [...new Set(blueprints.map((blueprint) => blueprint.course))]) {
      const page = await base44.asServiceRole.entities.Task.filter({ course }, '-created_date', 1000).catch(() => []);
      existingTasks.push(...page);
    }

    const byCourse = new Map<string, any[]>();
    for (const task of existingTasks) {
      if (task?.type !== 'quiz' && task?.title) existingTaskTitles.add(String(task.title).trim().toLowerCase());
      const key = String(task?.course || '').trim().toLowerCase();
      if (!byCourse.has(key)) byCourse.set(key, []);
      byCourse.get(key)!.push(task);
    }

    const report: any[] = [];
    let createdTotal = 0;
    // As tarefas são reunidas e gravadas em lote: criar uma a uma estoura o
    // limite de gravações do app quando faltam muitas tarefas de uma vez.
    const pending: { blueprint: CourseTaskBlueprint; line: any }[] = [];

    for (const blueprint of blueprints) {
      const course = blueprint.course;
      const courseTasks = byCourse.get(course) || [];
      const line = report.find((item) => item.course === course) || (() => {
        const item = {
          course,
          courseLabel: blueprint.courseLabel,
          existingBefore: courseTasks.filter((task) => task.type !== 'quiz').length,
          created: 0,
          filledModules: [] as number[],
          skippedModules: [] as number[],
        };
        report.push(item);
        return item;
      })();

      const titleKey = blueprint.title.trim().toLowerCase();
      if (existingTaskTitles.has(titleKey)) {
        if (!line.skippedModules.includes(blueprint.module_number)) line.skippedModules.push(blueprint.module_number);
        continue;
      }

      existingTaskTitles.add(titleKey);
      pending.push({ blueprint, line });
    }

    const CHUNK = 100;
    for (let index = 0; index < pending.length; index += CHUNK) {
      const chunk = pending.slice(index, index + CHUNK);
      await base44.asServiceRole.entities.Task.bulkCreate(chunk.map(({ blueprint }) => ({
        title: blueprint.title,
        description: blueprint.description,
        type: blueprint.type,
        course: blueprint.course,
        module_number: blueprint.module_number,
        max_grade: blueprint.max_grade,
      })));
      for (const { blueprint, line } of chunk) {
        line.created += 1;
        if (!line.filledModules.includes(blueprint.module_number)) line.filledModules.push(blueprint.module_number);
        createdTotal += 1;
      }
    }

    for (const line of report) {
      const covered = line.skippedModules.length + line.filledModules.length;
      line.status = line.created === 0
        ? 'já possuía tarefas em todos os módulos'
        : line.skippedModules.length === 0
          ? `curso sem tarefas: ${line.created} tarefa(s) criada(s)`
          : `${line.created} tarefa(s) criada(s) em ${covered} módulo(s)`;
    }

    return Response.json({
      success: true,
      created: createdTotal,
      courses: report,
      message: createdTotal
        ? `${createdTotal} tarefa(s) criada(s) nos cursos que estavam sem trabalhos vinculados aos módulos.`
        : 'Todos os cursos já possuem tarefas vinculadas aos módulos da apostila.',
    });
  } catch (error: any) {
    console.error('syncCourseTasks failed:', error?.message || error);
    return Response.json({ error: error?.message || 'Falha ao sincronizar tarefas dos cursos.' }, { status: 500 });
  }
}