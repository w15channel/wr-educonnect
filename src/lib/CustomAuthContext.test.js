import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { queryClientInstance } from './query-client';

const state = vi.hoisted(() => ({ stored: null }));
vi.mock('@/lib/customAuth', () => ({
  getSession: () => state.stored,
  setSession: (session) => { state.stored = session; },
  clearSession: () => { state.stored = null; },
}));
vi.mock('@/api/base44Client', () => ({ base44: { auth: { me: vi.fn().mockResolvedValue(null) }, functions: { invoke: vi.fn() } } }));
import { CustomAuthProvider, useCustomAuth } from './CustomAuthContext.jsx';

let auth;
function Probe() {
  auth = useCustomAuth();
  return null;
}

beforeEach(() => {
  queryClientInstance.clear();
  state.stored = { role: 'student', email: 'ana@example.com', course: 'tcc' };
  vi.stubGlobal('window', { location: { search: '' } });
});
afterEach(() => { queryClientInstance.clear(); vi.unstubAllGlobals(); });

describe('cache ao trocar sessão', () => {
  it('limpa consultas anteriores no logout e ao entrar com outra matrícula', async () => {
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(CustomAuthProvider, null, React.createElement(Probe))); });
    expect(auth.session.email).toBe('ana@example.com');
    queryClientInstance.setQueryData(['private'], 'dados anteriores');
    await act(async () => { auth.logout(); });
    expect(queryClientInstance.getQueryData(['private'])).toBeUndefined();
    expect(auth.session).toBeNull();
    state.stored = { role: 'student', email: 'bia@example.com', course: 'psicanalise' };
    queryClientInstance.setQueryData(['private'], 'outros dados');
    await act(async () => { auth.login(); });
    expect(queryClientInstance.getQueryData(['private'])).toBeUndefined();
    expect(auth.session.email).toBe('bia@example.com');
    await act(async () => { renderer.unmount(); });
  });
});
