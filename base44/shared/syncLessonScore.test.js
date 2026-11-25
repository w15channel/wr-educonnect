import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';
import { syncLessonScore } from './syncLessonScore.js';

const email = 'ana@example.com';
function setup() {
  const entities = {
    BookChapter: mockEntity([]), TCBookChapter: mockEntity([]), PsychoanalysisBookChapter: mockEntity([]),
    SexologyBookChapter: mockEntity([]), FamilyBookChapter: mockEntity([]),
    RecordedLesson: mockEntity([{ id: 'recorded', course: 'sexologia', title: 'Aula gravada' }]),
    Podcast: mockEntity([{ id: 'podcast', course: 'psicanalise', title: 'Episódio' }]),
    ScoreItem: { ...mockEntity([]), create: vi.fn().mockResolvedValue({}), update: vi.fn().mockResolvedValue({}) },
    AccessCode: { update: vi.fn() }, StudentProfile: { update: vi.fn() },
  };
  const functions = { invoke: vi.fn(async (_, payload) => ({ data: { success: true, totals: { [`${email}|${payload.course}`]: 2 }, warnings: [] } })) };
  return { entities, functions };
}

describe('crédito de aula e apostila pela origem', () => {
  it('reconhece a apostila padrão de Psicanálise sem procurar o capítulo no livro TC', async () => {
    const { entities, functions } = setup();
    const lessonId = 'apostila:psicanalise-mod2:psicanalise-mod2-aula3';
    const result = await syncLessonScore(entities, functions, { student_email: email, lesson_id: lessonId, watched: true });
    expect(entities.PsychoanalysisBookChapter.filter).toHaveBeenCalledWith(expect.objectContaining({ book_id: 'apostila-psicanalise' }), '-created_date', 10);
    expect(entities.BookChapter.filter).toHaveBeenCalledWith(expect.objectContaining({ book_id: 'apostila-psicanalise' }), '-created_date', 10);
    expect(entities.ScoreItem.create).toHaveBeenCalledWith(expect.objectContaining({ course: 'psicanalise', ref_id: lessonId, score: 2 }));
    expect(functions.invoke).toHaveBeenCalledWith('populateScoreCache', expect.objectContaining({ course: 'psicanalise' }));
    expect(entities.AccessCode.update).not.toHaveBeenCalled();
    expect(entities.StudentProfile.update).not.toHaveBeenCalled();
    expect(result).toMatchObject({ success: true, course: 'psicanalise', cache_synchronized: true });
  });

  it('preserva avaliação e comentário do professor numa aula gravada', async () => {
    const { entities, functions } = setup();
    entities.ScoreItem = { ...mockEntity([{ id: 'old', student_email: email, category: 'lesson', ref_id: 'recorded', score: 3, max_score: 4, verified: true, notes: 'Avaliação manual' }]), update: vi.fn(), create: vi.fn() };
    await syncLessonScore(entities, functions, { student_email: email, lesson_id: 'recorded', watched: true });
    expect(entities.ScoreItem.update).toHaveBeenCalledWith('old', expect.objectContaining({ course: 'sexologia', score: 3, max_score: 4, notes: 'Avaliação manual' }));
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
  });

  it('resolve podcast por seu pai, não pontua marcadores de checklist nem identificadores desconhecidos', async () => {
    const { entities, functions } = setup();
    const podcast = await syncLessonScore(entities, functions, { student_email: email, lesson_id: 'podcast:podcast', watched: true });
    expect(podcast.course).toBe('psicanalise');
    const checklist = await syncLessonScore(entities, functions, { student_email: email, lesson_id: 'checklist:mod1:aulas', watched: true });
    const unknown = await syncLessonScore(entities, functions, { student_email: email, lesson_id: 'apostila:mod1:inventada', watched: true });
    expect(checklist.skipped).toBe(true);
    expect(unknown).toMatchObject({ skipped: true, reason: 'lesson origin not found' });
    expect(entities.ScoreItem.create).toHaveBeenCalledTimes(1);
  });

  it('não salva quando uma consulta da origem falha', async () => {
    const { entities, functions } = setup();
    entities.PsychoanalysisBookChapter.filter.mockRejectedValue(new Error('offline'));
    await expect(syncLessonScore(entities, functions, { student_email: email, lesson_id: 'apostila:psicanalise-mod1:psicanalise-aula1', watched: true })).rejects.toThrow('offline');
    expect(entities.ScoreItem.create).not.toHaveBeenCalled();
    expect(functions.invoke).not.toHaveBeenCalled();
  });
});
