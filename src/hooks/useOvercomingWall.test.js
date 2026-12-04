import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockEntity } from '@/test/mockEntity';

const state = vi.hoisted(() => ({ entities: {}, invoke: vi.fn(), wall: null }));
vi.mock('@/api/base44Client', () => ({ base44: {
  entities: new Proxy({}, { get: (_, name) => state.entities[name] }),
  functions: { invoke: (...args) => state.invoke(...args) },
} }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
import useOvercomingWall from './useOvercomingWall';

function Probe({ session }) {
  state.wall = useOvercomingWall({ course: session.course, session });
  return null;
}

const settle = async () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
async function mount(session) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let renderer;
  await act(async () => { renderer = TestRenderer.create(React.createElement(QueryClientProvider, { client }, React.createElement(Probe, { session }))); });
  await settle();
  return { renderer, client };
}
async function close(renderer, client) {
  await act(async () => { renderer.unmount(); });
  client.clear();
}

beforeEach(() => {
  vi.clearAllMocks();
  state.entities = {};
  for (const name of ['AccessCode', 'StudentProfile', 'LessonProgress', 'TaskSubmission', 'ExamSubmission', 'DailyChallengeResponse', 'DailyChallenge', 'ForumPost', 'TherapistPairing', 'RecordedLesson', 'Task', 'Exam', 'Achievement', 'WallPublication', 'Announcement', 'LiveSession', 'CalendarEvent', 'AchievementReaction', 'Notification', 'StudentWallPost', 'MonitorHistory']) state.entities[name] = mockEntity([]);
  state.entities.ChatMessage = { subscribe: () => () => {} };
  state.entities.AccessCode = mockEntity([{ id: 'tc', student_email: 'tc@example.com' }, { id: 'psi', student_email: 'psi@example.com', course: 'psicanalise' }]);
  state.invoke.mockImplementation(async (name, payload) => {
    if (name === 'manageOvercomingWall' && payload.action === 'bootstrap') return { data: { success: true, accessCodes: [{ student_email: 'tc@example.com' }], messages: [{ id: 'student-tc', session_id: 'class_chat_tcc' }] } };
    if (name === 'saveStudentRecord' && payload.action === 'listChatMessages') return { data: { success: true, records: [{ id: payload.session_id, session_id: payload.session_id, created_date: '2026-01-01' }] } };
    return { data: { success: true } };
  });
});

describe('mural geral do administrador', () => {
  it('reúne todas as salas e envia a todos mesmo se uma sessão admin antiga contiver código', async () => {
    const session = { role: 'admin', email: 'admin@example.com', course: 'tcc', code: 'EDU-ADMIN', codeId: 'legacy' };
    const { renderer, client } = await mount(session);
    expect(state.wall.messages.map((item) => item.session_id).sort()).toEqual([
      'class_chat_aconselhamento-familiar', 'class_chat_psicanalise', 'class_chat_sexologia', 'class_chat_tcc',
    ]);
    expect(state.wall.accessCodes.map((item) => item.id)).toEqual(['tc', 'psi']);
    expect(state.invoke).not.toHaveBeenCalledWith('manageOvercomingWall', expect.objectContaining({ action: 'bootstrap' }));
    await act(async () => { await state.wall.sendMessageMutation.mutateAsync({ content: 'Olá', destination: 'all' }); });
    const sent = state.invoke.mock.calls.filter(([name, payload]) => name === 'saveStudentRecord' && payload.action === 'create');
    expect(sent.map(([, payload]) => payload.data.session_id).sort()).toEqual([
      'class_chat_aconselhamento-familiar', 'class_chat_psicanalise', 'class_chat_sexologia', 'class_chat_tcc',
    ]);
    await close(renderer, client);
  });

  it('separa conquistas pela origem mesmo quando o aluno possui duas matrículas', async () => {
    const email = 'duas@example.com';
    const date = '2026-10-01T10:00:00Z';
    state.entities.AccessCode = mockEntity([{ id: 'tc', student_email: email }, { id: 'psi', student_email: email, course: 'psicanalise' }]);
    state.entities.RecordedLesson = mockEntity([{ id: 'video-tc', title: 'AULA TC' }, { id: 'video-psi', title: 'AULA PSI', course: 'psicanalise' }]);
    state.entities.LessonProgress = mockEntity([{ id: 'lp-tc', student_email: email, lesson_id: 'video-tc', watched: true, created_date: date }, { id: 'lp-psi', student_email: email, lesson_id: 'video-psi', watched: true, created_date: date }]);
    state.entities.ForumPost = mockEntity([{ id: 'post-tc', author_email: email, created_date: date }, { id: 'post-psi', author_email: email, course: 'psicanalise', created_date: date }]);
    state.entities.DailyChallenge = mockEntity([{ id: 'daily-tc' }, { id: 'daily-psi', course: 'psicanalise' }]);
    state.entities.DailyChallengeResponse = mockEntity([
      { id: 'answer-tc', student_email: email, challenge_id: 'daily-tc', course: 'psicanalise', created_date: date },
      { id: 'answer-psi', student_email: email, challenge_id: 'daily-psi', course: 'tcc', created_date: date },
      { id: 'orphan', student_email: email, challenge_id: 'missing', course: 'tcc', created_date: date },
    ]);
    const { renderer, client } = await mount({ role: 'student', email, course: 'tcc' });
    const ids = state.wall.feed.filter((item) => item.feedType === 'achievement').map((item) => item.id);
    expect(ids).toEqual(expect.arrayContaining(['achievement-lesson-lp-tc', 'achievement-challenge-answer-tc', 'achievement-forum-post-tc']));
    expect(ids).not.toEqual(expect.arrayContaining(['achievement-lesson-lp-psi', 'achievement-challenge-answer-psi', 'achievement-forum-post-psi', 'achievement-challenge-orphan']));
    await close(renderer, client);
    const admin = await mount({ role: 'admin', email: 'admin@example.com', course: 'tcc' });
    const adminIds = state.wall.feed.filter((item) => item.feedType === 'achievement').map((item) => item.id);
    expect(adminIds).toEqual(expect.arrayContaining(['achievement-challenge-answer-tc', 'achievement-challenge-answer-psi']));
    expect(adminIds).not.toContain('achievement-challenge-orphan');
    await close(admin.renderer, admin.client);
  });

  it('mantém a sessão de aluno por código restrita à própria turma', async () => {
    const session = { role: 'student', email: 'tc@example.com', course: 'tcc', code: 'EDU-001', codeId: 'tc' };
    const { renderer, client } = await mount(session);
    expect(state.wall.messages.map((item) => item.id)).toEqual(['student-tc']);
    expect(state.entities.AccessCode.list).not.toHaveBeenCalled();
    await act(async () => { await state.wall.sendMessageMutation.mutateAsync({ content: 'Olá', destination: 'all' }); });
    const sent = state.invoke.mock.calls.filter(([name, payload]) => name === 'saveStudentRecord' && payload.action === 'create');
    expect(sent).toHaveLength(1);
    expect(sent[0][1].data.session_id).toBe('class_chat_tcc');
    await close(renderer, client);
  });
});
