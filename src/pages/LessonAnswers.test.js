import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ update: vi.fn(), invalidate: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock('react-router-dom', () => ({ useOutletContext: () => ({ user: { role: 'admin', course: 'tcc' } }) }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: state.invalidate }),
  useQuery: ({ queryKey }) => ({
    data: queryKey[0] === 'lesson-answers-lessons'
      ? [{ id: 'lesson-1', title: 'Aula teste', order: 1 }]
      : [{ id: 'progress-1', lesson_id: 'lesson-1', student_email: 'ana@example.com', summary: 'Resumo de teste', watched: false }],
    isLoading: false,
  }),
  useMutation: ({ mutationFn, onSuccess, onError }) => ({
    isPending: false,
    mutate: async () => {
      try {
        await mutationFn();
        await onSuccess?.();
      } catch (error) {
        onError?.(error);
      }
    },
  }),
}));
vi.mock('@/api/base44Client', () => ({ base44: { entities: {} } }));
vi.mock('@/lib/adminApi', () => ({ adminApi: { update: state.update } }));
vi.mock('sonner', () => ({ toast: { success: state.success, error: state.error } }));
vi.mock('@/components/ui/button', async () => {
  const React = await import('react');
  return { Button: (props) => React.createElement('button', props, props.children) };
});
vi.mock('@/components/ui/input', async () => {
  const React = await import('react');
  return { Input: (props) => React.createElement('input', props) };
});

import LessonAnswers from './LessonAnswers.jsx';

function textOf(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return (node?.children || []).map(textOf).join('');
}

beforeEach(() => {
  vi.clearAllMocks();
  state.update.mockResolvedValue({ success: true });
  vi.stubGlobal('window', { location: { search: '' }, history: { back: vi.fn() } });
});
afterEach(() => vi.unstubAllGlobals());

describe('confirmação de participação em aulas', () => {
  it('não promete salvar observação e confirma somente o progresso', async () => {
    /** @type {TestRenderer.ReactTestRenderer} */
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(LessonAnswers)); });
    const text = textOf(renderer.root);
    expect(text).toContain('Esta tela ainda não salva nem envia observações pedagógicas.');
    expect(text).not.toContain('feedbacks sugeridos');
    expect(renderer.root.findAllByType('textarea')).toHaveLength(0);
    const confirm = renderer.root.findAllByType('button').find((button) => textOf(button).includes('Confirmar participação'));
    await act(async () => { await confirm.props.onClick(); });
    expect(state.update).toHaveBeenCalledOnce();
    expect(state.update).toHaveBeenCalledWith('LessonProgress', 'progress-1', { watched: true });
    expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ['lesson-answers-progress'] });
    expect(state.success).toHaveBeenCalledWith('Participação validada para o aluno.');
    expect(state.error).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
  });
});
