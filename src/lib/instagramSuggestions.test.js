import { describe, expect, it } from 'vitest';
import { buildInstagramSuggestions } from './instagramSuggestions';

const accessCodes = [
  { id: 'tc', student_email: ' Ana@Example.com ', student_name: 'Ana TC', course: 'tcc', pontuacao_total: 11 },
  { id: 'psi', student_email: 'ana@example.com', student_name: 'Ana Psi', course: 'psicanalise', pontuacao_total: 27 },
  { id: 'one', student_email: 'bia@example.com', student_name: 'Bia', course: 'sexologia', pontuacao_total: 8 },
];

describe('sugestões gerais do Instagram', () => {
  it('seleciona a matrícula correspondente ao curso ou código do perfil', () => {
    const items = buildInstagramSuggestions({ accessCodes, profiles: [
      { id: 'p1', student_email: 'ana@example.com', dashboard_course: 'psicanalise', dashboard_rank: 1 },
      { id: 'p2', student_email: 'ANA@example.com', code_id: 'tc', dashboard_rank: 2 },
      { id: 'p3', student_email: 'bia@example.com', dashboard_rank: 3 },
    ] });
    expect(items.map((item) => [item.id, item.course, item.points])).toEqual([
      ['ranking-p1', 'psicanalise', 27], ['ranking-p2', 'tcc', 11], ['ranking-p3', 'sexologia', 8],
    ]);
  });

  it('não atribui arbitrariamente o curso ou os pontos de uma matrícula ambígua', () => {
    const items = buildInstagramSuggestions({ accessCodes, profiles: [
      { id: 'ambiguous', student_email: 'ana@example.com', pontuacao_total: 4 },
    ] });
    expect(items[0]).toMatchObject({ id: 'ranking-ambiguous', course: null, points: 4 });
    expect(items[0].quote).toContain('4,0');
  });

  it('identifica a origem da aula, da apostila, do podcast e do debate pelo conteúdo', () => {
    const items = buildInstagramSuggestions({
      accessCodes,
      lessons: [{ id: 'lesson-psi', course: 'psicanalise' }],
      podcasts: [{ id: 'pod-tc', course: 'tcc' }],
      progresses: [
        { id: 'v', student_email: 'ANA@example.com', lesson_id: 'lesson-psi', comment: 'Boa aula' },
        { id: 'w', student_email: 'ana@example.com', lesson_id: 'apostila:sexologia-mod2:sexologia-aula2', summary: 'Gostei' },
        { id: 'p', student_email: 'ana@example.com', lesson_id: 'podcast:pod-tc', comment: 'Podcast' },
        { id: 'missing', student_email: 'ana@example.com', lesson_id: 'excluida', comment: 'Sem origem' },
      ],
      forumPosts: [{ id: 'f', author_email: 'ana@example.com', course: 'psicanalise', content: 'Um comentário muito interessante para todos.' }],
    });
    expect(items.map((item) => [item.id, item.course])).toEqual([
      ['progress-v', 'psicanalise'], ['progress-w', 'sexologia'], ['progress-p', 'tcc'], ['progress-missing', null], ['forum-f', 'psicanalise'],
    ]);
    expect(items[0].studentName).toBe('Ana Psi');
    expect(items[2].studentName).toBe('Ana TC');
    expect(items[4].studentName).toBe('Ana Psi');
  });

  it('não sugere conteúdo de emails sem matrícula correspondente', () => {
    const items = buildInstagramSuggestions({ accessCodes, profiles: [{ id: 'x', student_email: 'x@example.com', points: 20 }], progresses: [{ id: 'x', student_email: 'x@example.com', comment: 'Oi' }] });
    expect(items).toEqual([]);
  });
});
