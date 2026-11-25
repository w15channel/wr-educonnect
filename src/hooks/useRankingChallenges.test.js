import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ entities: {}, result: null }));
vi.mock('@/api/base44Client', () => ({ base44: { entities: new Proxy({}, { get: (_, key) => state.entities[key] }) } }));
import useRankingChallenges from './useRankingChallenges';

function Probe({ course }) { state.result = useRankingChallenges(course); return null; }
const settle = async () => {
  // A busca de respostas só inicia depois que os desafios foram carregados.
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 30)); });
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 30)); });
};

beforeEach(() => {
  state.entities = {
    DailyChallenge: mockEntity([{ id: 'tc' }, { id: 'psi', course: 'psicanalise' }]),
    DailyChallengeResponse: mockEntity([
      { id: 'tc-answer', challenge_id: 'tc', course: 'psicanalise' },
      { id: 'psi-answer', challenge_id: 'psi', course: 'tcc' },
      { id: 'orphan', challenge_id: 'missing', course: 'tcc' },
    ]),
  };
});

describe('respostas do ranking por origem', () => {
  it('troca de curso pelo desafio pai e conserva órfãs apenas na visão geral', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const tree = (course) => React.createElement(QueryClientProvider, { client }, React.createElement(Probe, { course }));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(tree('tcc')); });
    await settle();
    expect(state.result.challengeResponses.map((item) => item.id)).toEqual(['tc-answer']);
    await act(async () => { renderer.update(tree('psicanalise')); });
    await settle();
    expect(state.result.challengeResponses.map((item) => item.id)).toEqual(['psi-answer']);
    await act(async () => { renderer.update(tree(null)); });
    await settle();
    expect(state.result.challengeResponses.map((item) => item.id)).toEqual(['tc-answer', 'psi-answer', 'orphan']);
    await act(async () => { renderer.unmount(); });
    client.clear();
  });
});
