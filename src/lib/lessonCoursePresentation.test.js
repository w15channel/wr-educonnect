import { describe, expect, it } from 'vitest';
import { MOD1 } from '@/lib/apostila/mod1';
import courseWorkbookChapters from '@/components/courses/courseWorkbookChapters';
import {
  chapterOptionLabel,
  courseModuleLabel,
  lessonCoursePresentation,
  moduleCompletionStorageKey,
  moduleSharePayload,
  readModuleCompletions,
} from './lessonCoursePresentation';

describe('apresentação da tela de aulas por curso', () => {
  it('mantém a apostila, o cabeçalho e os rótulos legados de TC', () => {
    const tc = lessonCoursePresentation('tcc');
    expect(tc.heading).toBe('Aulas de Curso Profissionalizante de Terapia Comportamental');
    expect(tc.subtitle).toBe('10 módulos · 50 aulas · Estude no seu ritmo');
    expect(tc.chapters[0]).toBe(MOD1);
    expect(chapterOptionLabel(tc.chapters[0])).toBe(MOD1.title);
    expect(courseModuleLabel('tcc', tc.chapters, 0)).toBeNull();
  });

  it('usa os capítulos e nomes de Psicanálise nos seletores e módulos', () => {
    const psi = lessonCoursePresentation('psicanalise');
    expect(psi.heading).toBe('Aulas de Curso Profissionalizante de Método Psicanalítico');
    expect(psi.subtitle).toBe('10 módulos · 50 aulas · Estude no seu ritmo');
    expect(psi.chapters).toEqual(courseWorkbookChapters('psicanalise'));
    expect(chapterOptionLabel(psi.chapters[0])).toBe('Módulo 1 — Origens e fundamentos da psicanálise');
    expect(psi.chapters[0].lessons[0].id).toBe('psicanalise-aula1');
    expect(psi.chapters[0].lessons[1].id).toBe('psicanalise-mod1-aula2');
    expect(courseModuleLabel('psicanalise', psi.chapters, 0)).toBe('Origens e fundamentos da psicanálise');
    expect(courseModuleLabel('psicanalise', psi.chapters, 9)).toBe('Integração e percurso de formação');
  });

  it('outros cursos e curso desconhecido não recebem títulos de TC', () => {
    const family = lessonCoursePresentation('aconselhamento-familiar');
    const sex = lessonCoursePresentation('sexologia');
    expect(family.heading).toBe('Aulas de Curso Profissionalizante de Aconselhamento Familiar');
    expect(sex.heading).toBe('Aulas de Curso Profissionalizante de Sexualidade Integrativa');
    expect(courseModuleLabel('sexologia', sex.chapters, 0)).toBe('Fundamentos da sexualidade integrativa');
    const unknown = lessonCoursePresentation('desconhecido');
    expect(unknown.heading).toBe('Aulas');
    expect(unknown.chapters).toEqual([]);
    expect(courseModuleLabel('desconhecido', unknown.chapters, 0)).toBe('Módulo 1');
  });
});

describe('conclusões locais e compartilhamento', () => {
  it('lê conclusões diferentes para cada aluno e curso e tolera dados inválidos', () => {
    const tcKey = moduleCompletionStorageKey('aluna@example.com', 'tcc');
    const psiKey = moduleCompletionStorageKey('aluna@example.com', 'psicanalise');
    const otherKey = moduleCompletionStorageKey('outra@example.com', 'psicanalise');
    const values = new Map([[tcKey, '[0,1]'], [psiKey, '[2]'], [otherKey, '[5]']]);
    const storage = { getItem: (key) => values.get(key) ?? null };
    expect([...readModuleCompletions(tcKey, storage)]).toEqual([0, 1]);
    expect([...readModuleCompletions(psiKey, storage)]).toEqual([2]);
    expect([...readModuleCompletions(otherKey, storage)]).toEqual([5]);
    values.set(psiKey, 'inválido');
    expect([...readModuleCompletions(psiKey, storage)]).toEqual([]);
    values.set(psiKey, '[0, "1", -1, 10]');
    expect([...readModuleCompletions(psiKey, storage)]).toEqual([0]);
    expect([...readModuleCompletions(psiKey, { getItem: () => { throw new Error('bloqueado'); } })]).toEqual([]);
  });

  it('compartilha no curso ativo com o título correto, sem colidir com TC', () => {
    const session = { email: 'aluna@example.com', code: 'PSI-1234', course: 'tcc' };
    const psi = moduleSharePayload(session, 'psicanalise', 0, 'Origens e fundamentos da psicanálise');
    expect(psi.course).toBe('psicanalise');
    expect(psi.title).toBe('Origens e fundamentos da psicanálise');
    expect(psi.message).toContain(psi.title);
    expect(psi.source_id).toBe('module:psicanalise:0');
    expect(psi.actor_email).toBe(session.email);
    expect(psi.access_code).toBe(session.code);
    expect(moduleSharePayload(session, 'tcc', 0, 'Fundamentos').source_id).toBe('module:0');
    expect(moduleSharePayload(session, 'sexologia', 0, 'Fundamentos').source_id).toBe('module:sexologia:0');
  });
});