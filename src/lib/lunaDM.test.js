import { describe, expect, it } from 'vitest';
import { getDMSessionId, getDMOtherParticipant, isIncomingDirectMessage, LUNA_DM_EMAIL } from './lunaDM';

describe('identificação exata de mensagens particulares', () => {
  it('reconhece a conversa pelo par de participantes, inclusive caixa e sublinhados', () => {
    const student = 'ana_silva@exemplo.com';
    const author = 'luna@wr-edu.internal';
    const message = { session_id: getDMSessionId(student, author), author_email: 'LUNA@WR-EDU.INTERNAL' };
    expect(isIncomingDirectMessage(message, ' ANA_SILVA@EXEMPLO.COM ')).toBe(true);
    expect(isIncomingDirectMessage({ ...message, author_email: student }, student)).toBe(false);
    expect(isIncomingDirectMessage({ ...message, author_email: '' }, student)).toBe(false);
    expect(isIncomingDirectMessage({ ...message, session_id: 'class_chat_tcc' }, student)).toBe(false);
  });

  it('recupera o contato de Luna sem cortar endereços que contêm sublinhados', () => {
    const address = 'ana_silva@exemplo.com';
    const id = getDMSessionId(address, LUNA_DM_EMAIL);
    expect(getDMOtherParticipant(id, LUNA_DM_EMAIL)).toBe(address);
    expect(getDMOtherParticipant(id.toUpperCase(), LUNA_DM_EMAIL)).toBe(address);
    expect(getDMOtherParticipant(getDMSessionId('z_aluno@exemplo.com', LUNA_DM_EMAIL), LUNA_DM_EMAIL)).toBe('z_aluno@exemplo.com');
    expect(getDMOtherParticipant(id, '')).toBeNull();
    expect(getDMOtherParticipant(id, 'ana@exemplo.com')).toBeNull();
    expect(getDMOtherParticipant('class_chat_luna@wr-edu.internal', LUNA_DM_EMAIL)).toBeNull();
    expect(getDMOtherParticipant(getDMSessionId(LUNA_DM_EMAIL, LUNA_DM_EMAIL), LUNA_DM_EMAIL)).toBeNull();
  });

  it('não confunde o e-mail de um aluno com trecho do endereço de outro', () => {
    const student = 'ana@exemplo.com';
    const other = 'joana@exemplo.com';
    const message = { session_id: getDMSessionId(other, LUNA_DM_EMAIL), author_email: LUNA_DM_EMAIL };
    expect(message.session_id.includes(student)).toBe(true);
    expect(isIncomingDirectMessage(message, student)).toBe(false);
    expect(isIncomingDirectMessage(message, other)).toBe(true);
  });
});
