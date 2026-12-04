import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { base64ToBlob, normalizeForReading, readingVoiceKey } from '@/lib/readingVoice';

// ── mocks do caminho de geração (voz local / backend) ──────────────────

const mocks = vi.hoisted(() => ({
  generateWithLocalTts: vi.fn(),
  backendInvoke: vi.fn(),
}));
vi.mock('@/lib/tts/localTts', () => ({
  generateWithLocalTts: mocks.generateWithLocalTts,
}));
vi.mock('@/api/base44Client', () => ({
  base44: { functions: { invoke: mocks.backendInvoke } },
}));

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

// ── velocidade (speed) ─────────────────────────────────────────────────

/**
 * Importa readingVoice "fresco" (o módulo memoiza o open do IndexedDB em
 * estado de módulo; cada teste parte de um estado limpo).
 */
async function freshReadingVoice() {
  vi.resetModules();
  return import('@/lib/readingVoice');
}

describe('velocidade (speed)', () => {
  beforeEach(() => {
    vi.stubGlobal('Audio', class {
      constructor(src) { this.src = src; this.playbackRate = 1; }
      play() { return Promise.resolve(); }
      pause() {}
      load() {}
    });
    // Wrapper (e não substituição total): o loader de módulos usa
    // `new URL(...)` nos imports dinâmicos, então a classe original
    // precisa continuar construível.
    class FakeURL extends URL {
      static createObjectURL() { return 'blob:fake'; }
      static revokeObjectURL() {}
    }
    vi.stubGlobal('URL', FakeURL);
    mocks.generateWithLocalTts.mockReset();
    mocks.backendInvoke.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('na geração', () => {
    it('voz local: velocidade vai para o modelo, playbackRate fica 1', async () => {
      mocks.generateWithLocalTts.mockResolvedValue(new Blob([new Uint8Array(100)], { type: 'audio/wav' }));
      const mod = await freshReadingVoice();
      const audio = await mod.createReadingVoiceAudio('Olá, mundo.', 1.5);
      expect(mocks.generateWithLocalTts).toHaveBeenCalledWith('Olá, mundo.', { speed: 1.5 });
      expect(audio.readingVoiceGenRate).toBe(1.5);
      expect(audio.playbackRate).toBe(1);
    });

    it('backend: velocidade só na reprodução (playbackRate = rate, genRate 1)', async () => {
      mocks.generateWithLocalTts.mockResolvedValue(null);
      mocks.backendInvoke.mockResolvedValue({
        data: { success: true, audio_base64: 'aGVsbG8=', content_type: 'audio/mpeg' },
      });
      const mod = await freshReadingVoice();
      const audio = await mod.createReadingVoiceAudio('Olá, mundo.', 2);
      expect(audio.readingVoiceGenRate).toBe(1);
      expect(audio.playbackRate).toBe(2);
    });

    it('a chave do cache muda com a velocidade', () => {
      expect(readingVoiceKey('Olá.', 1)).not.toBe(readingVoiceKey('Olá.', 1.5));
      expect(readingVoiceKey('Olá.', 1)).toBe(readingVoiceKey('Olá.', 1));
    });
  });

  /** Fake mínimo do IndexedDB do cache de narração (store "audio"). */
  function fakeReadingVoiceIdb() {
    const entries = new Map();
    const fire = (req) => {
      queueMicrotask(() => req.onsuccess && req.onsuccess());
      return req;
    };
    const db = {
      objectStoreNames: { contains: () => true },
      transaction: () => ({
        objectStore: () => ({
          get: (key) => fire({ result: entries.get(key) ?? null }),
          put: (entry) => {
            entries.set(entry.key, entry);
            return fire({ result: entry.key });
          },
          getAllKeys: () => fire({ result: [...entries.keys()] }),
        }),
      }),
    };
    return { idb: { open: () => fire({ result: db }) }, entries };
  }

  describe('cache + velocidade', () => {
    it('mesmo texto+velocidade não re-gera; velocidade nova gera de novo', async () => {
      const { idb, entries } = fakeReadingVoiceIdb();
      vi.stubGlobal('window', { indexedDB: idb });
      mocks.generateWithLocalTts.mockResolvedValue(new Blob([new Uint8Array(100)], { type: 'audio/wav' }));
      const mod = await freshReadingVoice();

      const a1 = await mod.createReadingVoiceAudio('Olá, mundo.', 1.5);
      expect(a1.playbackRate).toBe(1);
      expect(mocks.generateWithLocalTts).toHaveBeenCalledTimes(1);

      const a2 = await mod.createReadingVoiceAudio('Olá, mundo.', 1.5);
      expect(mocks.generateWithLocalTts).toHaveBeenCalledTimes(1); // hit no cache
      expect(a2.playbackRate).toBe(1); // genRate 1.5 → 1.5/1.5

      const a3 = await mod.createReadingVoiceAudio('Olá, mundo.', 2);
      expect(mocks.generateWithLocalTts).toHaveBeenCalledTimes(2); // velocidade nova
      expect(a3.playbackRate).toBe(1); // 2/2

      expect(entries.size).toBe(2);
      for (const entry of entries.values()) {
        expect([1.5, 2]).toContain(entry.genRate);
      }
    });

    it('entrada antiga (sem campo genRate) é tratada como velocidade 1', async () => {
      const { idb, entries } = fakeReadingVoiceIdb();
      const key = readingVoiceKey('Olá, mundo.', 1);
      entries.set(key, { key, blob: new Blob([new Uint8Array(50)], { type: 'audio/wav' }), ts: Date.now() });
      vi.stubGlobal('window', { indexedDB: idb });
      mocks.generateWithLocalTts.mockResolvedValue(new Blob([new Uint8Array(100)], { type: 'audio/wav' }));
      const mod = await freshReadingVoice();
      const audio = await mod.createReadingVoiceAudio('Olá, mundo.', 1);
      expect(mocks.generateWithLocalTts).not.toHaveBeenCalled(); // hit no cache
      expect(audio.readingVoiceGenRate).toBe(1);
      expect(audio.playbackRate).toBe(1);
    });
  });
});
