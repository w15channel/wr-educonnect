import { describe, expect, it } from 'vitest';
import { base64ToBlob, normalizeForReading, readingVoiceKey } from '@/lib/readingVoice';

describe('normalizeForReading', () => {
  it('converte quebras de parágrafo em pausas de frase (ponto)', () => {
    expect(normalizeForReading('Primeiro parágrafo.\n\nSegundo parágrafo.')).toBe(
      'Primeiro parágrafo. Segundo parágrafo.',
    );
  });

  it('colapsa espaços múltiplos e quebras simples', () => {
    expect(normalizeForReading('  Muito   espaço\n\nquebrado  \ntexto  ')).toBe(
      'Muito espaço. quebrado texto.',
    );
  });

  it('garante pontuação final quando falta', () => {
    expect(normalizeForReading('texto sem pontuação')).toBe('texto sem pontuação.');
    expect(normalizeForReading('texto com pontuação.')).toBe('texto com pontuação.');
  });

  it('devolve string vazia para entradas vazias', () => {
    expect(normalizeForReading('')).toBe('');
    expect(normalizeForReading(null)).toBe('');
    expect(normalizeForReading('   \n  ')).toBe('');
  });
});

describe('readingVoiceKey', () => {
  it('é estável para o mesmo texto', () => {
    expect(readingVoiceKey('Olá, mundo.')).toBe(readingVoiceKey('Olá, mundo.'));
  });

  it('muda quando o conteúdo muda', () => {
    expect(readingVoiceKey('Olá, mundo.')).not.toBe(readingVoiceKey('Olá, mundo!'));
    expect(readingVoiceKey('Primeiro parágrafo.')).not.toBe(readingVoiceKey('Segundo parágrafo.'));
  });

  it('ignora diferenças irrelevantes de formatação', () => {
    expect(readingVoiceKey('Muito   espaço\n\naqui.')).toBe(readingVoiceKey('Muito espaço. aqui.'));
  });
});

describe('base64ToBlob', () => {
  it('converte base64 para Blob com o tipo de mídia informado', async () => {
    const blob = base64ToBlob('aGVsbG8=', 'audio/mpeg');
    expect(blob.type).toBe('audio/mpeg');
    expect(await blob.text()).toBe('hello');
  });

  it('devolve blob vazio para entrada vazia', () => {
    const blob = base64ToBlob('', 'audio/mpeg');
    expect(blob.size).toBe(0);
    expect(blob.type).toBe('audio/mpeg');
  });
});
