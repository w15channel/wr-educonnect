import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({
  entities: {}, invoke: vi.fn(), confirm: vi.fn(), selectedId: 'tc', toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(), useLocation: () => ({ pathname: '/adm/students' }),
  useParams: () => ({ id: state.selectedId }), useOutletContext: () => ({ user: { role: 'admin', course: 'tcc' } }),
}));
vi.mock('@/hooks/useCourseFilteredEmails', () => ({ default: (session) => ({ course: session?.course }) }));
vi.mock('@/api/base44Client', () => ({ base44: {
  entities: new Proxy({}, { get: (_, name) => state.entities[name] }),
  functions: { invoke: state.invoke },
} }));
vi.mock('sonner', () => ({ toast: state.toast }));
vi.mock('@/components/admin/StudentQuickEdit', () => ({ default: () => null }));
vi.mock('@/components/ui/button', () => ({ Button: ({ children, ...props }) => React.createElement('button', props, children) }));
vi.mock('@/components/ui/input', () => ({ Input: (props) => React.createElement('input', props) }));
vi.mock('@/components/ui/dialog', () => ({
  Dialog: () => null, DialogContent: () => null, DialogHeader: () => null, DialogTitle: () => null, DialogFooter: () => null,
}));
vi.mock('@/components/ui/select', () => ({
  Select: ({ children }) => React.createElement('div', null, children),
  SelectContent: ({ children }) => React.createElement('div', null, children),
  SelectItem: ({ children }) => React.createElement('span', null, children),
  SelectTrigger: ({ children }) => React.createElement('div', null, children),
  SelectValue: () => null,
}));

import Students from './Students.jsx';
import StudentDetail from './StudentDetail.jsx';
import { queryClientInstance } from '@/lib/query-client';
const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
async function mount(Component = Students) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(Component))); });
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
  return { renderer, client };
}
async function close(renderer, client) {
  await act(async () => renderer.unmount());
  client.clear();
}

beforeEach(() => {
  vi.clearAllMocks();
  state.selectedId = 'tc';
  const codes = [
    { id: 'tc', code: 'EDU-001', student_email: 'ana@example.com', student_name: 'Ana', course: 'tcc' },
    { id: 'psi', code: 'PSI-001', student_email: 'ana@example.com', student_name: 'Ana', course: 'psicanalise' },
  ];
  state.entities = {
    AccessCode: { ...mockEntity(codes), get: vi.fn(async (id) => codes.find((code) => code.id === id)), delete: vi.fn().mockResolvedValue({}) },
    RecordedLesson: mockEntity([{ id: 'video-tc' }, { id: 'video-psi', course: 'psicanalise' }]),
    Podcast: mockEntity([]), Task: mockEntity([{ id: 'task-psi', course: 'psicanalise' }]),
    LessonProgress: mockEntity([{ id: 'p1', student_email: 'ana@example.com', lesson_id: 'video-tc', watched: true },
      { id: 'p2', student_email: 'ana@example.com', lesson_id: 'video-psi', watched: true }]),
    TaskSubmission: mockEntity([{ id: 's', student_email: 'ana@example.com', task_id: 'task-psi' }]),
    Tuition: mockEntity([]), StudentProfile: mockEntity([]),
  };
  state.confirm.mockReturnValue(true);
  vi.stubGlobal('confirm', state.confirm);
});
afterEach(() => vi.unstubAllGlobals());

describe('gestão de alunos por matrícula', () => {
  it('apresenta atividades por curso e remove somente o código selecionado', async () => {
    const { renderer, client } = await mount();
    const rows = renderer.root.findAllByType('tr');
    const tcRow = rows.find((row) => text(row).includes('EDU-001'));
    const psiRow = rows.find((row) => text(row).includes('PSI-001'));
    expect(text(tcRow)).toContain('Turma: Terapia TC');
    expect(text(tcRow)).toContain('1 ativ.');
    expect(text(psiRow)).toContain('Turma: Psicanálise');
    expect(text(psiRow)).toContain('2 ativ.');
    const remove = psiRow.findAllByType('button').find((button) => text(button).includes('Remover'));
    await act(async () => { remove.props.onClick(); });
    expect(state.confirm).toHaveBeenCalledWith(expect.stringContaining('demais matrículas'));
    expect(state.entities.AccessCode.delete).toHaveBeenCalledWith('psi');
    expect(state.invoke).not.toHaveBeenCalled();
    expect(state.toast.success).toHaveBeenCalledWith(expect.stringContaining('histórico'));
    await close(renderer, client);
  });

  it('no detalhe administrativo conta tarefas únicas pelo curso da matrícula e pela atividade pai', async () => {
    state.selectedId = 'psi';
    state.entities.Task = mockEntity([{ id: 'task-tc', course: 'tcc' }, { id: 'task-psi', course: 'psicanalise' }]);
    state.entities.TaskSubmission = mockEntity([
      { id: 'tc', student_email: 'ANA@example.com', task_id: 'task-tc', course: 'psicanalise' },
      { id: 'psi', student_email: 'ana@example.com', task_id: 'task-psi', course: 'tcc' },
      { id: 'duplicate', student_email: ' ana@example.com ', task_id: 'task-psi' },
      { id: 'orphan', student_email: 'ana@example.com', task_id: 'missing' },
    ]);
    const { renderer, client } = await mount(StudentDetail);
    const label = renderer.root.findAllByType('p').find((node) => text(node).includes('Tarefas Entregues nesta matrícula'));
    expect(text(label.parent.findAllByType('p')[0])).toBe('1');
    expect(state.entities.AccessCode.get).toHaveBeenCalledWith('psi');
    await close(renderer, client);
  });

  it('não mostra a matrícula anterior enquanto o próximo detalhe carrega', async () => {
    let finishPsi;
    const psi = new Promise((resolve) => { finishPsi = resolve; });
    const originalGet = state.entities.AccessCode.get.getMockImplementation();
    state.entities.AccessCode.get.mockImplementation((id) => id === 'psi' ? psi : originalGet(id));
    const defaults = queryClientInstance.getDefaultOptions().queries;
    const client = new QueryClient({ defaultOptions: { queries: { ...defaults, retry: false, gcTime: Infinity } } });
    const view = () => React.createElement(QueryClientProvider, { client }, React.createElement(StudentDetail));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(view()); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
    expect(text(renderer.root)).toContain('EDU-001');
    state.selectedId = 'psi';
    await act(async () => { renderer.update(view()); });
    expect(text(renderer.root)).toContain('Carregando matrícula');
    expect(text(renderer.root)).not.toContain('EDU-001');
    await act(async () => { finishPsi({ id: 'psi', code: 'PSI-001', student_email: 'ana@example.com', course: 'psicanalise' }); });
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
    expect(text(renderer.root)).toContain('PSI-001');
    await close(renderer, client);
  });

  it('distingue falha de carregamento de matrícula inexistente', async () => {
    state.entities.AccessCode.get.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount(StudentDetail);
    expect(text(renderer.root)).toContain('Não foi possível carregar a matrícula.');
    expect(text(renderer.root)).not.toContain('Aluno não encontrado.');
    await close(renderer, client);
  });

  it('apresenta mensalidades por e-mail sem atribuí-las ao curso e não mistura registros sem e-mail', async () => {
    state.entities.Tuition = mockEntity([
      { id: 'one', student_email: ' ANA@example.com ', month_ref: '2026-11', amount: 100, status: 'paid' },
      { id: 'orphan', month_ref: '2020-01', amount: 999, status: 'paid' },
    ]);
    const { renderer, client } = await mount(StudentDetail);
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
    expect(text(renderer.root)).toContain('curso da mensalidade não está identificado');
    expect(text(renderer.root)).toContain('R$ 100.00');
    expect(text(renderer.root)).not.toContain('R$ 999.00');
    expect(state.entities.Tuition.list).toHaveBeenCalledWith('-month_ref', 500, 0);
    await close(renderer, client);

    state.entities.AccessCode.get.mockResolvedValue({ id: 'tc', code: 'SEM-EMAIL', student_name: 'Sem email' });
    state.entities.StudentProfile = mockEntity([{ id: 'orphan-profile', bio: 'Perfil sem vínculo' }]);
    state.entities.Tuition.list.mockClear();
    const second = await mount(StudentDetail);
    expect(text(second.renderer.root)).toContain('Matrícula sem e-mail');
    expect(text(second.renderer.root)).not.toContain('Perfil sem vínculo');
    expect(text(second.renderer.root)).not.toContain('R$ 999.00');
    expect(state.entities.Tuition.list).not.toHaveBeenCalled();
    await close(second.renderer, second.client);
  });

  it('mostra falha de mensalidades em vez de uma lista vazia', async () => {
    state.entities.Tuition.list.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount(StudentDetail);
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
    expect(text(renderer.root)).toContain('Não foi possível carregar as mensalidades.');
    expect(text(renderer.root)).not.toContain('Nenhuma mensalidade lançada');
    await close(renderer, client);
  });

  it('no detalhe não apresenta zero quando a origem das tarefas falha', async () => {
    state.entities.Task.list.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount(StudentDetail);
    expect(text(renderer.root)).toContain('Não foi possível carregar as atividades.');
    const label = renderer.root.findAllByType('p').find((node) => text(node).includes('Tarefas Entregues nesta matrícula'));
    expect(text(label.parent.findAllByType('p')[0])).toBe('—');
    await close(renderer, client);
  });

  it('não mostra zero como resultado quando uma fonte de atividades falha', async () => {
    state.entities.Task.list.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('Não foi possível carregar as atividades por curso');
    const row = renderer.root.findAllByType('tr').find((item) => text(item).includes('PSI-001'));
    expect(text(row)).not.toContain('0 ativ.');
    await close(renderer, client);
  });
});
