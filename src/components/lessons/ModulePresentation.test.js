import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ publish: vi.fn(async () => ({ data: { success: true } })) }));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: mocks.publish } } }));
vi.mock('canvas-confetti', () => ({ default: vi.fn() }));
vi.mock('./LessonSummaryField', () => ({ default: () => null }));
vi.mock('react-router-dom', async () => {
  const React = await import('react');
  return {
    useLocation: () => ({ pathname: '/student/lessons' }),
    Link: ({ children, ...props }) => React.createElement('a', props, children),
  };
});

import ModuleBlock from './ModuleBlock.jsx';
import ModuleCompletionCelebration from './ModuleCompletionCelebration.jsx';

describe('módulos e celebração de aulas', () => {
  it('mostra o título do curso e a duração cadastrada, mantendo o tema legado de TC', () => {
    const baseProps = {
      moduleIndex: 0,
      lessons: [{ id: 'aula', title: 'Aula de Psicanálise', lesson_type: 'video_external', duration: '00:27:32' }],
      isTeacher: true, progresses: [], studentIdentifiers: [], moduleCompletions: new Set(),
      summaryDraft: {}, defaultOpen: true,
    };
    const psi = TestRenderer.create(React.createElement(ModuleBlock, { ...baseProps, moduleLabel: 'Origens e fundamentos da psicanálise' }));
    const renderedPsi = JSON.stringify(psi.toJSON());
    expect(renderedPsi).toContain('Origens e fundamentos da psicanálise');
    expect(renderedPsi).toContain('00:27:32');
    expect(renderedPsi).not.toContain('Fundamentos da Terapia Comportamental');
    psi.unmount();

    const tc = TestRenderer.create(React.createElement(ModuleBlock, { ...baseProps, moduleLabel: null }));
    expect(JSON.stringify(tc.toJSON())).toContain('Fundamentos da Terapia Comportamental');
    tc.unmount();
  });

  it('compartilha o título e curso exibidos, mesmo quando a sessão indica outro curso', async () => {
    mocks.publish.mockClear();
    let renderer;
    await act(async () => {
      renderer = TestRenderer.create(React.createElement(ModuleCompletionCelebration, {
        module: { index: 0, name: 'Origens e fundamentos da psicanálise' },
        course: 'psicanalise',
        session: { email: 'aluna@example.com', code: 'PSI-1234', course: 'tcc' },
        onClose: vi.fn(),
      }));
    });
    const initial = JSON.stringify(renderer.toJSON());
    expect(initial).toContain('Origens e fundamentos da psicanálise');
    expect(initial).not.toContain('Fundamentos da Terapia Comportamental');
    const shareButton = renderer.root.findAllByType('button')[0];
    await act(async () => { await shareButton.props.onClick(); });
    expect(mocks.publish).toHaveBeenCalledWith('manageOvercomingWall', expect.objectContaining({
      course: 'psicanalise',
      title: 'Origens e fundamentos da psicanálise',
      source_id: 'module:psicanalise:0',
    }));
    expect(JSON.stringify(renderer.toJSON())).toContain('Publicado no mural!');
    await act(async () => { renderer.unmount(); });
  });
});
