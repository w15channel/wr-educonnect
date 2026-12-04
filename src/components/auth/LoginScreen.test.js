import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  invoke: vi.fn(),
  redirect: vi.fn(),
  saveSession: vi.fn(),
  credentialList: vi.fn(),
  credentialCreate: vi.fn(),
}));
vi.mock('@/api/base44Client', () => ({
  base44: {
    auth: { redirectToLogin: state.redirect },
    functions: { invoke: state.invoke },
    entities: { AdminCredential: { list: state.credentialList, create: state.credentialCreate } },
  },
}));
vi.mock('@/lib/customAuth', () => ({ setSession: state.saveSession }));
vi.mock('@/components/ui/button', async () => {
  const React = await import('react');
  return { Button: (props) => React.createElement('button', props, props.children) };
});
vi.mock('@/components/ui/input', async () => {
  const React = await import('react');
  return { Input: (props) => React.createElement('input', props) };
});
vi.mock('@/components/ui/checkbox', async () => {
  const React = await import('react');
  return { Checkbox: ({ checked, onCheckedChange, ...props }) => React.createElement('input', {
    ...props, type: 'checkbox', checked, onChange: (/** @type {import('react').ChangeEvent<HTMLInputElement>} */ event) => onCheckedChange(event.target.checked),
  }) };
});
import LoginScreen from './LoginScreen.jsx';

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

function textOf(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return (node?.children || []).map(textOf).join('');
}

function button(root, text) {
  return root.findAllByType('button').find((item) => textOf(item).includes(text));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('localStorage', storage());
  vi.stubGlobal('window', { location: { href: 'https://portal.example/' } });
});
afterEach(() => vi.unstubAllGlobals());

describe('tela alternativa de login', () => {
  it('usa autenticação nativa para administração, sem consultar ou criar credenciais legadas', async () => {
    const onLogin = vi.fn();
    /** @type {TestRenderer.ReactTestRenderer} */
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(LoginScreen, { onLogin })); });
    expect(state.credentialList).not.toHaveBeenCalled();
    await act(async () => { button(renderer.root, 'Admin').props.onClick(); });
    expect(renderer.root.findAllByType('input').filter((input) => input.props.type === 'password')).toHaveLength(0);
    expect(textOf(renderer.root)).not.toContain('Configurar acesso administrativo');
    await act(async () => { button(renderer.root, 'Entrar com a conta Base44').props.onClick(); });
    expect(state.redirect).toHaveBeenCalledWith('https://portal.example/');
    expect(state.credentialCreate).not.toHaveBeenCalled();
    expect(state.invoke).not.toHaveBeenCalled();
    expect(state.saveSession).not.toHaveBeenCalled();
    expect(onLogin).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
  });

  it('continua permitindo entrada de aluno pelo código completo', async () => {
    const session = { role: 'student', code: 'EDU-AAAA-BBBB', codeId: 'id' };
    state.invoke.mockResolvedValue({ data: { session } });
    const onLogin = vi.fn();
    /** @type {TestRenderer.ReactTestRenderer} */
    let renderer;
    await act(async () => { renderer = TestRenderer.create(React.createElement(LoginScreen, { onLogin })); });
    const codeInput = renderer.root.findAllByType('input').find((input) => input.props.placeholder === 'EDU-XXXX-XXXX');
    await act(async () => { codeInput.props.onChange({ target: { value: ' edu-aaaa-bbbb ' } }); });
    await act(async () => { await renderer.root.findByType('form').props.onSubmit({ preventDefault() {} }); });
    expect(state.invoke).toHaveBeenCalledWith('siteLogin', { mode: 'student', code: 'EDU-AAAA-BBBB' });
    expect(state.saveSession).toHaveBeenCalledWith(session, { remember: false });
    expect(onLogin).toHaveBeenCalledOnce();
    expect(state.credentialList).not.toHaveBeenCalled();
    expect(state.credentialCreate).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
  });
});
