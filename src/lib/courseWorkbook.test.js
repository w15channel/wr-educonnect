import { describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

vi.mock('@/api/base44Client', () => ({ rawBase44Entities: {} }));
import { loadWorkbookRecords, mergeWorkbookChapters, mergeWorkbookRecords } from './courseWorkbook';

const row = (id, book, chapter, lesson, content) => ({ id, book_id: `apostila-${book}`, chapter_id: chapter, lesson_id: lesson, content });

describe('apostilas por curso', () => {
  it('mantém o legado e prioriza a entidade específica só para o mesmo curso e aula', () => {
    const legacy = [row('a', 'tcc', 'mod1', 'a1', 'antigo'), row('other', 'psicanalise', 'psicanalise-mod1', 'a1', 'outro')];
    const current = [row('b', 'tcc', 'mod1', 'a1', 'atual'), row('c', 'tcc', 'mod1', 'a2', 'mais')];
    expect(mergeWorkbookRecords(legacy, current, 'tcc').map((item) => item.id)).toEqual(['b', 'c']);
    expect(legacy[0].content).toBe('antigo');
    expect(mergeWorkbookRecords(legacy, current, 'psicanalise').map((item) => item.id)).toEqual(['other']);
  });

  it('consulta as duas entidades somente pelo livro selecionado e recupera arquivos salvos', async () => {
    const entities = {
      BookChapter: mockEntity([row('old', 'tcc', 'mod1', 'a1', 'antigo')]),
      TCBookChapter: mockEntity([{ ...row('new', 'tcc', 'mod1', 'a1', ''), content_url: 'https://example.com/a.txt' }]),
      PsychoanalysisBookChapter: mockEntity([row('psi', 'psicanalise', 'psicanalise-mod1', 'a1', 'psi')]),
    };
    const fetchFile = vi.fn().mockResolvedValue({ ok: true, text: async () => 'conteúdo salvo' });
    expect((await loadWorkbookRecords('tcc', entities, fetchFile))[0]).toMatchObject({ id: 'new', content: 'conteúdo salvo' });
    expect(entities.BookChapter.filter).toHaveBeenCalledWith({ book_id: 'apostila-tcc' }, 'order', 500);
    expect((await loadWorkbookRecords('psicanalise', entities, fetchFile)).map((r) => r.id)).toEqual(['psi']);
    expect(fetchFile).toHaveBeenCalledOnce();
  });

  it('não converte falha de leitura ou arquivo em apostila vazia', async () => {
    const entities = { BookChapter: { filter: vi.fn().mockRejectedValue(new Error('offline')) }, TCBookChapter: mockEntity([]) };
    await expect(loadWorkbookRecords('tcc', entities)).rejects.toThrow('offline');
    await expect(loadWorkbookRecords('outro', entities)).rejects.toThrow('sem apostila');
    entities.BookChapter = mockEntity([{ ...row('a', 'tcc', 'mod1', 'a1', ''), content_url: 'url' }]);
    await expect(loadWorkbookRecords('tcc', entities, async () => ({ ok: false }))).rejects.toThrow('Não foi possível carregar');
  });

  it('mantém padrão e conteúdo editado na aula correspondente', () => {
    const chapters = [{ id: 'mod1', lessons: [{ id: 'a1', title: 'original', content: 'padrão' }, { id: 'a2', title: 'outra', content: 'padrão 2' }] }];
    const records = [{ chapter_id: 'mod1', lesson_id: 'a1', title: 'editado', content: 'salvo' }];
    expect(mergeWorkbookChapters(chapters, records)[0].lessons).toEqual([
      { id: 'a1', title: 'editado', content: 'salvo' }, { id: 'a2', title: 'outra', content: 'padrão 2' },
    ]);
  });
});
