import { describe, expect, it } from 'vitest';
import { isAnnouncementVisible, loadVisibleAnnouncements } from './announcementVisibility';
import { mockEntity } from '@/test/mockEntity';

const notices = [
  { id: 'tc-legacy', content: 'TC legado', created_date: '2026-01-01' },
  { id: 'tc', course: 'tcc', created_date: '2026-01-02' },
  { id: 'general', course: 'tcc', is_general: true, created_date: '2026-01-05' },
  { id: 'psi', course: 'psicanalise', created_date: '2026-01-03' },
  { id: 'personal', course: 'tcc', recipient_email: 'a@example.com', created_date: '2026-01-06' },
  { id: 'other-person', course: 'psicanalise', recipient_email: 'b@example.com', created_date: '2026-01-07' },
  { id: 'rule', course: 'psicanalise', type: 'unlock_rule', created_date: '2026-01-08' },
];

describe('visibilidade de avisos', () => {
  it('mantém avisos pessoais privados mesmo se marcados como gerais', () => {
    const personal = { recipient_email: ' A@Exemplo.com ', is_general: true, course: 'tcc' };
    expect(isAnnouncementVisible(personal, 'a@exemplo.com', false, 'psicanalise')).toBe(true);
    expect(isAnnouncementVisible(personal, 'other@exemplo.com', false, 'tcc')).toBe(false);
    expect(isAnnouncementVisible(personal, null, false, 'tcc')).toBe(false);
    expect(isAnnouncementVisible({ type: 'unlock_rule' }, 'a', true, 'tcc')).toBe(false);
  });

  it('mostra ao aluno avisos de sua turma, gerais e pessoais, sem os de outras pessoas', async () => {
    const entity = mockEntity(notices);
    const visible = await loadVisibleAnnouncements(entity, { email: 'A@example.com', course: 'psicanalise' });
    expect(visible.map((item) => item.id)).toEqual(['personal', 'general', 'psi']);
    expect(entity.list).not.toHaveBeenCalled();
    for (const [filter] of entity.filter.mock.calls) expect(filter).toHaveProperty('recipient_email');
    const tc = await loadVisibleAnnouncements(entity, { email: 'a@example.com', course: 'tcc' });
    expect(tc.map((item) => item.id)).toEqual(['personal', 'general', 'tc', 'tc-legacy']);
  });

  it('agrega cursos para o administrador e ignora regras internas', async () => {
    const entity = mockEntity(notices);
    const first = await loadVisibleAnnouncements(entity, { isAdmin: true, course: 'tcc' });
    const second = await loadVisibleAnnouncements(entity, { isAdmin: true, course: 'sexologia' });
    expect(first).toEqual(second);
    expect(first.map((item) => item.id)).toEqual(['other-person', 'personal', 'general', 'psi', 'tc', 'tc-legacy']);
    expect(entity.filter).not.toHaveBeenCalled();
  });

  it('oculta solicitações antigas de certificado na interface do aluno, sem escondê-las do administrador', async () => {
    const request = { id: 'request', course: 'tcc', title: 'Solicitação de Certificado - Ana', content: 'Dados pessoais', type: 'info' };
    const entity = mockEntity([...notices, request]);
    expect(isAnnouncementVisible(request, 'a@example.com', false, 'tcc')).toBe(false);
    expect((await loadVisibleAnnouncements(entity, { email: 'a@example.com', course: 'tcc' })).map((item) => item.id)).not.toContain('request');
    expect((await loadVisibleAnnouncements(entity, { isAdmin: true })).map((item) => item.id)).toContain('request');
  });

  it('aplica o limite após juntar e ordenar os avisos visíveis', async () => {
    const entity = mockEntity(notices);
    expect((await loadVisibleAnnouncements(entity, { email: 'a@example.com', course: 'tcc', limit: 2 })).map((item) => item.id)).toEqual(['personal', 'general']);
  });
});
