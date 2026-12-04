import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ session: null, entities: {} }));
vi.mock('react-router-dom', () => ({ useOutletContext: () => ({ user: state.session }), useNavigate: () => vi.fn() }));
vi.mock('@/api/base44Client', () => ({ base44: {
  entities: new Proxy({}, { get: (_, key) => state.entities[key] || (state.entities[key] = mockEntity([])) }),
} }));
vi.mock('@/hooks/useCourseFilteredEmails', () => ({ default: (session) => ({ course: session?.course }) }));
vi.mock('@/hooks/useRankingPodcasts', () => ({ default: () => ({ data: [] }) }));
vi.mock('@/hooks/useRankingChallenges', () => ({ default: () => ({ dailyChallenges: [], challengeResponses: [] }) }));
vi.mock('@/hooks/useModuleTrophies', () => ({ default: () => ({ completions: [], byEmail: new Map() }) }));
vi.mock('./Monitores', () => ({ default: () => null }));
vi.mock('@/components/achievements/ModuleTrophies', () => ({ default: () => null }));
vi.mock('@/components/achievements/AchievementShowcase', () => ({ default: () => null }));
vi.mock('@/components/ui/input', () => ({ Input: (props) => React.createElement('input', props) }));
vi.mock('@/components/ui/tabs', () => ({
  Tabs: ({ children }) => React.createElement('div', null, children),
  TabsList: ({ children }) => React.createElement('div', null, children),
  TabsTrigger: ({ children }) => React.createElement('button', null, children),
  TabsContent: ({ value, children }) => value === 'turma' ? React.createElement('div', null, children) : null,
}));

import Classe from './Classe.jsx';
const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const settle = async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); }); };

beforeEach(() => {
  state.session = { role: 'student', email: 'ana@example.com', course: 'tcc' };
  state.entities = { AccessCode: mockEntity([
    { id: 'psi', student_email: 'ana@example.com', student_name: 'Ana Psi', course: 'psicanalise', code: 'PSI-1' },
    { id: 'tc', student_email: 'ana@example.com', student_name: 'Ana TC', course: 'tcc', code: 'OUTRO-1' },
    { id: 'dup', student_email: 'ANA@example.com', student_name: 'Duplicada', course: 'tcc', code: 'EDU-2' },
    { id: 'legacy', student_email: 'bia@example.com', student_name: 'Bia TC', code: 'ANTIGO-1' },
  ]) };
});
afterEach(() => vi.clearAllMocks());

describe('lista da turma por matrícula', () => {
  it('não exibe a matrícula de outro curso com o mesmo e-mail e aceita prefixos legados', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    let renderer;
    const tree = () => React.createElement(QueryClientProvider, { client }, React.createElement(Classe));
    await act(async () => { renderer = TestRenderer.create(tree()); });
    await settle();
    expect(text(renderer.root)).toContain('Ana TC');
    expect(text(renderer.root)).toContain('Bia TC');
    expect(text(renderer.root)).not.toContain('Ana Psi');
    expect(text(renderer.root)).not.toContain('Duplicada');
    expect(text(renderer.root)).toContain('2 alunos na turma');
    state.session = { ...state.session, course: 'psicanalise' };
    await act(async () => { renderer.update(tree()); });
    await settle();
    expect(text(renderer.root)).toContain('Ana Psi');
    expect(text(renderer.root)).not.toContain('Ana TC');
    expect(text(renderer.root)).not.toContain('Bia TC');
    expect(text(renderer.root)).toContain('1 aluno na turma');
    await act(async () => { renderer.unmount(); });
    client.clear();
  });
});
