import { describe, expect, it, vi } from 'vitest';
import { COMMUNITY_COURSES, communityDestinations, communitySessionId, courseForCommunitySession, mergeCommunityMessages, sendCommunityMessages } from './communityScope';

describe('comunidade geral do administrador', () => {
  it('mantém as salas históricas por curso e aceita todos os destinos conhecidos', () => {
    expect(communitySessionId()).toBe('class_chat_tcc');
    for (const course of COMMUNITY_COURSES) {
      expect(courseForCommunitySession(communitySessionId(course.id))).toBe(course.id);
    }
    expect(courseForCommunitySession('class_chat_unknown')).toBeNull();
    expect(communityDestinations('all')).toEqual(COMMUNITY_COURSES.map((course) => course.id));
    expect(communityDestinations('', 'psicanalise')).toEqual(['psicanalise']);
    expect(() => communityDestinations('desconhecido')).toThrow('Destino');
  });

  it('agrega mensagens pelo ID original em ordem cronológica sem migrá-las', () => {
    const a = { id: 'a', session_id: 'class_chat_tcc', created_date: '2026-02-01' };
    const b = { id: 'b', session_id: 'class_chat_psicanalise', created_date: '2026-01-01' };
    expect(mergeCommunityMessages([[a], [b, a, {}]])).toEqual([b, a]);
  });

  it('relata envios completos incluindo respostas envelopadas pelo SDK', async () => {
    const send = vi.fn().mockResolvedValue({ data: { success: true } });
    expect(await sendCommunityMessages(['tcc', 'psicanalise'], send)).toEqual(['tcc', 'psicanalise']);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('detecta rejeições e erros resolvidos, informando destinos com falha e sucesso', async () => {
    const send = vi.fn((course) => {
      if (course === 'tcc') return Promise.resolve({ data: { success: true } });
      if (course === 'psicanalise') return Promise.resolve({ data: { error: 'sem permissão' } });
      return Promise.reject(new Error('sem rede'));
    });
    let error;
    try { await sendCommunityMessages(['tcc', 'psicanalise', 'sexologia'], send); } catch (caught) { error = caught; }
    expect(error).toBeInstanceOf(Error);
    expect(error.sentCourses).toEqual(['tcc']);
    expect(error.failedCourses).toEqual(['psicanalise', 'sexologia']);
    expect(error.message).toContain('1 de 3 mensagens enviadas');
    expect(error.message).toContain('Confira o histórico');
    await expect(sendCommunityMessages(['tcc'], () => ({ success: false }))).rejects.toThrow('0 de 1');
  });

  it('rejeita destinos vazios, duplicados ou desconhecidos antes de enviar', async () => {
    const send = vi.fn();
    for (const courses of [[], ['tcc', 'tcc'], ['tcc', 'outro']]) {
      await expect(sendCommunityMessages(courses, send)).rejects.toThrow('Destino');
    }
    expect(send).not.toHaveBeenCalled();
  });
});
