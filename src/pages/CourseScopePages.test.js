import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ session: null, entities: {}, location: '/adm/dashboard' }));

vi.mock('react-router-dom', () => ({
  useOutletContext: () => ({ user: state.session, isAdmin: true }),
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: state.location, search: '' }),
}));
vi.mock('@/api/base44Client', () => ({
  base44: {
    entities: new Proxy({}, { get: (_, key) => state.entities[key] }),
    functions: { invoke: vi.fn().mockResolvedValue({ data: { success: true } }) },
  },
  rawBase44Entities: {},
}));
vi.mock('@/lib/adminApi', () => ({ adminApi: { create: vi.fn(), update: vi.fn(), delete: vi.fn() } }));
vi.mock('@/lib/utils', () => ({ cn: (...values) => values.filter((value) => typeof value === 'string').join(' '), isIframe: false, linkifyText: (text) => text }));
vi.mock('@/hooks/useStudentRecords', () => ({ default: () => ({ data: [], isLoading: false }) }));
vi.mock('@/hooks/useApostilaModuleUnlocks', () => ({ default: () => ({ moduleUnlocked: Array(10).fill(true) }) }));
vi.mock('@/hooks/useModuleReleaseSchedule', () => ({ default: () => ({ schedule: [], isLoading: false, error: null }) }));
vi.mock('@/hooks/useCourseFilteredEmails', () => ({ default: () => ({ course: state.session?.course }) }));
vi.mock('../components/tasks/AIExamGenerator', () => ({ default: () => null }));
vi.mock('../components/exams/ExamEditor', () => ({ default: () => null }));
vi.mock('../components/exams/ExamSubmissionGrader', () => ({ default: () => null }));
vi.mock('../components/exams/AnnualExamGenerator', () => ({ default: () => null }));
vi.mock('../components/tasks/SubmissionsList', () => ({ default: () => null }));
vi.mock('@/components/podcast/NotebookPodcastPlayer', async () => {
  const React = await import('react');
  return { default: ({ podcast }) => React.createElement('div', null, podcast.title) };
});
vi.mock('@/components/shared/PostCard', async () => {
  const React = await import('react');
  return { default: ({ post }) => React.createElement('article', null, post.content) };
});
vi.mock('@/components/shared/ParticipationCelebration', () => ({ default: () => null }));
vi.mock('@/components/support/SupportTicketCard', async () => {
  const React = await import('react');
  return { default: ({ ticket }) => React.createElement('article', null, ticket.title) };
});

import Exams from './Exams.jsx';
import Tasks from './Tasks.jsx';
import Podcasts from './Podcasts.jsx';
import SalaDebates from './SalaDebates.jsx';
import Support from './Support.jsx';
import Calendar from './Calendar.jsx';
import { format } from 'date-fns';

function renderedText(renderer) {
  return JSON.stringify(renderer.toJSON());
}

async function settle() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
}

beforeEach(() => {
  state.session = { role: 'admin', email: 'admin@example.com', course: 'tcc' };
  state.entities = {
    Exam: mockEntity([{ id: 'exam-tc', title: 'PROVA TC UNICA', course: 'tcc' }, { id: 'exam-psi', title: 'PROVA PSI UNICA', course: 'psicanalise' }]),
    ExamSubmission: mockEntity([]),
    Task: mockEntity([{ id: 'task-tc', title: 'TAREFA TC UNICA', type: 'upload', course: 'tcc', deadline: format(new Date(), 'yyyy-MM-dd') }, { id: 'task-psi', title: 'TAREFA PSI UNICA', type: 'upload', course: 'psicanalise', deadline: format(new Date(), 'yyyy-MM-dd') }]),
    CalendarEvent: mockEntity([{ id: 'event', title: 'EVENTO GERAL UNICO', student_email: 'admin@example.com', date: format(new Date(), 'yyyy-MM-dd'), type: 'personal' }]),
    TaskSubmission: mockEntity([]),
    Podcast: mockEntity([{ id: 'pod-tc', title: 'PODCAST TC UNICO', course: 'tcc' }, { id: 'pod-psi', title: 'PODCAST PSI UNICO', course: 'psicanalise' }]),
    ForumPost: mockEntity([{ id: 'post-tc', content: 'DEBATE TC UNICO', course: 'tcc', space: 'debates' }, { id: 'post-psi', content: 'DEBATE PSI UNICO', course: 'psicanalise', space: 'debates' }]),
    ForumReply: mockEntity([]),
    SupportTicket: mockEntity([{ id: 'ticket-tc', title: 'CHAMADO TC UNICO', status: 'open', course: 'tcc' }, { id: 'ticket-psi', title: 'CHAMADO PSI UNICO', status: 'open', course: 'psicanalise' }]),
    AccessCode: mockEntity([]),
  };
  vi.stubGlobal('window', { location: { search: '' }, history: { back: vi.fn() }, setTimeout, clearTimeout });
});

afterEach(() => vi.unstubAllGlobals());

describe('telas acadêmicas na troca de curso do ADM', () => {
  const cases = [
    { name: 'provas', Component: Exams, entity: 'Exam', tc: 'PROVA TC UNICA', psi: 'PROVA PSI UNICA' },
    { name: 'tarefas', Component: Tasks, entity: 'Task', tc: 'TAREFA TC UNICA', psi: 'TAREFA PSI UNICA' },
    { name: 'podcasts', Component: Podcasts, entity: 'Podcast', tc: 'PODCAST TC UNICO', psi: 'PODCAST PSI UNICO' },
    { name: 'debates', Component: SalaDebates, entity: 'ForumPost', tc: 'DEBATE TC UNICO', psi: 'DEBATE PSI UNICO' },
  ];

  for (const { name, Component, entity, tc, psi } of cases) {
    it(`${name}: mostra somente o curso selecionado e não reutiliza a tela anterior`, async () => {
      const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
      const tree = () => React.createElement(QueryClientProvider, { client }, React.createElement(Component));
      let renderer;
      await act(async () => { renderer = TestRenderer.create(tree()); });
      await settle();
      expect(renderedText(renderer)).toContain(tc);
      expect(renderedText(renderer)).not.toContain(psi);
      expect(state.entities[entity].filter).toHaveBeenCalledWith(expect.objectContaining({ course: { $in: ['tcc', null, ''] } }), expect.any(String), expect.any(Number));

      state.session = { ...state.session, course: 'psicanalise' };
      await act(async () => { renderer.update(tree()); });
      await settle();
      expect(renderedText(renderer)).toContain(psi);
      expect(renderedText(renderer)).not.toContain(tc);
      expect(state.entities[entity].filter).toHaveBeenCalledWith(expect.objectContaining({ course: 'psicanalise' }), expect.any(String), expect.any(Number));
      await act(async () => { renderer.unmount(); });
      client.clear();
    });
  }

  it('calendário conserva eventos gerais, mas mostra somente prazos de tarefas do curso acessado', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const tree = () => React.createElement(QueryClientProvider, { client }, React.createElement(Calendar));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(tree()); });
    await settle();
    expect(renderedText(renderer)).toContain('EVENTO GERAL UNICO');
    expect(renderedText(renderer)).toContain('TAREFA TC UNICA');
    expect(renderedText(renderer)).not.toContain('TAREFA PSI UNICA');
    state.session = { ...state.session, course: 'psicanalise' };
    await act(async () => { renderer.update(tree()); });
    await settle();
    expect(renderedText(renderer)).toContain('EVENTO GERAL UNICO');
    expect(renderedText(renderer)).toContain('TAREFA PSI UNICA');
    expect(renderedText(renderer)).not.toContain('TAREFA TC UNICA');
    await act(async () => { renderer.unmount(); });
    client.clear();
  });

  it('suporte geral mostra chamados de todos os cursos independentemente do curso acessado', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const tree = () => React.createElement(QueryClientProvider, { client }, React.createElement(Support));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(tree()); });
    await settle();
    expect(renderedText(renderer)).toContain('CHAMADO TC UNICO');
    expect(renderedText(renderer)).toContain('CHAMADO PSI UNICO');

    state.session = { ...state.session, course: 'psicanalise' };
    await act(async () => { renderer.update(tree()); });
    await settle();
    expect(renderedText(renderer)).toContain('CHAMADO TC UNICO');
    expect(renderedText(renderer)).toContain('CHAMADO PSI UNICO');
    expect(state.entities.SupportTicket.list).toHaveBeenCalled();
    expect(state.entities.SupportTicket.filter).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
    client.clear();
  });
});
