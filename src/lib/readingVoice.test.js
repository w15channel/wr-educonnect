import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeForReading, readingVoiceKey } from '@/lib/readingVoice';

const mocks = vi.hoisted(() => ({ backendInvoke: vi.fn() }));
vi.mock('@/api/base44Client', () => ({
  base44: { functions: { invoke: mocks.backendInvoke } },
}));

function freshReadingVoice() {
  vi.resetModules();
  return import('@/lib/readingVoice');
}

describe('normalizeForReading', () => {
  it('ignora quebras vazias e preserva pausas de pontuação', () => {
    expect(normalizeForReading('Primeiro parágrafo.\n\nSegundo parágrafo?')).toBe(
      'Primeiro parágrafo. Segundo parágrafo?',
    );
  });

  it('remove hífens e símbolos sem apagar as palavras', () => {
    expect(normalizeForReading('Bem-estar — saúde!\n\nTudo bem?')).toBe(
      'Bem estar saúde! Tudo bem?',
    );
  });

  it('colapsa espaços e devolve vazio quando não há texto', () => {
    expect(normalizeForReading('  Muito   espaço\nquebrado  ')).toBe('Muito espaço quebrado');
    expect(normalizeForReading('')).toBe('');
    expect(normalizeForReading(null)).toBe('');
  });
});

describe('readingVoiceKey', () => {
  it('mantém a chave para a mesma frase e formatações equivalentes', () => {
    expect(readingVoiceKey('Muito   espaço\n\naqui.')).toBe(readingVoiceKey('Muito espaço aqui.'));
  });

  it('muda quando o conteúdo ou a pontuação mudam', () => {
    expect(readingVoiceKey('Olá, mundo.')).not.toBe(readingVoiceKey('Olá, mundo?'));
    expect(readingVoiceKey('Primeiro parágrafo.')).not.toBe(readingVoiceKey('Segundo parágrafo.'));
  });
});

describe('geração Base44 sob demanda', () => {
  beforeEach(() => {
    vi.stubGlobal('Audio', class {
      constructor(src) { this.src = src; this.playbackRate = 1; }
      play() { return Promise.resolve(); }
      pause() {}
      load() {}
      removeAttribute(name) { if (name === 'src') this.src = ''; }
    });
    mocks.backendInvoke.mockReset();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('solicita a voz Base44 apenas ao criar o áudio e aplica a velocidade no player', async () => {
    mocks.backendInvoke.mockResolvedValue({ data: { success: true, audio_url: 'https://audio.example/voice.mp3' } });
    const mod = await freshReadingVoice();
    const audio = await mod.createReadingVoiceAudio('Bem-estar?', 1.5, { accessCode: 'EDU-TEST', course: 'tcc' });

    expect(mocks.backendInvoke).toHaveBeenCalledTimes(1);
    expect(mocks.backendInvoke).toHaveBeenCalledWith('generateReaderVoice', {
      text: 'Bem estar?', access_code: 'EDU-TEST', course: 'tcc',
    });
    expect(audio.src).toBe('https://audio.example/voice.mp3');
    expect(audio.playbackRate).toBe(1.5);
  });

  it('reutiliza o áudio gerado para o mesmo parágrafo em outra velocidade', async () => {
    mocks.backendInvoke.mockResolvedValue({ data: { success: true, audio_url: 'https://audio.example/voice.mp3' } });
    const mod = await freshReadingVoice();
    const first = await mod.createReadingVoiceAudio('Olá, mundo.', 1);
    const second = await mod.createReadingVoiceAudio('Olá, mundo.', 2);

    expect(mocks.backendInvoke).toHaveBeenCalledTimes(1);
    expect(first.playbackRate).toBe(1);
    expect(second.playbackRate).toBe(2);
  });
});