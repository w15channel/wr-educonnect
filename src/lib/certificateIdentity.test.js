import { describe, it, expect } from 'vitest';
import { PORTAL_COURSES } from '@/components/courses/portalCourses';
import {
  WR_ENTITY,
  CANVA_FOLDER,
  CANVA_LINKS_BY_COURSE,
  CERTIFICATE_IDENTITIES,
  buildCertificateTexts,
  canvaDesignUrl,
  getCertificateIdentity,
  normalizeCanvaInput,
  resolveCanvaLink,
} from './certificateIdentity';

const HEX = /^#[0-9a-f]{6}$/i;

describe('identidade WR-EDU dos certificados', () => {
  it('usa o nome legal e o CNPJ oficiais da entidade', () => {
    expect(WR_ENTITY.name).toBe('WR-EDU Instituto de Desenvolvimento Humano');
    expect(WR_ENTITY.documentLine).toContain('62.213.790/0001-40');
    expect(WR_ENTITY.coordinator).toBe('William Ribeiro S.');
  });
});

describe('identidade por curso', () => {
  it('cobre todos os cursos do portal exatamente uma vez', () => {
    expect(CERTIFICATE_IDENTITIES).toHaveLength(PORTAL_COURSES.length);
    expect(CERTIFICATE_IDENTITIES.map((i) => i.slug).sort())
      .toEqual(PORTAL_COURSES.map((c) => c.id).sort());
  });

  it('cada curso tem arte, lema, motivo visual e cores próprias', () => {
    for (const identity of CERTIFICATE_IDENTITIES) {
      expect(identity.art, identity.slug).toBeTruthy();
      expect(identity.tagline, identity.slug).toBeTruthy();
      expect(identity.motif, identity.slug).toBeTruthy();
      expect(identity.divisionLabel, identity.slug).toBeTruthy();
      expect(identity.colors.accent, identity.slug).toMatch(HEX);
      expect(identity.colors.print, identity.slug).toMatch(HEX);
      expect(identity.title, identity.slug).toBeTruthy();
      expect(identity.qualification, identity.slug).toBeTruthy();
    }
  });

  it('resolve por slug, título e qualificação, sem acentos/caixa', () => {
    expect(getCertificateIdentity('psicanalise')?.slug).toBe('psicanalise');
    expect(getCertificateIdentity('PSICANALISE')?.slug).toBe('psicanalise');
    expect(getCertificateIdentity('Curso Profissionalizante de Logoterapia e Análise Existencial')?.slug)
      .toBe('logoterapia');
    expect(getCertificateIdentity('formacao em terapia de reprocessamento generativo (trg)')?.slug).toBe('terapia-trg');
    expect(getCertificateIdentity('Formação Profissional em Psicanálise Freudiana')?.slug)
      .toBe('psicanalise');
    expect(getCertificateIdentity('curso-inexistente')).toBeNull();
    expect(getCertificateIdentity('')).toBeNull();
  });
});

describe('textos oficiais de conclusão', () => {
  it('preserva os textos já emitidos de TCC, Psicanálise e Sexologia', () => {
    expect(buildCertificateTexts('tcc').courseName)
      .toBe('Formação Profissional em Terapia Comportamental');
    expect(buildCertificateTexts('psicanalise').courseName)
      .toBe('Formação Profissional em Psicanálise Freudiana');
    expect(buildCertificateTexts('sexologia').bodyText)
      .toContain('Formação Profissional em Sexologia Integrativa');
  });

  it('gera nome e corpo para todos os demais cursos do portal', () => {
    for (const identity of CERTIFICATE_IDENTITIES) {
      const texts = buildCertificateTexts(identity.slug);
      expect(texts.courseName, identity.slug).toBeTruthy();
      expect(texts.bodyText, identity.slug).toContain('concluiu com êxito');
      expect(texts.gratificationText, identity.slug).toContain('certificamos');
    }
  });
});

describe('vínculo com o Canva', () => {
  it('aponta para a pasta oficial de certificados', () => {
    expect(CANVA_FOLDER.id).toBeTruthy();
    expect(CANVA_FOLDER.url).toContain(CANVA_FOLDER.id);
  });

  it('tem design vinculado para a quase totalidade dos cursos', () => {
    const linked = CERTIFICATE_IDENTITIES.filter((i) => i.canva.designId);
    expect(linked.length).toBeGreaterThanOrEqual(PORTAL_COURSES.length - 1);
    expect(getCertificateIdentity('psicanalise')?.canva.designId).toBe('DAHfLlUed0w');
    expect(CANVA_LINKS_BY_COURSE.psicanalise.assetId).toBeTruthy();
  });

  it('monta URLs de visualização e edição a partir do ID', () => {
    expect(canvaDesignUrl('DAHfLlUed0w')).toBe('https://www.canva.com/design/DAHfLlUed0w/view');
    expect(canvaDesignUrl('DAHfLlUed0w', 'edit')).toBe('https://www.canva.com/design/DAHfLlUed0w/edit');
    expect(canvaDesignUrl('')).toBe('');
  });

  it('extrai o ID de uma URL do Canva ou aceita o ID puro', () => {
    expect(normalizeCanvaInput('https://www.canva.com/design/DAHfLlUed0w/view?utm_source=x'))
      .toBe('DAHfLlUed0w');
    expect(normalizeCanvaInput('DAHfLlUed0w')).toBe('DAHfLlUed0w');
    expect(normalizeCanvaInput('https://exemplo.com/outra-coisa')).toBe('');
  });

  it('override salvo no painel tem precedência sobre o vínculo do código', () => {
    const identity = getCertificateIdentity('tcc');
    const link = resolveCanvaLink(identity, { tcc: { designId: 'DAHfNovoDesign1' } });
    expect(link.designId).toBe('DAHfNovoDesign1');
    expect(link.status).toBe('linked');
    expect(link.viewUrl).toContain('DAHfNovoDesign1');
  });
});
