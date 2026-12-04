import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ entity: null, invoke: vi.fn(), confirm: vi.fn(), toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/api/base44Client', () => ({ base44: { entities: { get AccessCode() { return state.entity; } }, functions: { invoke: state.invoke } } }));
vi.mock('sonner', () => ({ toast: state.toast }));
vi.mock('@/components/admin/StudentProfileEditDialog', () => ({ default: () => null }));
vi.mock('@/components/ui/button', () => ({ Button: ({ children, ...props }) => React.createElement('button', props, children) }));
vi.mock('@/components/ui/input', () => ({ Input: (props) => React.createElement('input', props) }));
vi.mock('@/components/ui/badge', () => ({ Badge: ({ children }) => React.createElement('span', null, children) }));

import CodeManager from './CodeManager.jsx';
const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const settle = async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); }); };
async function mount(course = 'tcc') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  /** @type {ReturnType<typeof TestRenderer.create> | undefined} */
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(CodeManager, { course }))); });
  await settle();
  if (!renderer) throw new Error('Falha ao montar o gerenciador de códigos.');
  return { renderer, client };
}
async function close(renderer, client) { await act(async () => renderer.unmount()); client.clear(); }

beforeEach(() => {
  vi.clearAllMocks();
  state.entity = { ...mockEntity([
    { id: 'tc', code: 'OUTRO-1', student_name: 'Ana TC', student_email: 'ana@example.com', course: 'tcc', is_active: true },
    { id: 'legacy', code: 'ANTIGO-1', student_name: 'Bia TC', student_email: 'bia@example.com' },
    { id: 'psi', code: 'EDU-PSI', student_name: 'Ana Psi', student_email: 'ana@example.com', course: 'psicanalise' },
  ]), delete: vi.fn().mockResolvedValue({}) };
  state.invoke.mockResolvedValue({ data: { success: true, message: 'Sincronização concluída.' } });
  state.confirm.mockReturnValue(true);
  vi.stubGlobal('window', { confirm: state.confirm });
  vi.stubGlobal('confirm', state.confirm);
});
afterEach(() => vi.unstubAllGlobals());

describe('gerenciador de códigos por curso', () => {
  it('filtra pelo curso da matrícula, mantém legados e exclui somente o código escolhido', async () => {
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('OUTRO-1');
    expect(text(renderer.root)).toContain('ANTIGO-1');
    expect(text(renderer.root)).not.toContain('EDU-PSI');
    expect(state.entity.list).toHaveBeenCalledWith('-created_date', 500, 0);
    const row = renderer.root.findAll((node) => node.type === 'div' && String(node.props.className || '').includes('hover:bg-secondary/30') && text(node).includes('OUTRO-1'))[0];
    const remove = row.findAllByType('button').find((button) => button.props.title === 'Excluir código');
    await act(async () => { remove.props.onClick(); });
    await settle();
    expect(state.confirm).toHaveBeenCalledWith(expect.stringContaining('histórico e as demais matrículas'));
    expect(state.entity.delete.mock.calls).toEqual([['tc']]);
    expect(state.invoke).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('solicita confirmação antes de sincronizar e mostra o resultado', async () => {
    const { renderer, client } = await mount();
    const sync = renderer.root.findAllByType('button').find((button) => text(button).includes('Vincular TC'));
    state.confirm.mockReturnValueOnce(false);
    await act(async () => { sync.props.onClick(); });
    expect(state.invoke).not.toHaveBeenCalled();
    await act(async () => { sync.props.onClick(); });
    await settle();
    expect(state.invoke).toHaveBeenCalledWith('syncEduCodes', {});
    expect(state.toast.success).toHaveBeenCalledWith('Sincronização concluída.');
    await close(renderer, client);
  });

  it('não mostra lista vazia quando a consulta falha', async () => {
    state.entity.list.mockRejectedValueOnce(new Error('offline'));
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('Não foi possível carregar os códigos.');
    expect(text(renderer.root)).not.toContain('Nenhum código gerado ainda.');
    await close(renderer, client);
  });
});
