import { describe, expect, it } from 'vitest';
import { courseTaskBlueprints } from './courseTasks.ts';

const PROFESSIONAL = ['tcc', 'psicanalise', 'sexologia', 'aconselhamento-familiar', 'cuidados-idosos', 'consultoria-teologica'];
const EDUCATIONAL = ['preparatorio-noivos-namorados', 'criacao-educacao-filhos', 'relacionamento-casais', 'sexualidade-conjugal', 'novos-relacionamentos'];

describe('tarefas-base por curso e módulo', () => {
  const blueprints = courseTaskBlueprints();

  it('cobre os onze cursos com uma tarefa por módulo', () => {
    expect(blueprints).toHaveLength(85);
    for (const course of PROFESSIONAL) {
      const tasks = blueprints.filter((item) => item.course === course);
      expect(tasks, course).toHaveLength(10);
      expect(tasks.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
    for (const course of EDUCATIONAL) {
      const tasks = blueprints.filter((item) => item.course === course);
      expect(tasks, course).toHaveLength(5);
      expect(tasks.map((item) => item.module_number), course).toEqual([1, 2, 3, 4, 5]);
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
