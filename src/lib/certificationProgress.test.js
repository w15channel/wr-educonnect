import { describe, expect, it } from 'vitest';
import { countCertificationProgress } from './certificationProgress';

describe('progresso de certificação de uma matrícula', () => {
  const chapters = [{ id: 'psi-mod1', lessons: [{ id: 'psi-aula1' }, { id: 'psi-aula2' }] }];
  const progresses = [
    { lesson_id: 'apostila:psi-mod1:psi-aula1', watched: true },
    { lesson_id: 'apostila:psi-mod1:psi-aula1', watched: true },
    { lesson_id: 'apostila:psi-mod1:psi-aula2', watched: false },
    { lesson_id: 'apostila:mod1:mod1-a1', watched: true },
    { lesson_id: 'video-psi', watched: true },
  ];
  const submissions = [
    { task_id: 'psi-task' }, { task_id: 'psi-task' },
    { task_id: 'tc-task', course: 'psicanalise' }, { task_id: 'deleted' },
  ];

  it('conta somente as aulas e tarefas dos pais do curso, mesmo com entregas legadas sem course', () => {
    expect(countCertificationProgress(chapters, progresses, [{ id: 'psi-task', course: 'psicanalise' }], submissions))
      .toEqual({ lessonsWatched: 1, tasksSubmitted: 1 });
    expect(countCertificationProgress([{ id: 'mod1', lessons: [{ id: 'mod1-a1' }] }], progresses, [{ id: 'tc-task' }], submissions))
      .toEqual({ lessonsWatched: 1, tasksSubmitted: 1 });
  });

  it('não atribui atividade sem origem conhecida a qualquer curso', () => {
    expect(countCertificationProgress([], progresses, [], submissions)).toEqual({ lessonsWatched: 0, tasksSubmitted: 0 });
  });
});
