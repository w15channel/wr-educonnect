import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  session: null,
  routeCourse: null,
  records: {},
  failCreateAt: null,
  createAttempts: 0,
  invalidate: vi.fn(),
  toastSuccess: vi.fn(),
  toastInfo: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useOutletContext: () => ({ user: state.session }),
  useNavigate: () => vi.fn(),
}));
vi.mock('@/hooks/useCourseFilteredEmails', () => ({ default: () => ({ course: state.routeCourse }) }));
vi.mock('@/hooks/useApostilaModuleUnlocks', () => ({ default: () => ({ moduleUnlocked: Array(10).fill(true) }) }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useQuery: ({ queryKey }) => ({
    data: queryKey[0] === 'lessons' ? (state.records[queryKey[1]] || []) : [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: vi.fn() }, entities: {} } }));
vi.mock('@/lib/adminApi', () => ({
  adminApi: {
    list: vi.fn(async (_entity, options) => [...(state.records[options.filter.course] || [])]),
    create: vi.fn(async (_entity, payload) => {
      state.createAttempts += 1;
      if (state.createAttempts === state.failCreateAt) throw new Error('falha simulada');
      state.records[payload.course].push({ ...payload, id: `created-${state.createAttempts}` });
      return { success: true };
    }),
    update: vi.fn(async () => ({ success: true })),
    delete: vi.fn(),
  },
}));
vi.mock('sonner', () => ({ toast: { success: state.toastSuccess, info: state.toastInfo, error: state.toastError } }));
vi.mock('@hello-pangea/dnd', () => ({ DragDropContext: () => null, Droppable: () => null, Draggable: () => null }));
vi.mock('@/components/video/VideoPlayer', () => ({ default: () => null }));
vi.mock('@/components/shared/ParticipationCelebration', () => ({ default: () => null }));
vi.mock('@/components/lessons/ModuleBlock', async () => {
  const React = await import('react');
  return { default: (props) => React.createElement('mock-module', {
    moduleIndex: props.moduleIndex,
    label: props.moduleLabel,
    completed: [...props.moduleCompletions],
    onComplete: () => props.onCompleteModule(props.moduleIndex),
  }) };
});
vi.mock('@/components/lessons/ModuleCompletionCelebration', async () => {
  const React = await import('react');
  return { default: (props) => React.createElement('mock-celebration', { course: props.course, name: props.module.name }) };
});
vi.mock('@/components/ui/button', async () => {
  const React = await import('react');
  return { Button: (props) => React.createElement('button', props, props.children) };
});
vi.mock('@/components/ui/input', async () => {
  const React = await import('react');
  return { Input: (props) => React.createElement('input', props) };
});
vi.mock('@/components/ui/textarea', async () => {
  const React = await import('react');
  return { Textarea: (props) => React.createElement('textarea', props) };
});
vi.mock('@/components/ui/dialog', async () => {
  const React = await import('react');
  const Context = React.createContext({});
  return {
    Dialog: ({ open, onOpenChange, children }) => React.createElement(Context.Provider, { value: { open, onOpenChange } }, children),
    DialogTrigger: ({ children }) => {
      const { onOpenChange } = React.useContext(Context);
      return React.cloneElement(children, { onClick: () => onOpenChange(true) });
    },
    DialogContent: ({ children }) => React.useContext(Context).open ? React.createElement('dialog-content', null, children) : null,
    DialogHeader: ({ children }) => React.createElement('div', null, children),
    DialogTitle: ({ children }) => React.createElement('h2', null, children),
  };
});
vi.mock('@/components/ui/select', async () => {
  const React = await import('react');
  return {
    Select: ({ children, value, onValueChange }) => React.createElement('select', { value, onChange: (e) => onValueChange(e.target.value) }, children),
    SelectTrigger: () => null,
    SelectValue: () => null,
    SelectContent: ({ children }) => children,
    SelectItem: ({ children, value }) => React.createElement('option', { value }, children),
  };
});

import Lessons from './Lessons.jsx';
import { adminApi } from '@/lib/adminApi';
import { ALL_CURATED_VIDEO_LESSONS, PSYCHOANALYSIS_VIDEO_LESSONS } from '@/lib/lessonVideos';
import { moduleCompletionStorageKey } from '@/lib/lessonCoursePresentation';

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

function nodeText(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return (node?.children || []).map(nodeText).join('');
}

function buttonWithText(root, text) {
  return root.findAllByType('button').find((button) => nodeText(button).includes(text));
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = { email: 'admin@example.com', code: 'EDU-1234', course: 'tcc', role: 'admin' };
  state.routeCourse = 'psicanalise';
  state.records = { tcc: [], psicanalise: [], sexologia: [], 'aconselhamento-familiar': [] };
  state.createAttempts = 0;
  state.failCreateAt = null;
  vi.stubGlobal('localStorage', storage());
  vi.stubGlobal('window', { location: { search: '' }, confirm: vi.fn(() => true) });
});

afterEach(() => vi.unstubAllGlobals());

describe('tela Aulas: curso ativo e importação', () => {
  it('usa o curso da rota e o formulário oferece somente sua apostila', async () => {
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    expect(JSON.stringify(renderer.toJSON())).toContain('Aulas de Curso Profissionalizante de Método Psicanalítico');
    expect(buttonWithText(renderer.root, 'Importar vídeos').props.disabled).toBe(false);

    await act(async () => { buttonWithText(renderer.root, 'Nova Aula').props.onClick(); });
    const selects = renderer.root.findAllByType('select');
    const options = renderer.root.findAllByType('option');
    expect(options.some((option) => option.props.value === 'psicanalise-mod1::psicanalise-aula1')).toBe(true);
    expect(options.some((option) => option.props.value === 'mod1::mod1-a1')).toBe(false);
    await act(async () => {
      selects[1].props.onChange({ target: { value: 'psicanalise-mod1::psicanalise-aula1' } });
    });
    expect(renderer.root.findAllByType('input')[0].props.value).toBe('Aula 1 — O surgimento da psicanálise');

    // Alterar curso desmonta o formulário anterior e não leva edições para TC.
    state.routeCourse = 'tcc';
    await act(async () => { renderer.update(React.createElement(Lessons)); });
    expect(JSON.stringify(renderer.toJSON())).toContain('Aulas de Curso Profissionalizante de Terapia Comportamental');
    expect(renderer.root.findAllByType('select')).toHaveLength(0);
    await act(async () => { buttonWithText(renderer.root, 'Nova Aula').props.onClick(); });
    expect(renderer.root.findAllByType('option').some((option) => option.props.value === 'mod1::mod1-a1')).toBe(true);
    renderer.unmount();
  });

  it('cria apenas aulas de Psicanálise e nova execução não sobrescreve edições', async () => {
    const first = PSYCHOANALYSIS_VIDEO_LESSONS[0];
    state.records.psicanalise.push({ ...first, id: 'editada', course: 'psicanalise', title: 'Minha aula', video_url: 'https://www.youtube.com/watch?v=xxxxxxxxxxx', order: 4, is_hidden: true });
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    await act(async () => { await buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    expect(adminApi.list).toHaveBeenCalledWith('RecordedLesson', expect.objectContaining({ filter: { course: 'psicanalise' } }));
    expect(adminApi.create).toHaveBeenCalledTimes(49);
    expect(adminApi.update).not.toHaveBeenCalled();
    expect(state.records.tcc).toEqual([]);
    expect(state.records.psicanalise[0]).toEqual(expect.objectContaining({ title: 'Minha aula', is_hidden: true, video_url: 'https://www.youtube.com/watch?v=xxxxxxxxxxx' }));
    expect(state.records.psicanalise.slice(1).every((record) => record.course === 'psicanalise' && record.duration.startsWith('00:'))).toBe(true);
    await act(async () => { await buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    expect(adminApi.create).toHaveBeenCalledTimes(49);
    expect(state.toastInfo).toHaveBeenCalled();
    renderer.unmount();
  });

  it('avisa sobre aulas de TC anteriormente gravadas em Psicanálise sem alterá-las', async () => {
    const legacy = { ...ALL_CURATED_VIDEO_LESSONS[0], course: 'psicanalise', id: 'tc-no-curso-psi', order: 1 };
    state.records.psicanalise.push(legacy);
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    expect(JSON.stringify(renderer.toJSON())).toContain('Existem aulas vinculadas à apostila de TC neste curso');
    await act(async () => { await buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    expect(window.confirm.mock.calls[0][0]).toContain('1 aula(s) antiga(s) vinculada(s) a TC');
    expect(state.records.psicanalise).toHaveLength(51);
    expect(state.records.psicanalise[0]).toEqual(legacy);
    expect(adminApi.update).not.toHaveBeenCalled();
    renderer.unmount();
  });

  it('refaz a leitura após erro parcial e importa apenas o restante', async () => {
    state.failCreateAt = 4;
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    await act(async () => { await buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    expect(state.records.psicanalise).toHaveLength(3);
    expect(state.toastError).toHaveBeenCalled();
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['lessons', 'psicanalise'] });
    state.failCreateAt = null;
    await act(async () => { await buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    expect(state.records.psicanalise).toHaveLength(50);
    expect(new Set(state.records.psicanalise.map((record) => record.apostila_lesson_id)).size).toBe(50);
    expect(adminApi.list).toHaveBeenCalledTimes(2);
    renderer.unmount();
  });

  it('não confirma nem inicia importação se o administrador trocar de curso durante a consulta', async () => {
    let resolveList;
    adminApi.list.mockImplementationOnce(() => new Promise((resolve) => { resolveList = resolve; }));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    let pending;
    act(() => { pending = buttonWithText(renderer.root, 'Importar vídeos').props.onClick(); });
    state.routeCourse = 'tcc';
    await act(async () => { renderer.update(React.createElement(Lessons)); });
    await act(async () => { resolveList([]); await pending; });
    expect(window.confirm).not.toHaveBeenCalled();
    expect(adminApi.create).not.toHaveBeenCalled();
    expect(adminApi.update).not.toHaveBeenCalled();
    renderer.unmount();
  });

  it('impede importação em curso sem seed', async () => {
    state.routeCourse = 'sexologia';
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    const button = buttonWithText(renderer.root, 'Importar vídeos');
    expect(button.props.disabled).toBe(true);
    // A própria ação também possui guarda, mesmo se chamada diretamente.
    await act(async () => { await button.props.onClick(); });
    expect(adminApi.list).not.toHaveBeenCalled();
    expect(adminApi.create).not.toHaveBeenCalled();
    renderer.unmount();
  });

  it('restaura conclusões locais ao trocar de curso ou usuário', async () => {
    state.session = { email: 'aluna@example.com', code: 'PSI-1234', course: 'tcc', role: 'student' };
    state.records.psicanalise = [{ id: 'psi-1', course: 'psicanalise', module_number: 1, title: 'Aula Psi' }];
    state.records.tcc = [{ id: 'tc-1', course: 'tcc', module_number: 1, title: 'Aula TC' }];
    const psiKey = moduleCompletionStorageKey(state.session.email, 'psicanalise');
    const tcKey = moduleCompletionStorageKey(state.session.email, 'tcc');
    localStorage.setItem(psiKey, '[1]');
    localStorage.setItem(tcKey, '[0]');
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Lessons)); });
    let module = renderer.root.findByType('mock-module');
    expect(module.props.label).toBe('Origens e fundamentos da psicanálise');
    expect(module.props.completed).toEqual([1]);
    await act(async () => { module.props.onComplete(); });
    expect(JSON.parse(localStorage.getItem(psiKey))).toEqual([1, 0]);
    expect(renderer.root.findByType('mock-celebration').props).toEqual(expect.objectContaining({ course: 'psicanalise', name: 'Origens e fundamentos da psicanálise' }));

    state.routeCourse = 'tcc';
    await act(async () => { renderer.update(React.createElement(Lessons)); });
    module = renderer.root.findByType('mock-module');
    expect(module.props.label).toBeNull();
    expect(module.props.completed).toEqual([0]);
    expect(renderer.root.findAllByType('mock-celebration')).toHaveLength(0);

    state.routeCourse = 'psicanalise';
    state.session = { ...state.session, email: 'outra@example.com', code: 'PSI-5678' };
    await act(async () => { renderer.update(React.createElement(Lessons)); });
    expect(renderer.root.findByType('mock-module').props.completed).toEqual([]);
    renderer.unmount();
  });
});
