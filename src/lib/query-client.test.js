import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { queryClientInstance } from './query-client';

const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const settle = async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); }); };

beforeEach(() => queryClientInstance.clear());
afterEach(() => queryClientInstance.clear());

describe('cache visual entre chaves de curso', () => {
  it('não mostra os dados anteriores enquanto a nova turma carrega', async () => {
    let finishPsi;
    const psi = new Promise((resolve) => { finishPsi = resolve; });
    function View({ course }) {
      const { data, isLoading } = useQuery({
        queryKey: ['test-course-switch', course],
        queryFn: () => course === 'tcc' ? Promise.resolve('Aula TC') : psi,
      });
      return React.createElement('div', null, isLoading ? 'Carregando' : data);
    }
    const tree = (course) => React.createElement(QueryClientProvider, { client: queryClientInstance }, React.createElement(View, { course }));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(tree('tcc')); });
    await settle();
    expect(text(renderer.root)).toBe('Aula TC');
    await act(async () => { renderer.update(tree('psicanalise')); });
    expect(text(renderer.root)).toBe('Carregando');
    await act(async () => { finishPsi('Aula Psicanálise'); });
    await settle();
    expect(text(renderer.root)).toBe('Aula Psicanálise');
    await act(async () => { renderer.unmount(); });
  });
});
