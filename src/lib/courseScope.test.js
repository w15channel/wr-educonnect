import { describe, expect, it, vi } from 'vitest';
import { belongsToCourse, courseFilter, filterByParentIds, filterCourseRecords, studentIdentifiers, uniqueActiveEnrollments } from './courseScope';
import { mockEntity } from '@/test/mockEntity';

describe('escopo dos conteúdos acadêmicos', () => {
  const records = [
    { id: 'tc', course: 'tcc', title: 'Mesmo título' },
    { id: 'legacy', title: 'Mesmo título' },
    { id: 'empty', course: '', title: 'Legado vazio' },
    { id: 'psi', course: 'psicanalise', title: 'Mesmo título' },
    { id: 'sex', course: 'sexologia' },
    { id: 'family', course: 'aconselhamento-familiar' },
  ];

  it('mantém legados sem curso em TC e não os mistura nos outros cursos', async () => {
    const entity = mockEntity(records);
    expect((await filterCourseRecords(entity, 'tcc')).map((r) => r.id).sort()).toEqual(['empty', 'legacy', 'tc']);
    expect((await filterCourseRecords(entity, 'psicanalise')).map((r) => r.id)).toEqual(['psi']);
    expect((await filterCourseRecords(entity, 'sexologia')).map((r) => r.id)).toEqual(['sex']);
    expect((await filterCourseRecords(entity, 'aconselhamento-familiar')).map((r) => r.id)).toEqual(['family']);
    expect(courseFilter('tcc')).toEqual({ $in: ['tcc', null, ''] });
    expect(courseFilter('psicanalise')).toBe('psicanalise');
    expect(belongsToCourse({}, 'tcc')).toBe(true);
    expect(belongsToCourse({}, 'psicanalise')).toBe(false);
  });

  it('valida em memória mesmo se o servidor devolver registros de outro curso', async () => {
    const entity = { filter: vi.fn().mockResolvedValue(records) };
    const result = await filterCourseRecords(entity, 'psicanalise', { space: 'debates' }, 'order', 50);
    expect(result.map((r) => r.id)).toEqual(['psi']);
    expect(entity.filter).toHaveBeenCalledWith({ space: 'debates', course: 'psicanalise' }, 'order', 50);
  });

  it('liga entregas e respostas à atividade-pai por ID, não por título nem curso da entrega', async () => {
    const entity = mockEntity([
      { id: 'answer-tc', task_id: 'tc', course: 'psicanalise', title: 'Mesmo título' },
      { id: 'answer-psi', task_id: 'psi', title: 'Mesmo título' },
      { id: 'orphan', task_id: 'removed' },
    ]);
    expect((await filterByParentIds(entity, 'task_id', ['tc', 'tc', null])).map((r) => r.id)).toEqual(['answer-tc']);
    expect(entity.filter).toHaveBeenCalledWith({ task_id: { $in: ['tc'] } }, '-created_date', 300);
    expect((await filterByParentIds(entity, 'task_id', ['psi'])).map((r) => r.id)).toEqual(['answer-psi']);
    const count = entity.filter.mock.calls.length;
    expect(await filterByParentIds(entity, 'task_id', [])).toEqual([]);
    expect(entity.filter).toHaveBeenCalledTimes(count);
  });

  it('confere os IDs devolvidos e propaga falhas de consulta', async () => {
    const entity = { filter: vi.fn().mockResolvedValue([{ id: 'x', post_id: 'other' }, { id: 'y', post_id: 'allowed' }]) };
    expect(await filterByParentIds(entity, 'post_id', ['allowed'])).toEqual([{ id: 'y', post_id: 'allowed' }]);
    entity.filter.mockRejectedValueOnce(new Error('sem conexão'));
    await expect(filterCourseRecords(entity, 'tcc')).rejects.toThrow('sem conexão');
  });

  it('seleciona a matrícula da turma antes de deduplicar pessoas com o mesmo e-mail', () => {
    const codes = [
      { id: 'psi', student_email: ' Ana@Example.com ', code: 'PSI-1', course: 'psicanalise' },
      { id: 'tc', student_email: 'ana@example.com', code: 'OUTRO-1', course: 'tcc' },
      { id: 'tc-duplicate', student_email: 'ANA@example.com', code: 'EDU-2', course: 'tcc' },
      { id: 'legacy', student_email: 'bia@example.com', code: 'ANTIGO-1' },
      { id: 'inactive', student_email: 'caio@example.com', course: 'tcc', is_active: false },
      { id: 'blank', student_email: ' ', course: 'tcc' },
    ];
    expect(uniqueActiveEnrollments(codes, 'tcc').map((code) => code.id)).toEqual(['tc', 'legacy']);
    expect(uniqueActiveEnrollments(codes, 'psicanalise').map((code) => code.id)).toEqual(['psi']);
    expect(uniqueActiveEnrollments(codes).map((code) => code.id)).toEqual(['psi', 'legacy']);
  });

  it('conserva identificadores de email e código em suas formas legadas', () => {
    expect(studentIdentifiers({ email: ' ALUNO@Exemplo.com ', code: ' edu-X1 ' })).toEqual([
      'ALUNO@Exemplo.com', 'EDU-X1', 'aluno@exemplo.com', 'edu-X1', 'edu-x1',
    ].sort());
    expect(studentIdentifiers({})).toEqual([]);
  });
});
