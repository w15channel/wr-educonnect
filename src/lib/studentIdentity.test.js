import { describe, it, expect } from 'vitest';
import { resolveStudentIdentity, DEFAULT_AVATAR_COLOR } from './studentIdentity';

const CODE = {
  code: 'EDU-1111-2222',
  student_email: 'aluno@exemplo.com',
  student_name: 'Maria Silva',
  profile_name: 'Maria',
  profile_avatar_color: '#ff0000',
  profile_avatar_emoji: '🎓',
  profile_photo_url: 'https://exemplo.com/code.jpg',
  profile_bio: 'bio do código',
};

const PROFILE = {
  student_email: 'aluno@exemplo.com',
  full_name: 'Maria Aparecida Silva',
  nickname: 'Mari',
  avatar_color: '#00ff00',
  avatar_emoji: 'a1',
  photo_url: 'https://exemplo.com/profile.jpg',
  bio: 'bio do perfil',
  whatsapp: '41 99999-8888',
  email: 'pessoal@exemplo.com',
  birth_date: '1990-05-10',
};

describe('resolveStudentIdentity', () => {
  it('usa StudentProfile como fonte primária quando as duas entidades existem', () => {
    const id = resolveStudentIdentity(CODE, PROFILE);
    expect(id.nickname).toBe('Mari');
    // nickname vence como nome social (regra canônica)
    expect(id.name).toBe('Mari');
    expect(id.photoUrl).toBe('https://exemplo.com/profile.jpg');
    expect(id.avatarColor).toBe('#00ff00');
    expect(id.avatarEmoji).toBe('🎓'); // a1 → emoji da opção
    expect(id.bio).toBe('bio do perfil');
    expect(id.whatsapp).toBe('41 99999-8888');
    expect(id.email).toBe('pessoal@exemplo.com');
    expect(id.birthDate).toBe('1990-05-10');
    // nome formal vem do full_name do perfil
    expect(id.legalName).toBe('Maria Aparecida Silva');
  });

  it('cai para AccessCode quando não há StudentProfile', () => {
    const id = resolveStudentIdentity(CODE, null);
    expect(id.name).toBe('Maria'); // profile_name do código
    expect(id.photoUrl).toBe('https://exemplo.com/code.jpg');
    expect(id.avatarColor).toBe('#ff0000');
    expect(id.avatarEmoji).toBe('🎓');
    expect(id.bio).toBe('bio do código');
    expect(id.whatsapp).toBe('');
    expect(id.email).toBe('aluno@exemplo.com');
    expect(id.legalName).toBe('Maria Silva');
  });

  it('sem perfil: nome social segue profile_name antes de student_name', () => {
    const id = resolveStudentIdentity({ student_email: 'x@e.com', profile_name: 'Zé', student_name: 'Zebalô' }, null);
    expect(id.name).toBe('Zé');
  });

  it('sem nenhum registro: valores neutros e cor padrão', () => {
    const id = resolveStudentIdentity(null, null);
    expect(id.name).toBe('Aluno');
    expect(id.photoUrl).toBe('');
    expect(id.avatarColor).toBe(DEFAULT_AVATAR_COLOR);
    expect(id.avatarEmoji).toBe('');
    expect(id.nickname).toBe('');
    expect(id.legalName).toBe('Aluno');
  });

  it('avatar do perfil vence o do código (mesmo emoji bruto diferente)', () => {
    const id = resolveStudentIdentity(CODE, { student_email: 'aluno@exemplo.com', avatar_emoji: 'a12' });
    expect(id.avatarEmoji).toBe('🌊');
    expect(id.avatarValue).toBe('a12');
    // campos ausentes no perfil voltam para o código
    expect(id.photoUrl).toBe('https://exemplo.com/code.jpg');
  });

  it('valor nulo/emoji direto já resolvido passa intacto', () => {
    const id = resolveStudentIdentity({ profile_avatar_emoji: '🦉' }, null);
    expect(id.avatarEmoji).toBe('🦉');
  });
});
