import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({
  entities: {}, create: vi.fn(), remove: vi.fn(), confirm: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  session: { role: 'admin', email: 'admin@example.com', course: 'tcc', name: 'Admin' },
}));
vi.mock('react-router-dom', () => ({
  useOutletContext: () => ({ user: state.session }), useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: '/adm/dashboard', search: '' }),
}));
vi.mock('@/api/base44Client', () => ({ base44: {
  entities: new Proxy({}, { get: (_, key) => state.entities[key] || (state.entities[key] = mockEntity([])) }),
  functions: { invoke: vi.fn().mockResolvedValue({ data: { success: true } }) },
} }));
vi.mock('@/lib/adminApi', () => ({ adminApi: { create: (...args) => state.create(...args), delete: (...args) => state.remove(...args) } }));
vi.mock('sonner', () => ({ toast: state.toast }));
vi.mock('@/hooks/useRankingPodcasts', () => ({ default: () => ({ data: [], isLoading: false, error: null }) }));
vi.mock('@/hooks/useRankingChallenges', () => ({ default: () => ({ dailyChallenges: [], challengeResponses: [], isLoading: false, error: null }) }));
vi.mock('@/hooks/useModuleTrophies', () => ({ default: () => ({ byEmail: {}, completions: [] }) }));
vi.mock('@/hooks/useApostilaModuleUnlocks', () => ({ default: () => ({ moduleUnlocked: Array(10).fill(true) }) }));
vi.mock('@/hooks/useSocialIdentity', () => ({ default: () => ({ firstName: 'Admin', isLoading: false }) }));
vi.mock('@/hooks/useOvercomingWall', () => ({
  default: () => ({ feed: [], reactions: [], reactMutation: {}, replyMutation: {}, sendMessageMutation: {} }),
  useDisplayNameResolver: () => ({ getDisplayName: (email) => email }),
}));
vi.mock('@/components/dashboard/ServicosCard', () => ({ default: () => null }));
vi.mock('@/components/dashboard/LessonCommentsPanel', () => ({ default: () => null }));
vi.mock('@/components/dashboard/LunaDashboardGreetingVoice', () => ({ default: () => null }));
vi.mock('@/components/achievements/ModuleTrophies', () => ({ default: () => null }));
vi.mock('@/components/tuitions/TuitionPlanCard', () => ({ default: () => null }));
vi.mock('@/lib/studentWallPost', () => ({ publishToStudentWallBatch: vi.fn() }));
vi.mock('@/components/ui/button', () => ({ Button: ({ children, ...props }) => React.createElement('button', props, children) }));
vi.mock('@/components/ui/input', () => ({ Input: (props) => React.createElement('input', props) }));
vi.mock('@/components/ui/dialog', () => ({
  Dialog: () => null, DialogContent: () => null, DialogHeader: () => null, DialogTitle: () => null,
}));

import Dashboard from './Dashboard.jsx';
import Monitores from './Monitores.jsx';

const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const findButton = (renderer, label) => renderer.root.findAllByType('button').find((button) => text(button).includes(label));
const settle = async () => {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
};
async function mount(Component) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(Component))); });
  await settle();
  return { renderer, client };
}
async function close(renderer, client) {
  await act(async () => { renderer.unmount(); });
  client.clear();
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = { role: 'admin', email: 'admin@example.com', course: 'tcc', name: 'Admin' };
  state.entities = {
    AccessCode: mockEntity([
      { id: 'tc', code: 'EDU-001', student_email: 'ana@example.com', student_name: 'Ana', is_active: true, course: 'tcc' },
      { id: 'psi', code: 'PSI-001', student_email: 'ana@example.com', student_name: 'Ana', is_active: true, course: 'psicanalise' },
    ]),
    MonitorHistory: mockEntity([{ id: 'old', student_email: 'outra@example.com', student_name: 'Outra', course: 'tcc', period_start: '2026-01-01', period_end: '2026-01-07', rank_position: 1 }]),
    ChatMessage: { ...mockEntity([]), subscribe: () => () => {} },
  };
  let id = 0;
  state.create.mockImplementation(async (entity, data) => ({ record: { id: `new-${++id}`, ...data } }));
  state.confirm.mockReturnValue(true);
  const storage = new Map();
  vi.stubGlobal('localStorage', { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)) });
  vi.stubGlobal('window', { confirm: state.confirm });
});
afterEach(() => vi.unstubAllGlobals());

async function selectAna(renderer) {
  await act(async () => { findButton(renderer, 'Selecionar Monitores').props.onClick(); });
  const card = renderer.root.findAll((node) => node.type === 'div' && typeof node.props.onClick === 'function'
    && String(node.props.className || '').includes('cursor-pointer') && text(node).includes('Ana'))[0];
  expect(card).toBeTruthy();
  await act(async () => { card.props.onClick(); });
}

describe('lotes de monitoria em várias matrículas', () => {
  it('Dashboard pede confirmação e registra as duas matrículas sem apagar históricos', async () => {
    const { renderer, client } = await mount(Dashboard);
    await selectAna(renderer);
    state.confirm.mockReturnValueOnce(false);
    await act(async () => { await findButton(renderer, 'Salvar Monitores').props.onClick(); });
    expect(state.create).not.toHaveBeenCalled();
    await act(async () => { await findButton(renderer, 'Salvar Monitores').props.onClick(); });
    const entries = state.create.mock.calls.filter(([entity]) => entity === 'MonitorHistory').map(([, data]) => data);
    expect(entries.map((entry) => entry.course)).toEqual(['tcc', 'psicanalise']);
    expect(new Set(entries.map((entry) => entry.batch_id)).size).toBe(1);
    expect(state.create.mock.calls.filter(([entity]) => entity === 'Announcement')).toHaveLength(2);
    expect(state.create.mock.calls.filter(([entity]) => entity === 'Achievement')).toHaveLength(2);
    expect(state.remove).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('Dashboard informa falha parcial sem dizer que o lote foi concluído', async () => {
    const { renderer, client } = await mount(Dashboard);
    await selectAna(renderer);
    state.create.mockImplementationOnce(async (entity, data) => ({ record: { id: 'saved', ...data } }))
      .mockRejectedValueOnce(new Error('aviso indisponível'));
    await act(async () => { await findButton(renderer, 'Salvar Monitores').props.onClick(); });
    expect(state.toast.error).toHaveBeenCalledWith(expect.stringContaining('Confira os registros salvos'));
    expect(state.toast.success).not.toHaveBeenCalledWith(expect.stringContaining('Monitores salvos'));
    expect(state.remove).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('Dashboard impede seleção quando uma fonte do ranking falha', async () => {
    state.entities.LessonProgress = mockEntity([]);
    state.entities.LessonProgress.list.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount(Dashboard);
    expect(text(renderer.root)).toContain('Não foi possível carregar todos os dados do ranking');
    expect(findButton(renderer, 'Selecionar Monitores').props.disabled).toBe(true);
    expect(state.create).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('não seleciona monitores com ajuste manual ambíguo em múltiplos cursos', async () => {
    state.entities.StudentProfile = mockEntity([{ id: 'legacy', student_email: 'ana@example.com', participacoes_manual_ativa: true, participacoes_manual: 12 }]);
    const dashboard = await mount(Dashboard);
    expect(text(dashboard.renderer.root)).toContain('ajustes manuais conflitantes ou sem atribuição segura');
    expect(findButton(dashboard.renderer, 'Selecionar Monitores').props.disabled).toBe(true);
    await close(dashboard.renderer, dashboard.client);
    const monitors = await mount(Monitores);
    expect(text(monitors.renderer.root)).toContain('ajustes manuais conflitantes ou sem atribuição segura');
    expect(findButton(monitors.renderer, 'Definir Monitores').props.disabled).toBe(true);
    expect(state.create).not.toHaveBeenCalled();
    await close(monitors.renderer, monitors.client);
  });

  it('Monitores confirma a substituição e registra um lote para cada curso', async () => {
    const { renderer, client } = await mount(Monitores);
    state.confirm.mockReturnValueOnce(false);
    await act(async () => { await findButton(renderer, 'Definir Monitores').props.onClick(); });
    expect(state.create).not.toHaveBeenCalled();
    await act(async () => { await findButton(renderer, 'Definir Monitores').props.onClick(); });
    const entries = state.create.mock.calls.filter(([entity]) => entity === 'MonitorHistory').map(([, data]) => data);
    expect(entries.map((entry) => entry.course)).toEqual(['tcc', 'psicanalise']);
    expect(new Set(entries.map((entry) => entry.batch_id)).size).toBe(1);
    expect(state.remove).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('Monitores bloqueia a definição quando uma fonte do ranking falha', async () => {
    state.entities.LessonProgress = mockEntity([]);
    state.entities.LessonProgress.list.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount(Monitores);
    expect(text(renderer.root)).toContain('Não foi possível carregar todos os dados');
    expect(findButton(renderer, 'Definir Monitores').props.disabled).toBe(true);
    expect(state.create).not.toHaveBeenCalled();
    await close(renderer, client);
  });

  it('Monitores avisa sobre possível lote parcialmente salvo', async () => {
    const { renderer, client } = await mount(Monitores);
    state.create.mockImplementationOnce(async (entity, data) => ({ record: { id: 'saved', ...data } }))
      .mockRejectedValueOnce(new Error('segunda turma indisponível'));
    await act(async () => { await findButton(renderer, 'Definir Monitores').props.onClick(); });
    expect(state.toast.error).toHaveBeenCalledWith(expect.stringContaining('Confira o histórico'));
    expect(state.toast.success).not.toHaveBeenCalledWith(expect.stringContaining('Novo lote'));
    expect(state.remove).not.toHaveBeenCalled();
    await close(renderer, client);
  });
});
