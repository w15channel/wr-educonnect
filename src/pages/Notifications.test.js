import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  session: { role: 'admin' }, filter: vi.fn(), update: vi.fn(), navigate: vi.fn(),
  toast: { error: vi.fn() }, pathname: '/adm/psi/notifications',
}));
vi.mock('react-router-dom', () => ({
  useOutletContext: () => ({ user: state.session }), useNavigate: () => state.navigate,
  useLocation: () => ({ pathname: state.pathname }),
}));
vi.mock('@/api/base44Client', () => ({ base44: { entities: { Notification: { filter: state.filter, update: state.update } } } }));
vi.mock('sonner', () => ({ toast: state.toast }));
vi.mock('@/components/ui/button', () => ({ Button: ({ children, ...props }) => React.createElement('button', props, children) }));

import Notifications from './Notifications.jsx';

const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const button = (renderer, label) => renderer.root.findAllByType('button').find((item) => text(item).includes(label));
const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(Notifications))); });
  await settle();
  return { renderer, client };
}
async function close(renderer, client) { await act(async () => { renderer.unmount(); }); client.clear(); }

beforeEach(() => {
  vi.clearAllMocks();
  state.session = { role: 'admin' };
  state.pathname = '/adm/psi/notifications';
  state.filter.mockReset();
  state.update.mockReset();
  const records = [
    { id: 'tc', sender_email: 'tc@example.com', message: 'Entrega TC', created_date: '2026-01-01T12:00:00Z', is_read: false },
    { id: 'psi', sender_email: 'psi@example.com', message: 'Entrega Psicanálise', created_date: '2026-01-02T12:00:00Z', is_read: false },
  ];
  state.filter.mockImplementation(async () => records.map((item) => ({ ...item })));
  state.update.mockImplementation(async (id, data) => { Object.assign(records.find((item) => item.id === id), data); });
});

describe('caixa geral de notificações administrativas', () => {
  it('mostra todas as turmas mesmo em uma rota antiga com curso', async () => {
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('Entrega TC');
    expect(text(renderer.root)).toContain('Entrega Psicanálise');
    expect(state.filter).toHaveBeenCalledWith({ recipient_email: 'admin' }, '-created_date', 200);
    const item = renderer.root.findAll((node) => node.type === 'div' && typeof node.props.onClick === 'function' && text(node).includes('Entrega TC'))[0];
    await act(async () => { item.props.onClick(); });
    expect(state.navigate).toHaveBeenCalledWith('/adm/psi/scorecontrol?student=tc%40example.com');
    expect(state.update).toHaveBeenCalledWith('tc', { is_read: true });
    await close(renderer, client);
  });

  it('informa falha parcial e recarrega o estado das notificações atualizadas', async () => {
    const update = state.update.getMockImplementation();
    state.update.mockImplementation((id, data) => id === 'psi' ? Promise.reject(new Error('offline')) : update(id, data));
    const { renderer, client } = await mount();
    await act(async () => { button(renderer, 'Marcar todas lidas').props.onClick(); });
    await settle();
    expect(state.update).toHaveBeenCalledTimes(2);
    expect(state.toast.error).toHaveBeenCalledWith(expect.stringContaining('1 notificação(ões) não puderam ser marcadas'));
    expect(state.filter.mock.calls.length).toBeGreaterThan(1);
    expect(text(renderer.root)).toContain('Entrega Psicanálise');
    await close(renderer, client);
  });

  it('não confunde erro de leitura com caixa vazia e permite tentar novamente', async () => {
    state.filter.mockRejectedValueOnce(new Error('offline'));
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('Não foi possível carregar as notificações');
    expect(text(renderer.root)).not.toContain('Nenhuma notificação ainda');
    await act(async () => { await button(renderer, 'Tentar novamente').props.onClick(); });
    await settle();
    expect(text(renderer.root)).toContain('Entrega TC');
    await close(renderer, client);
  });

  it('não consulta a caixa administrativa para alunos', async () => {
    state.session = { role: 'student' };
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('restrita a administradores');
    expect(state.filter).not.toHaveBeenCalled();
    await close(renderer, client);
  });
});
