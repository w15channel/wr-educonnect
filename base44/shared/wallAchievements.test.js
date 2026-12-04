import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '../../src/test/mockEntity';
import { syncAchievements } from './wallAchievements.ts';

function collection(items = []) {
  const entity = mockEntity(items);
  entity.create = vi.fn(async (data) => {
    const record = { ...data, id: `created-${items.length + 1}` };
    items.push(record);
    return record;
  });
  entity.items = items;
  return entity;
}

function fixture() {
  const email = 'aluna@example.com';
  const stores = {
    AccessCode: collection([{ id: 'code-tc', student_email: email, course: 'tcc' }, { id: 'code-psi', student_email: email, course: 'psicanalise' }]),
    RecordedLesson: collection([{ id: 'lesson-tc', title: 'TC', order: 2 }, { id: 'lesson-psi', title: 'Psi', order: 1, course: 'psicanalise' }]),
    BookChapter: collection([
      { id: 'legacy-tc', book_id: 'apostila-tcc', chapter_id: 'mod1', lesson_id: 'mod1-a1', lesson_title: 'Aula 1 antiga' },
      { id: 'legacy-psi', book_id: 'apostila-psicanalise', chapter_id: 'psicanalise-mod1', lesson_id: 'psicanalise-aula1', lesson_title: 'Aula 1 antiga' },
    ]),
    TCBookChapter: collection([{ id: 'new-tc', book_id: 'apostila-tcc', chapter_id: 'mod1', lesson_id: 'mod1-a1', lesson_title: 'Aula 1 TC atual' }]),
    PsychoanalysisBookChapter: collection([{ id: 'new-psi', book_id: 'apostila-psicanalise', chapter_id: 'psicanalise-mod1', lesson_id: 'psicanalise-aula1', lesson_title: 'Aula 1 Psi atual' }]),
    SexologyBookChapter: collection(),
    FamilyBookChapter: collection(),
    Task: collection([{ id: 'task-tc' }, { id: 'task-psi', course: 'psicanalise' }]),
    Exam: collection([{ id: 'exam-tc' }, { id: 'exam-psi', course: 'psicanalise' }]),
    LessonProgress: collection([
      { id: 'progress-tc', student_email: email, lesson_id: 'lesson-tc', watched: true },
      { id: 'progress-psi', student_email: email, lesson_id: 'lesson-psi', watched: true },
      { id: 'book-tc', student_email: email, lesson_id: 'apostila:mod1:mod1-a1', watched: true },
      { id: 'book-psi', student_email: email, lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula1', watched: true },
    ]),
    TaskSubmission: collection([{ id: 'sub-tc', student_email: email, task_id: 'task-tc' }, { id: 'sub-psi', student_email: email, task_id: 'task-psi' }]),
    ExamSubmission: collection([{ id: 'exam-sub-tc', student_email: email, exam_id: 'exam-tc', passed: true }, { id: 'exam-sub-psi', student_email: email, exam_id: 'exam-psi', passed: true }]),
    DailyChallengeResponse: collection([
      { id: 'challenge-tc', student_email: email, challenge_id: 'daily-tc' },
      { id: 'challenge-psi', student_email: email, challenge_id: 'daily-psi', course: 'tcc' },
      { id: 'challenge-orphan', student_email: email, challenge_id: 'missing', course: 'tcc' },
    ]),
    DailyChallenge: collection([{ id: 'daily-tc' }, { id: 'daily-psi', course: 'psicanalise' }]),
    Achievement: collection(),
  };
  return { email, stores, client: { asServiceRole: { entities: stores } } };
}

describe('sincronização de conquistas por origem', () => {
  it('preserva fontes por curso para uma aluna com várias matrículas e mescla apostilas sem duplicar', async () => {
    const { client, stores } = fixture();
    await syncAchievements(client, { course: 'tcc' }, 'tcc');
    const tc = stores.Achievement.items.slice();
    expect(tc.every((item) => item.course === 'tcc')).toBe(true);
    expect(tc.map((item) => item.source_id)).toEqual(expect.arrayContaining(['progress-tc', 'book-tc', 'sub-tc', 'exam-sub-tc', 'challenge-tc']));
    expect(tc.map((item) => item.source_id)).not.toEqual(expect.arrayContaining(['progress-psi', 'challenge-psi', 'challenge-orphan']));
    expect(tc.find((item) => item.kind === 'book_lesson').message).toContain('Aula 1 TC atual');
    expect(tc.filter((item) => item.kind === 'book_lesson')).toHaveLength(1);

    await syncAchievements(client, { course: 'psicanalise' }, 'psicanalise');
    const psi = stores.Achievement.items.filter((item) => item.course === 'psicanalise');
    expect(psi.map((item) => item.source_id)).toEqual(expect.arrayContaining(['progress-psi', 'book-psi', 'sub-psi', 'exam-sub-psi', 'challenge-psi']));
    expect(psi.map((item) => item.source_id)).not.toContain('sub-tc');
    expect(psi.find((item) => item.kind === 'book_lesson').message).toContain('Aula 1 Psi atual');
    expect(stores.Achievement.items.filter((item) => item.kind === 'tuition')).toHaveLength(1);
    expect(stores.BookChapter.filter).toHaveBeenCalledWith({ book_id: 'apostila-tcc' }, 'order', 1000);
    expect(stores.PsychoanalysisBookChapter.filter).toHaveBeenCalledWith({ book_id: 'apostila-psicanalise' }, 'order', 1000);

    const total = stores.Achievement.items.length;
    await syncAchievements(client, { course: 'tcc' }, 'tcc');
    await syncAchievements(client, { course: 'psicanalise' }, 'psicanalise');
    expect(stores.Achievement.items).toHaveLength(total);
    expect(stores.BookChapter.items).toHaveLength(2);
  });

  it('não concede coroa de TC apenas por aula inicial de outro curso', async () => {
    const { client, stores } = fixture();
    stores.LessonProgress.items.splice(0, stores.LessonProgress.items.length,
      { id: 'only-psi', student_email: 'aluna@example.com', lesson_id: 'lesson-psi', watched: true });
    await syncAchievements(client, { course: 'tcc' }, 'tcc');
    expect(stores.Achievement.items.some((item) => item.kind === 'beginner')).toBe(false);
  });
});
