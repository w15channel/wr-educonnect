import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ session: null, invoke: vi.fn(), navigate: vi.fn(), login: vi.fn(), logout: vi.fn(), clear: vi.fn(), setSession: vi.fn() }));
vi.mock('react-router-dom', () => ({ useNavigate: () => state.navigate }));
vi.mock('@/lib/CustomAuthContext', () => ({ useCustomAuth: () => ({ session: state.session, login: state.login, logout: state.logout, isAdmin: state.session?.role === 'admin' }) }));
vi.mock('@/lib/customAuth', () => ({ getSession: () => state.session, setSession: (...args) => state.setSession(...args) }));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: (...args) => state.invoke(...args) } } }));
vi.mock('@/hooks/useSocialIdentity', () => ({ default: () => ({ firstName: 'Ana', isLoading: false }) }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ clear: state.clear }) }));
vi.mock('@/components/courses/PortalHeader', () => ({ default: () => null }));
vi.mock('@/components/courses/PortalModelNotice', () => ({ default: () => null }));
vi.mock('@/components/courses/PortalAccountLinks', () => ({ default: () => null }));
vi.mock('@/components/courses/PortalCourseCard', () => ({ default: ({ course, onEnter, entering }) => React.createElement('button', { disabled: entering, onClick: () => onEnter(course.id) }, course.id) }));
import CourseLobby from './CourseLobby.jsx';

const text = (node) => typeof node === 'string' ? node : (node?.children || []).map(text).join('');
const storage = { getItem: vi.fn(() => null), setItem: vi.fn() };
const verified = { role: 'student', code: 'EDU-123', codeId: 'code-1', email: 'ana@example.com', name: 'Ana', course: 'psicanalise', enrollmentCourse: 'psicanalise' };
async function render() {
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(CourseLobby)); });
  const division = renderer.root.findAllByType('button').find((button) => text(button).includes('Cursos Profissionalizantes'));
  await act(async () => { division.props.onClick(); });
  return renderer;
}
async function enter(renderer, id) {
  const button = renderer.root.findAllByType('button').find((item) => text(item) === id);
  await act(async () => { await button.props.onClick(); });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('localStorage', storage);
  state.session = { role: 'student', code: 'EDU-123', codeId: 'code-1', email: 'ana@example.com', course: 'tcc', study_mode: 'interativa' };
  state.invoke.mockResolvedValue({ data: { success: true, session: verified } });
});

describe('entrada no curso', () => {
  it('não altera a matrícula de psicanálise para TC ao clicar no cartão disponível', async () => {
    const renderer = await render();
    await enter(renderer, 'tcc');
    expect(state.invoke).toHaveBeenCalledWith('siteLogin', { mode: 'student_validate', code: 'EDU-123' });
    expect(state.setSession).toHaveBeenCalledWith(expect.objectContaining({ course: 'psicanalise', enrollmentCourse: 'psicanalise', study_mode: 'interativa' }), expect.anything());
    expect(state.navigate).not.toHaveBeenCalled();
    expect(JSON.stringify(renderer.toJSON())).toContain('Este código pertence a outro curso');
  });

  it('confirma o curso real para sessões antigas e preserva preferências só da mesma identidade', async () => {
    state.invoke.mockResolvedValue({ data: { success: true, session: { ...verified, course: 'tcc', enrollmentCourse: 'tcc' } } });
    const renderer = await render();
    await enter(renderer, 'tcc');
    expect(state.setSession).toHaveBeenCalledWith(expect.objectContaining({ course: 'tcc', enrollmentCourse: 'tcc', study_mode: 'interativa' }), expect.anything());
    expect(state.navigate).toHaveBeenCalledWith('/student/dashboard');
    expect(state.clear).toHaveBeenCalled();
  });

  it('não entra nem muda o curso quando a validação falha ou o código foi removido', async () => {
    state.invoke.mockRejectedValue(new Error('Código inválido ou inativo'));
    const renderer = await render();
    await enter(renderer, 'tcc');
    expect(state.setSession).not.toHaveBeenCalled();
    expect(state.navigate).not.toHaveBeenCalled();
    expect(JSON.stringify(renderer.toJSON())).toContain('Código inválido ou inativo');
  });

  it('permite ao professor confirmado preparar outro curso, sem confiar em papel antigo', async () => {
    state.session = { ...state.session, role: 'teacher' };
    state.invoke.mockResolvedValue({ data: { success: true, session: { ...verified, role: 'teacher', profileCategory: 'teacher' } } });
    const renderer = await render();
    await enter(renderer, 'sexologia');
    expect(state.setSession).toHaveBeenCalledWith(expect.objectContaining({ role: 'teacher', course: 'sexologia', enrollmentCourse: 'psicanalise' }), expect.anything());
    expect(state.navigate).toHaveBeenCalled();
  });

  it('ignora resposta atrasada após troca ou encerramento da sessão', async () => {
    let resolveValidation;
    state.invoke.mockReturnValue(new Promise((resolve) => { resolveValidation = resolve; }));
    const renderer = await render();
    const button = renderer.root.findAllByType('button').find((item) => text(item) === 'tcc');
    let pending;
    await act(async () => { pending = button.props.onClick(); });
    state.session = { role: 'student', code: 'OUTRO', codeId: 'outro', email: 'bia@example.com', course: 'tcc' };
    await act(async () => { resolveValidation({ data: { success: true, session: { ...verified, course: 'tcc', enrollmentCourse: 'tcc' } } }); await pending; });
    expect(state.setSession).not.toHaveBeenCalled();
    expect(state.navigate).not.toHaveBeenCalled();
    await act(async () => { renderer.unmount(); });
  });

  it('admin pode mudar o curso sem revalidar uma matrícula estudantil', async () => {
    state.session = { role: 'admin', email: 'admin@example.com' };
    const renderer = await render();
    await enter(renderer, 'sexologia');
    expect(state.invoke).not.toHaveBeenCalled();
    expect(state.setSession).toHaveBeenCalledWith(expect.objectContaining({ course: 'sexologia' }), expect.anything());
    expect(state.navigate).toHaveBeenCalledWith('/adm/dashboard');
  });
});
