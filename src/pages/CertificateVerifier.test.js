import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/api/base44Client', () => ({ base44: { functions: { invoke: mocks.invoke } } }));
vi.mock('sonner', () => ({ toast: mocks.toast }));
import CertificateVerifier from './CertificateVerifier.jsx';

const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const button = (renderer) => renderer.root.findAllByType('button').find((item) => text(item).includes('Pesquisar código'));
const input = (renderer) => renderer.root.findByType('input');
let location;
let renderer;

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  location = new URL('https://example.test/validar-certificado?codigo=WR-26-AB12&aluno=Pessoa+Falsa&curso=Curso+Falso');
  vi.stubGlobal('window', { location, history: { replaceState: vi.fn((_, __, url) => { location.href = url; }) } });
});
afterEach(async () => {
  if (renderer) await act(async () => { renderer.unmount(); });
  renderer = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function mount() {
  await act(async () => { renderer = TestRenderer.create(React.createElement(CertificateVerifier)); });
}

const valid = { verification_code: 'WR-26-AB12', student_name: 'Ana', course_name: 'TC', total_hours: 120 };

describe('validação pública de certificados', () => {
  it('ignora dados forjados na URL e só confirma após consulta exata', async () => {
    await mount();
    expect(input(renderer).props.value).toBe('WR-26-AB12');
    expect(text(renderer.root)).not.toContain('Certificado conferido');
    expect(text(renderer.root)).not.toContain('Pessoa Falsa');
    expect(mocks.invoke).not.toHaveBeenCalled();
    mocks.invoke.mockResolvedValue({ data: { success: true, records: [valid] } });
    await act(async () => { await button(renderer).props.onClick(); });
    expect(mocks.invoke).toHaveBeenCalledWith('saveStudentRecord', { action: 'certificateSearch', code: 'WR-26-AB12' });
    expect(text(renderer.root)).toContain('Certificado conferido');
    expect(text(renderer.root)).toContain('Ana');
    expect(text(renderer.root)).not.toContain('Pessoa Falsa');
    expect(location.search).toBe('?codigo=WR-26-AB12');
  });

  it('não confirma código parcial ou resposta ambígua de um backend antigo', async () => {
    await mount();
    mocks.invoke.mockResolvedValueOnce({ data: { records: [{ ...valid, verification_code: 'WR-25-AB12' }] } });
    await act(async () => { await button(renderer).props.onClick(); });
    expect(text(renderer.root)).not.toContain('Certificado conferido');
    expect(mocks.toast.error).toHaveBeenCalledWith(expect.stringContaining('não identifica um único certificado'));
    mocks.invoke.mockResolvedValueOnce({ data: { records: [valid, valid] } });
    await act(async () => { await button(renderer).props.onClick(); });
    expect(text(renderer.root)).not.toContain('Certificado conferido');
  });

  it('não reaproveita uma resposta em voo depois que o código muda', async () => {
    let resolve;
    mocks.invoke.mockReturnValue(new Promise((done) => { resolve = done; }));
    await mount();
    await act(async () => { button(renderer).props.onClick(); });
    await act(async () => { input(renderer).props.onChange({ target: { value: 'OUTRO' } }); });
    await act(async () => { resolve({ data: { records: [valid] } }); });
    expect(input(renderer).props.value).toBe('OUTRO');
    expect(text(renderer.root)).not.toContain('Certificado conferido');
    expect(mocks.toast.success).not.toHaveBeenCalled();
  });

  it('limpa o resultado ao navegar para outro link', async () => {
    mocks.invoke.mockResolvedValue({ data: { records: [valid] } });
    await mount();
    await act(async () => { await button(renderer).props.onClick(); });
    expect(text(renderer.root)).toContain('Certificado conferido');
    location.href = 'https://example.test/validar-certificado?codigo=OUTRO&aluno=Falso&curso=Falso';
    await act(async () => { renderer.update(React.createElement(CertificateVerifier)); });
    expect(input(renderer).props.value).toBe('OUTRO');
    expect(text(renderer.root)).not.toContain('Certificado conferido');
    expect(text(renderer.root)).not.toContain('Falso');
  });
});
