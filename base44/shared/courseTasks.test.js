import { describe, expect, it } from 'vitest';
import { courseTaskBlueprints, courseModuleMeta } from './courseTasks.ts';
import { NEW_COURSES } from './newCourses/index.ts';

const PROFESSIONAL = ['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar', 'cuidados-idosos', 'consultoria-teologica'];
const EDUCATIONAL = ['preparatorio-noivos-namorados', 'criacao-educacao-filhos', 'relacionamento-casais', 'sexualidade-conjugal', 'novos-relacionamentos'];
const OLD_COURSES = [...PROFESSIONAL, ...EDUCATIONAL];
const NEW_COURSE_IDS = NEW_COURSES.map((entry) => entry.course);

describe('tarefas-base por curso e módulo', () => {
  const blueprints = courseTaskBlueprints();

  it('cobre os onze cursos antigos com uma tarefa por módulo e completa os novos progressivamente', () => {
    const old = blueprints.filter((item) => OLD_COURSES.includes(item.course));
    expect(old).toHaveLength(85);
    for (const course of PROFESSIONAL) {
      const tasks = old.filter((item) => item.course === course);
      expect(tasks, course).toHaveLength(10);
      expect(tasks.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    for (const course of EDUCATIONAL) {
      const tasks = old.filter((item) => item.course === course);
      expect(tasks, course).toHaveLength(5);
      expect(tasks.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5]);
    }
    // Novos cursos: 5 tarefas por módulo (especificação 2026-12-22).
    for (const course of NEW_COURSE_IDS) {
      const items = blueprints.filter((item) => item.course === course);
      const meta = courseModuleMeta(course);
      if (items.length === 0) continue; // lote ainda não publicado
      expect(items, course).toHaveLength(meta.length * 5);
      meta.forEach((module, index) => {
        expect(module.tasks || [], `${course} mod${index + 1}`).toHaveLength(5);
        const moduleTasks = items.filter((item) => item.module_number === index + 1);
        expect(moduleTasks, `${course} mod${index + 1}`).toHaveLength(5);
        moduleTasks.forEach((task) => {
          expect(task.description, task.title).toContain('Atividade: ');
        });
      });
    }
  });

  it('aplica enunciados de pelo menos 500 caracteres nos cursos novos', () => {
    for (const entry of NEW_COURSES) {
      entry.tasks.forEach((module, index) => {
        (module.tasks || []).forEach((task) => {
          expect(task.brief.length, `${entry.course} mod${index + 1}: ${task.title}`).toBeGreaterThanOrEqual(500);
        });
      });
    }
  });

  it('mantém títulos únicos, tipo de envio e nota coerentes', () => {
    const titles = blueprints.map((item) => item.title);
    expect(new Set(titles).size).toBe(titles.length);
    blueprints.forEach((item) => {
      expect(item.type).toBe('upload');
      expect(item.max_grade).toBeGreaterThan(0);
      expect(item.title).toContain(`Módulo ${item.module_number}`);
      expect(item.courseLabel.trim().length).toBeGreaterThan(0);
    });
  });

  it('vincula cada tarefa aos conteúdos do módulo correspondente', () => {
    blueprints.forEach((item) => {
      expect(item.description).toContain(`Módulo ${item.module_number}`);
      expect(item.description).toContain('Conteúdos de referência da apostila:');
      expect(item.description).toContain('Atividade:');
      const bullets = item.description.split('\n').filter((line) => line.startsWith('• '));
      expect(bullets, item.title).toHaveLength(5);
    });
  });
});
