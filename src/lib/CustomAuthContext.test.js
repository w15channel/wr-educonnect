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
vi.mock('@/api/base44Client', () => ({ base44: { auth: { me: vi.fn(), logout: vi.fn() }, functions: { invoke: vi.fn() } } }));
import { base44 } from '@/api/base44Client';
import { CustomAuthProvider, useCustomAuth } from './CustomAuthContext.jsx';

let auth;
function Probe() {
  auth = useCustomAuth();
  return null;
}

beforeEach(() => {
  vi.resetAllMocks();
  queryClientInstance.clear();
  state.stored = { role: 'student', email: 'ana@example.com', course: 'tcc' };
  base44.auth.me.mockResolvedValue(null);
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

describe('restauração da sessão administrativa', () => {
  it('não aceita uma sessão local antiga sem autenticação nativa', async () => {
    state.stored = { role: 'admin', email: 'falso@example.com', course: 'tcc' };
    queryClientInstance.setQueryData(['private'], 'dados anteriores');
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(CustomAuthProvider, null, React.createElement(Probe))); });
    expect(auth.loading).toBe(false);
    expect(auth.session).toBeNull();
    expect(state.stored).toBeNull();
    expect(auth.adminLoginError).toContain('sessão administrativa');
    expect(queryClientInstance.getQueryData(['private'])).toBeUndefined();
    expect(base44.functions.invoke).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
  });

  it('revalida o papel no backend, preserva o curso do mesmo admin e encerra o login nativo ao sair', async () => {
    state.stored = { role: 'admin', email: 'ADMIN@example.com', course: 'psicanalise', name: 'Antigo' };
    base44.auth.me.mockResolvedValue({ role: 'admin', email: 'admin@example.com' });
    base44.functions.invoke.mockResolvedValue({ data: { session: { role: 'admin', email: 'admin@example.com', course: null, name: 'Atual' } } });
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(CustomAuthProvider, null, React.createElement(Probe))); });
    expect(base44.functions.invoke).toHaveBeenCalledWith('siteLogin', { mode: 'admin_google' });
    expect(auth.session).toMatchObject({ role: 'admin', email: 'admin@example.com', name: 'Atual', course: 'psicanalise' });
    expect(state.stored).toMatchObject({ course: 'psicanalise' });
    queryClientInstance.setQueryData(['private'], 'dados');
    await act(async () => { auth.logout(); });
    expect(base44.auth.logout).toHaveBeenCalledWith('/');
    expect(state.stored).toBeNull();
    expect(queryClientInstance.getQueryData(['private'])).toBeUndefined();
    await act(async () => { renderer.unmount(); });
  });

  it('não herda o curso de outra identidade e informa uma recusa administrativa', async () => {
    state.stored = { role: 'admin', email: 'old@example.com', course: 'tcc' };
    base44.auth.me.mockResolvedValue({ role: 'admin', email: 'new@example.com' });
    base44.functions.invoke.mockResolvedValue({ data: { session: { role: 'admin', email: 'new@example.com', course: null } } });
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(CustomAuthProvider, null, React.createElement(Probe))); });
    expect(auth.session).toMatchObject({ email: 'new@example.com', course: null });
    await act(async () => { renderer.unmount(); });

    state.stored = null;
    base44.functions.invoke.mockRejectedValueOnce({ response: { data: { error: 'A conta precisa de papel admin.' } } });
    await act(async () => { renderer = TestRenderer.create(React.createElement(CustomAuthProvider, null, React.createElement(Probe))); });
    expect(auth.session).toBeNull();
    expect(auth.adminLoginError).toBe('A conta precisa de papel admin.');
    await act(async () => { renderer.unmount(); });
  });
});
