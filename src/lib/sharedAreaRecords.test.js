import { describe, expect, it, vi } from 'vitest';
import { loadSharedAreaRecords } from './sharedAreaRecords';
import { mockEntity } from '@/test/mockEntity';

const records = [
  { id: 'tc-legacy', date: '2026-01-01', participant_emails: ['a@example.com'] },
  { id: 'tc', course: 'tcc', date: '2026-01-02', participant_emails: ['a@example.com'] },
  { id: 'general', course: 'tcc', is_general: true, date: '2026-01-05', participant_emails: ['a@example.com', 'b@example.com'] },
  { id: 'psi', course: 'psicanalise', date: '2026-01-03', participant_emails: ['a@example.com'] },
  { id: 'other-person', course: 'psicanalise', date: '2026-01-04', participant_emails: ['b@example.com'] },
];

describe('registros de áreas compartilhadas', () => {
  it('reúne todos os cursos para o administrador independentemente do curso ativo', async () => {
    const entity = mockEntity(records);
    const first = await loadSharedAreaRecords(entity, { isAdmin: true, course: 'tcc', sort: '-date', limit: 10 });
    const second = await loadSharedAreaRecords(entity, { isAdmin: true, course: 'sexologia', sort: '-date', limit: 10 });
    expect(first.map((item) => item.id)).toEqual(['general', 'other-person', 'psi', 'tc', 'tc-legacy']);
    expect(second).toEqual(first);
    expect(entity.filter).not.toHaveBeenCalled();
  });

  it('inclui mentorias gerais e as do curso do aluno, com filtro de participante', async () => {
    const entity = mockEntity(records);
    const options = { course: 'psicanalise', filter: { participant_emails: { $in: ['a@example.com'] } }, sort: '-date' };
    expect((await loadSharedAreaRecords(entity, options)).map((item) => item.id)).toEqual(['general', 'psi']);
    expect(entity.filter).toHaveBeenCalledWith({ ...options.filter, course: 'psicanalise' }, '-date', 100);
    expect(entity.filter).toHaveBeenCalledWith({ ...options.filter, is_general: true }, '-date', 100);
  });

  it('deduplica gerais também presentes na própria turma, ordena e respeita limite', async () => {
    const entity = mockEntity(records);
    expect((await loadSharedAreaRecords(entity, { course: 'tcc', sort: '-date', limit: 2 })).map((item) => item.id)).toEqual(['general', 'tc']);
    expect((await loadSharedAreaRecords(entity, { course: 'tcc', sort: 'date' })).map((item) => item.id)).toEqual(['tc-legacy', 'tc', 'general']);
  });

  it('não mascara falhas nem confia em registros de outro curso', async () => {
    const entity = { filter: vi.fn().mockResolvedValue(records) };
    expect((await loadSharedAreaRecords(entity, { course: 'sexologia', sort: '-date' })).map((item) => item.id)).toEqual(['general']);
    entity.filter.mockRejectedValueOnce(new Error('sem conexão'));
    await expect(loadSharedAreaRecords(entity, { course: 'tcc' })).rejects.toThrow('sem conexão');
  });
});
