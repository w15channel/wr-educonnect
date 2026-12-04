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
      lessons: [{ id: 'aula', title: 'Aula de Psicanálise', lesson_type: 'video_external', video_url: 'https://youtu.be/xxxxxxxxxxx', duration: '00:27:32' }],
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

  it('informa ausência de vídeo sem abrir player vazio nem mudar a regra de conclusão', () => {
    const setSelectedVideo = vi.fn();
    const onToggleWatched = vi.fn();
    const pending = { id: 'aula', title: 'Aula de TC', lesson_type: 'video_external', video_url: '', thumbnail_url: 'https://exemplo.com/capa.jpg', duration: '00:27:32' };
    const baseProps = {
      moduleIndex: 1, lessons: [pending], isTeacher: false, studentIdentifiers: ['aluna@example.com'],
      moduleCompletions: new Set(), globalOffset: 5, defaultOpen: true,
      summaryDraft: { aula: 'x'.repeat(1000) }, setSelectedVideo, onToggleWatched,
    };
    const incomplete = TestRenderer.create(React.createElement(ModuleBlock, { ...baseProps, progresses: [] }));
    const rendered = JSON.stringify(incomplete.toJSON());
    expect(rendered).toContain('Vídeo em preparação');
    expect(rendered).not.toContain('capa.jpg');
    expect(rendered).not.toContain('00:27:32');
    const thumb = incomplete.root.findAll((node) => node.type === 'div' && node.props.onClick && node.props.className?.includes('cursor-default'))[0];
    act(() => { thumb.props.onClick(); });
    expect(setSelectedVideo).not.toHaveBeenCalled();
    const completion = incomplete.root.findAllByType('button').find((button) => (
      button.findAllByType('span').some((span) => span.children.join('') === 'Concluir')
    ));
    expect(completion.props.disabled).toBe(false);
    act(() => { completion.props.onClick(); });
    expect(onToggleWatched).toHaveBeenCalledWith('aula');
    incomplete.unmount();

    const completed = TestRenderer.create(React.createElement(ModuleBlock, {
      ...baseProps, progresses: [{ lesson_id: 'aula', student_email: 'aluna@example.com', watched: true }],
    }));
    expect(JSON.stringify(completed.toJSON())).toContain('Concluída');
    completed.unmount();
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
