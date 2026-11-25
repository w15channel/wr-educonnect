import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ entity: null, current: null }));
vi.mock('@/api/base44Client', () => ({ base44: { entities: { StudentModuleUnlock: { filter: (...args) => state.entity.filter(...args) } } } }));
vi.mock('@/hooks/useModuleReleaseSchedule', () => ({ default: () => ({ schedule: [], now: Date.parse('2026-11-22T12:00:00Z'), isLoading: false, error: null }) }));
import useModuleAccess from './useModuleAccess';

function Probe({ course, session }) {
  state.current = useModuleAccess(course, session);
  return null;
}

async function waitForUnlocks(ids) {
  // As notificações do React Query são assíncronas; esperar a condição evita
  // depender de um único prazo fixo quando a suíte roda sob carga.
  await vi.waitFor(async () => {
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });
    expect(state.current.unlocks.map((item) => item.id)).toEqual(ids);
  }, { timeout: 4000, interval: 20 });
}

describe('liberações de módulo por matrícula', () => {
  beforeEach(() => {
    state.entity = mockEntity([
      { id: 'tc', student_email: 'aluna@example.com', module_number: 2, unlocked_at: '2026-01-01T00:00:00Z' },
      { id: 'psi', student_email: 'PSI-001', course: 'psicanalise', module_number: 6, unlocked_at: '2026-01-01T00:00:00Z' },
      { id: 'other', student_email: 'aluna@example.com', course: 'sexologia', module_number: 9, unlocked_at: '2026-01-01T00:00:00Z' },
    ]);
  });

  it('usa email e código, inclui legado de TC e troca o cache ao mudar de curso', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const session = { email: 'aluna@example.com', code: 'psi-001' };
    const tree = (course) => React.createElement(QueryClientProvider, { client }, React.createElement(Probe, { session, course }));
    let renderer;
    await act(async () => { renderer = TestRenderer.create(tree('tcc')); });
    await waitForUnlocks(['tc']);
    await act(async () => { renderer.update(tree('psicanalise')); });
    await waitForUnlocks(['psi']);
    expect(state.entity.filter).toHaveBeenCalledWith(expect.objectContaining({ course: 'psicanalise', student_email: { $in: expect.arrayContaining(['aluna@example.com', 'PSI-001']) } }), '-unlocked_at', 100);
    await act(async () => { renderer.unmount(); });
    client.clear();
  });
});
