import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  invoke: vi.fn(),
  invalidate: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useOutletContext: () => ({ user: { role: 'admin', email: 'admin@example.com' } }),
  useNavigate: () => vi.fn(),
}));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: ({ queryKey }) => ({
    data: queryKey[0] === 'tuitions'
      ? [{ id: 't1', student_email: 'ana@example.com', student_name: 'Ana', month_ref: '2026-08', status: 'paid', paid_amount: 15 }]
      : [{ id: 'c1', student_email: 'ana@example.com', student_name: 'Ana', is_active: true }],
    isLoading: false,
  }),
  useMutation: ({ mutationFn, onSuccess, onError }) => ({
    isPending: false,
    mutate: async (value) => {
      try {
        const result = await mutationFn(value);
        await onSuccess?.(result);
      } catch (error) {
        onError?.(error);
      }
    },
  }),
}));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: state.invoke }, entities: {} } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/components/tuitions/ReceiptImageDialog', () => ({ default: () => null }));
vi.mock('@/components/tuitions/TuitionPlanCard', () => ({ default: () => null }));
vi.mock('@/components/ui/button', async () => {
  const React = await import('react');
  return { Button: (props) => React.createElement('button', props, props.children) };
});
vi.mock('@/components/ui/input', async () => {
  const React = await import('react');
  return { Input: (props) => React.createElement('input', props) };
});
vi.mock('@/components/ui/select', async () => {
  const React = await import('react');
  return {
    Select: ({ children }) => React.createElement('div', null, children),
    SelectTrigger: ({ children }) => React.createElement('div', null, children),
    SelectValue: () => null,
    SelectContent: () => null,
    SelectItem: () => null,
  };
});
vi.mock('@/components/ui/dialog', async () => {
  const React = await import('react');
  const Context = React.createContext({ open: false });
  return {
    Dialog: ({ open, children }) => React.createElement(Context.Provider, { value: { open } }, children),
    DialogTrigger: ({ children }) => children,
    DialogContent: ({ children }) => React.useContext(Context).open ? React.createElement('div', null, children) : null,
    DialogHeader: ({ children }) => React.createElement('div', null, children),
    DialogTitle: ({ children }) => React.createElement('h2', null, children),
  };
});

import Tuitions from './Tuitions.jsx';

function textOf(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return (node?.children || []).map(textOf).join('');
}

function button(root, text) {
  return root.findAllByType('button').find((item) => textOf(item).includes(text));
}

beforeEach(() => {
  vi.clearAllMocks();
  state.invoke.mockResolvedValue({ data: { success: true, duplicate: false } });
});

describe('proteção da tela de mensalidades', () => {
  it('não oferece remoção global e mantém a concessão individual de diamante', async () => {
    /** @type {TestRenderer.ReactTestRenderer} */
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(Tuitions)); });
    expect(button(renderer.root, 'Remover todos os diamantes')).toBeUndefined();
    await act(async () => { button(renderer.root, 'Atribuir Diamante').props.onClick(); });
    await act(async () => { await button(renderer.root, 'Confirmar Diamante').props.onClick(); });
    expect(state.invoke).toHaveBeenCalledOnce();
    expect(state.invoke).toHaveBeenCalledWith('manageOvercomingWall', {
      action: 'adminGrantContributionAward', tuition_id: 't1', admin_email: 'admin@example.com',
    });
    await act(async () => { renderer.unmount(); });
  });
});
