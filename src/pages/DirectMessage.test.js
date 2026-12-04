import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ session: null, target: '', codes: null, profiles: null, invoke: vi.fn(), toastError: vi.fn() }));
vi.mock('react-router-dom', () => ({
  useParams: () => ({ email: state.target }),
  useNavigate: () => vi.fn(),
  useOutletContext: () => ({ user: state.session }),
}));
vi.mock('@/api/base44Client', () => ({ base44: {
  entities: {
    AccessCode: { list: (...args) => state.codes.list(...args) },
    StudentProfile: { list: (...args) => state.profiles.list(...args) },
    ChatMessage: { subscribe: () => () => {} },
  },
  functions: { invoke: (...args) => state.invoke(...args) },
} }));
vi.mock('@/components/shared/StudentProfileCard', () => ({ default: () => null }));
vi.mock('@/components/shared/VoiceDictationButton', () => ({ default: () => null }));
vi.mock('sonner', () => ({ toast: { error: state.toastError, success: vi.fn() } }));

import DirectMessage from './DirectMessage.jsx';

const textOf = (node) => typeof node === 'string' || typeof node === 'number' ? String(node) : (node?.children || []).map(textOf).join('');
const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 40)); });
async function render() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(DirectMessage))); });
  await settle();
  return { renderer, client };
}
async function close(renderer, client) {
  await act(async () => { renderer.unmount(); });
  client.clear();
}

beforeEach(() => {
  vi.clearAllMocks();
  state.target = 'psi@example.com';
  state.session = { role: 'admin', email: 'admin@example.com', name: 'Admin', course: 'tcc' };
  state.codes = mockEntity([{ id: 'psi', student_email: 'psi@example.com', student_name: 'Pessoa Psi', course: 'psicanalise' }]);
  state.profiles = mockEntity([]);
  state.invoke.mockImplementation(async (_functionName, payload) => payload.action === 'listChatMessages'
    ? { data: { success: true, records: [] } }
    : { data: { success: true } });
});

describe('mensagens particulares', () => {
  it('permite ao ADM conversar com aluno de outro curso e conserva o texto se o envio falhar', async () => {
    const { renderer, client } = await render();
    expect(JSON.stringify(renderer.toJSON())).toContain('Pessoa Psi');
    expect(state.invoke).toHaveBeenCalledWith('saveStudentRecord', expect.objectContaining({ action: 'listChatMessages', session_id: 'dm_admin@example.com_psi@example.com' }));

    const input = renderer.root.findByType('input');
    await act(async () => { input.props.onChange({ target: { value: 'Olá, pessoa!' } }); });
    state.invoke.mockResolvedValueOnce({ data: { success: false, error: 'falha simulada' } });
    const send = () => renderer.root.findAllByType('button').find((button) => textOf(button).includes('Enviar'));
    await act(async () => { await send().props.onClick(); });
    expect(state.toastError).toHaveBeenCalledWith('falha simulada');
    expect(renderer.root.findByType('input').props.value).toBe('Olá, pessoa!');
    await act(async () => { await send().props.onClick(); });
    expect(renderer.root.findByType('input').props.value).toBe('');
    await close(renderer, client);
  });

  it('mantém a visão geral para uma sessão administrativa antiga com código', async () => {
    state.session = { ...state.session, code: 'EDU-ADMIN', codeId: 'legacy-admin' };
    const { renderer, client } = await render();
    expect(JSON.stringify(renderer.toJSON())).toContain('Pessoa Psi');
    expect(state.codes.list).toHaveBeenCalled();
    expect(state.invoke).not.toHaveBeenCalledWith('manageOvercomingWall', expect.objectContaining({ action: 'bootstrap' }));
    await close(renderer, client);
  });

  it('não consulta conversa de outro curso para uma sessão de aluno por código', async () => {
    state.session = { role: 'student', email: 'aluno@example.com', course: 'tcc', code: 'EDU-123', codeId: 'my-code' };
    state.invoke.mockImplementation(async (_functionName, payload) => payload.action === 'bootstrap'
      ? { data: { success: true, accessCodes: [{ student_email: 'tc@example.com', course: 'tcc' }] } }
      : { data: { success: true, records: [] } });
    const { renderer, client } = await render();
    expect(JSON.stringify(renderer.toJSON())).toContain('Este contato não está disponível');
    expect(state.invoke).not.toHaveBeenCalledWith('saveStudentRecord', expect.anything());
    await close(renderer, client);
  });

  it('mostra erro de contatos e permite nova tentativa sem iniciar leitura prematuramente', async () => {
    state.session = { role: 'student', email: 'aluno@example.com', course: 'tcc', code: 'EDU-123', codeId: 'my-code' };
    state.target = 'tc@example.com';
    state.invoke.mockImplementationOnce(async () => ({ data: { error: 'indisponível' } }));
    state.invoke.mockImplementation(async (_functionName, payload) => payload.action === 'bootstrap'
      ? { data: { success: true, accessCodes: [{ student_email: 'tc@example.com', student_name: 'Contato TC', course: 'tcc' }] } }
      : { data: { success: true, records: [] } });
    const { renderer, client } = await render();
    expect(JSON.stringify(renderer.toJSON())).toContain('Não foi possível carregar os contatos');
    expect(state.invoke).not.toHaveBeenCalledWith('saveStudentRecord', expect.anything());
    const retry = renderer.root.findAllByType('button').find((button) => textOf(button).includes('Tentar novamente'));
    await act(async () => { await retry.props.onClick(); });
    await settle();
    expect(JSON.stringify(renderer.toJSON())).toContain('Contato TC');
    expect(state.invoke).toHaveBeenCalledWith('saveStudentRecord', expect.objectContaining({
      action: 'listChatMessages', peer_email: 'tc@example.com', actor_email: 'aluno@example.com',
      access_code: 'EDU-123', access_code_id: 'my-code',
    }));
    await act(async () => { renderer.root.findByType('input').props.onChange({ target: { value: 'Olá' } }); });
    const send = renderer.root.findAllByType('button').find((item) => textOf(item).includes('Enviar'));
    await act(async () => { await send.props.onClick(); });
    expect(state.invoke).toHaveBeenCalledWith('saveStudentRecord', expect.objectContaining({
      action: 'create', entity: 'ChatMessage', peer_email: 'tc@example.com', access_code: 'EDU-123',
    }));
    await close(renderer, client);
  });
});
