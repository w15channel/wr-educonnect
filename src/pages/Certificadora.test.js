import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ session: null, entities: {}, toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('react-router-dom', () => ({ useOutletContext: () => ({ user: state.session }) }));
vi.mock('@/api/base44Client', () => ({ base44: { entities: new Proxy({}, { get: (_, key) => state.entities[key] }) } }));
vi.mock('@/hooks/useStudentRecords', () => ({ default: () => ({ data: [], isLoading: false, isError: false }) }));
vi.mock('@/lib/courseWorkbook', () => ({ defaultWorkbookChapters: () => [] }));
vi.mock('@/lib/certificationProgress', () => ({ countCertificationProgress: () => ({ lessonsWatched: 50, tasksSubmitted: 50 }) }));
vi.mock('@/lib/sharedAreaRecords', () => ({ loadSharedAreaRecords: async () => [{ participant_emails: ['ana@example.com'], duration_minutes: 900 }] }));
vi.mock('sonner', () => ({ toast: state.toast }));
vi.mock('./MeuCertificado', () => ({ default: () => React.createElement('div', null, 'ÁREA GERAL DE DIPLOMAS') }));
vi.mock('@/components/ui/tabs', () => ({
  Tabs: ({ children }) => React.createElement('div', null, children),
  TabsList: ({ children }) => React.createElement('div', null, children),
  TabsTrigger: ({ children }) => React.createElement('span', null, children),
  TabsContent: ({ children }) => React.createElement('section', null, children),
}));

import Certificadora from './Certificadora.jsx';

const text = (node) => typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(text).join('') : node?.children ? text(node.children) : '';
const findButton = (renderer, label) => renderer.root.findAllByType('button').find((button) => text(button).includes(label));
const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });

async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const tree = () => React.createElement(QueryClientProvider, { client }, React.createElement(Certificadora));
  let renderer;
  await act(async () => { renderer = TestRenderer.create(tree()); });
  await settle();
  return { renderer, client, tree };
}
async function close(renderer, client) {
  await act(async () => { renderer.unmount(); });
  client.clear();
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = { role: 'student', email: 'ana@example.com', code: 'PSI-002', course: 'psicanalise', name: 'Ana' };
  state.entities = {
    CertificateRecord: mockEntity([{ id: 'tc', student_email: 'ana@example.com', student_access_code: 'EDU-001', course_slug: 'tcc' }]),
    Task: mockEntity([]), ForumPost: mockEntity([]), ForumReply: mockEntity([]),
    TherapistPairing: mockEntity([]), DailyChallenge: mockEntity([]), DailyChallengeResponse: mockEntity([]),
    Announcement: { create: vi.fn().mockResolvedValue({ id: 'request' }) },
  };
  const storage = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('certificação por matrícula e diplomas gerais', () => {
  it('permite pedir o curso ativo mesmo com diploma e solicitação antiga de origem desconhecida', async () => {
    localStorage.setItem('cert_solicitud_enviada_ana@example.com', 'antiga');
    const { renderer, client, tree } = await mount();
    expect(text(renderer.root)).toContain('solicitação antiga sem curso identificado');
    expect(text(renderer.root)).toContain('ÁREA GERAL DE DIPLOMAS');
    const request = findButton(renderer, 'Solicitar emissão');
    expect(request.props.disabled).toBe(false);
    await act(async () => { await request.props.onClick(); });
    expect(state.entities.Announcement.create).toHaveBeenCalledWith(expect.objectContaining({
      course: 'psicanalise', recipient_email: 'admin', certificate_request_status: 'pending',
    }));
    expect(localStorage.getItem('cert_solicitud_enviada_psicanalise_ana@example.com')).toBeTruthy();
    expect(text(renderer.root)).toContain('Aguardando análise');

    state.session = { ...state.session, code: 'EDU-001', course: 'tcc' };
    await act(async () => { renderer.update(tree()); });
    await settle();
    expect(text(renderer.root)).toContain('O certificado deste curso já foi emitido.');
    expect(findButton(renderer, 'Ver diploma')).toBeTruthy();
    expect(findButton(renderer, 'Solicitar emissão')).toBeUndefined();
    await close(renderer, client);
  });

  it('não atribui um diploma legado ambíguo ao curso nem permite emissão sem revisão', async () => {
    state.entities.CertificateRecord = mockEntity([{ id: 'legacy', student_email: 'ana@example.com' }]);
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('certificado antigo sem curso identificado');
    expect(text(renderer.root)).toContain('ÁREA GERAL DE DIPLOMAS');
    expect(findButton(renderer, 'Solicitar emissão').props.disabled).toBe(true);
    expect(findButton(renderer, 'Ver diploma')).toBeUndefined();
    await close(renderer, client);
  });

  it('bloqueia pedido quando a consulta falha e oferece nova tentativa', async () => {
    const filter = state.entities.CertificateRecord.filter.getMockImplementation();
    state.entities.CertificateRecord.filter.mockRejectedValue(new Error('offline'));
    const { renderer, client } = await mount();
    expect(text(renderer.root)).toContain('Não foi possível verificar seus certificados');
    expect(findButton(renderer, 'Solicitar emissão').props.disabled).toBe(true);
    state.entities.CertificateRecord.filter.mockImplementation(filter);
    await act(async () => { await findButton(renderer, 'Tentar novamente').props.onClick(); });
    await settle();
    expect(text(renderer.root)).not.toContain('Não foi possível verificar seus certificados');
    expect(findButton(renderer, 'Solicitar emissão').props.disabled).toBe(false);
    await close(renderer, client);
  });
});
