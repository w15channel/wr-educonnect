import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWithRetries } from './localTts.js';
import { ASSETS } from './assets.js';

// ── mocks de dependência (para os testes de warmUpLocalTts) ────────────

const mocks = vi.hoisted(() => ({
  getAssetBlob: vi.fn(),
  putAssetBlob: vi.fn(async () => true),
  deleteAssetBlob: vi.fn(async () => {}),
  loadOrt: vi.fn(async () => ({})),
  createModelSessions: vi.fn(),
  synthesizeChunk: vi.fn(async () => new Float32Array()),
  espeakInitialize: vi.fn(async () => {}),
  espeakSetVoice: vi.fn(),
  espeakGetPhonemes: vi.fn(),
}));
vi.mock('./idbStore.js', () => ({
  getAssetBlob: mocks.getAssetBlob,
  putAssetBlob: mocks.putAssetBlob,
  deleteAssetBlob: mocks.deleteAssetBlob,
  clearAssets: vi.fn(async () => 0),
}));

vi.mock('./engine.js', () => ({
  loadOrt: mocks.loadOrt,
  createModelSessions: mocks.createModelSessions,
  synthesizeChunk: mocks.synthesizeChunk,
}));

vi.mock('espeak-phonemizer', () => ({
  initialize: mocks.espeakInitialize,
  setVoice: mocks.espeakSetVoice,
  getPhonemes: mocks.espeakGetPhonemes,
}));

/** Importa localTts.js "fresco" (reset do estado de módulos: engines etc). */
async function freshLocalTts() {
  vi.resetModules();
  return import('./localTts.js');
}

/** Blob fake com o tamanho exato esperado pelo manifesto (e content plausível). */
function makeAssetBlob(key) {
  // "voice" precisa de buffer REAL (loadVoicePool valida byteLength);
  // os demais só precisam do tamanho certo no manifesto + content ok.
  if (key === 'voice') return new Blob([new Uint8Array(ASSETS.voice.size)]);
  const content = key === 'espeakManifest' ? JSON.stringify({ v: 1 }) : 'x';
  const blob = new Blob([content]);
  Object.defineProperty(blob, 'size', { value: ASSETS[key].size, configurable: true });
  return blob;
}

// ── Worker fake (para os testes do caminho worker) ─────────────────────

class FakeWorker {
  constructor() {
    this.messages = [];
    this.onmessage = null;
    this.onerror = null;
    this.terminated = false;
    this.replyScript = null; // (worker, message) => void
    FakeWorker.instances.push(this);
  }
  postMessage(message) {
    this.messages.push(message);
    if (this.replyScript) this.replyScript(this, message);
  }
  reply(data) {
    if (this.onmessage) this.onmessage({ data });
  }
  crash() {
    if (this.onerror) this.onerror(new Error('boom'));
  }
  terminate() {
    this.terminated = true;
  }
  static instances = [];
}

/** Ativa o FakeWorker como global Worker (e zera a contagem de instâncias). */
function stubWorker() {
  FakeWorker.instances = [];
  vi.stubGlobal('Worker', FakeWorker);
  return FakeWorker;
}

beforeEach(() => {
  mocks.getAssetBlob.mockReset();
  mocks.putAssetBlob.mockReset();
  mocks.deleteAssetBlob.mockReset();
  mocks.loadOrt.mockReset();
  mocks.createModelSessions.mockReset();
  mocks.synthesizeChunk.mockReset();
  mocks.synthesizeChunk.mockResolvedValue(new Float32Array());
  mocks.espeakGetPhonemes.mockReset();
  // fonemas plausíveis (minúsculas do próprio texto mapeiam no vocab)
  mocks.espeakGetPhonemes.mockImplementation((t) => [
    { phonemes: String(t).toLowerCase(), terminator: '', isSentenceEnd: false },
  ]);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ── fetchWithRetries ───────────────────────────────────────────────────

/**
 * Mock de fetch: `behaviors` descreve a resposta de cada chamada
 * (usa a última para sempre, se acabarem). Item = número de status
 * ou Error (falha de rede).
 */
function mockFetch(behaviors) {
  let calls = 0;
  const fn = vi.fn(async () => {
    calls += 1;
    const behavior = behaviors[Math.min(calls - 1, behaviors.length - 1)];
    if (behavior instanceof Error) throw behavior;
    return {
      ok: behavior < 400,
      status: behavior,
      blob: async () => new Blob([`body-${behavior}`]),
    };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('fetchWithRetries', () => {
  it('sucesso na primeira tentativa (1 chamada)', async () => {
    const fn = mockFetch([200]);
    const blob = await fetchWithRetries('http://x/a', { delayMs: 1 });
    expect(await blob.text()).toBe('body-200');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('503 transitório → nova tentativa → sucesso (2 chamadas)', async () => {
    const fn = mockFetch([503, 200]);
    const blob = await fetchWithRetries('http://x/a', { delayMs: 1 });
    expect(await blob.text()).toBe('body-200');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('falha de rede → novas tentativas até esgotar', async () => {
    const fn = mockFetch([new Error('network down')]);
    await expect(fetchWithRetries('http://x/a', { delayMs: 1, tries: 3 }))
      .rejects.toThrow('network down');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('404 determinístico falha na hora (1 chamada, sem retry)', async () => {
    const fn = mockFetch([404]);
    await expect(fetchWithRetries('http://x/a', { delayMs: 1, tries: 3 }))
      .rejects.toThrow('HTTP 404');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('429 (rate limit) é tratado como transitório', async () => {
    const fn = mockFetch([429, 429, 200]);
    const blob = await fetchWithRetries('http://x/a', { delayMs: 1 });
    expect(await blob.text()).toBe('body-200');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('5xx esgotando as tentativas lança o último erro', async () => {
    const fn = mockFetch([502]);
    await expect(fetchWithRetries('http://x/a', { delayMs: 1, tries: 2 }))
      .rejects.toThrow('HTTP 502');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('download travado (sem bytes) aborta a tentativa e tenta de novo', async () => {
    let first = true;
    const fn = vi.fn(async (url, options) => {
      if (first) {
        first = false;
        // corpo: entrega um chunk e congela — o abort (idle timeout)
        // deve rejeitar a leitura pendente
        return {
          ok: true,
          status: 200,
          body: {
            getReader: () => {
              let chunkSent = false;
              return {
                read: () => {
                  if (!chunkSent) {
                    chunkSent = true;
                    return Promise.resolve({ done: false, value: new Uint8Array([1, 2, 3]) });
                  }
                  return new Promise((resolve, reject) => {
                    options.signal.addEventListener('abort', () => {
                      reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
                    }, { once: true });
                  });
                },
              };
            },
          },
        };
      }
      return { ok: true, status: 200, blob: async () => new Blob(['ok']) };
    });
    vi.stubGlobal('fetch', fn);
    const blob = await fetchWithRetries('http://x/a', { delayMs: 1, idleTimeoutMs: 25 });
    expect(await blob.text()).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

// ── downloadTtsAssets ──────────────────────────────────────────────────

function keyFromUrl(url) {
  const file = url.split('/').pop();
  return Object.keys(ASSETS).find((key) => ASSETS[key].file === file);
}

function mockFetchOk() {
  const fn = vi.fn(async (url) => {
    const key = keyFromUrl(String(url));
    return { ok: true, status: 200, blob: async () => makeAssetBlob(key) };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('downloadTtsAssets', () => {
  it('baixa e salva todos os assets e aquece os motores', async () => {
    // store com estado: simula o IndexedDB real (o que é "salvo" vira
    // "existente" — inclusive para o aquecimento pós-download)
    const store = new Map();
    mocks.getAssetBlob.mockImplementation(async (key) => store.get(key) ?? null);
    mocks.putAssetBlob.mockImplementation(async (key, blob) => {
      store.set(key, blob);
      return true;
    });
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    const fn = mockFetchOk();
    const mod = await freshLocalTts();
    expect(await mod.downloadTtsAssets()).toBe(true);
    // 8 arquivos: modelo A/B/C + voz + eSpeak (3) + kernel ORT (offline)
    expect(fn).toHaveBeenCalledTimes(8);
    expect(store.size).toBe(8);
    // pós-download, SEM Worker (este teste roda sem stub): aquecimento
    // na main thread em segundo plano
    await vi.waitFor(() => expect(mocks.createModelSessions).toHaveBeenCalledTimes(1));
  });

  it('falha de escrita no IndexedDB rejeita o download (sem fingir sucesso)', async () => {
    mocks.getAssetBlob.mockResolvedValue(null);
    mocks.putAssetBlob.mockResolvedValue(false);
    mockFetchOk();
    const mod = await freshLocalTts();
    await expect(mod.downloadTtsAssets()).rejects.toThrow(/armazenamento/i);
  });

  it('assets já salvos com o tamanho certo são pulados (sem fetch)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    const fn = mockFetchOk();
    const mod = await freshLocalTts();
    expect(await mod.downloadTtsAssets()).toBe(true);
    expect(fn).not.toHaveBeenCalled();
    expect(mocks.putAssetBlob).not.toHaveBeenCalled();
  });

  it('falha no download devolve o estado para "idle" (botão não trava em "Baixando…")', async () => {
    mocks.getAssetBlob.mockResolvedValue(null);
    mocks.putAssetBlob.mockResolvedValue(true);
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('network down');
    }));
    const mod = await freshLocalTts();
    await expect(mod.downloadTtsAssets()).rejects.toThrow('network down');
    // sem o reset no finally, o estado ficaria 'downloading' com o
    // progresso de onde parou — e o botão, travado, até recarregar a página
    expect(mod.getTtsState().status).toBe('idle');
  });
});

// ── hasLocalAssets ─────────────────────────────────────────────────────

describe('hasLocalAssets', () => {
  it('verdadeiro com os 7 assets obrigatórios (kernel é bônus)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    const mod = await freshLocalTts();
    expect(await mod.hasLocalAssets()).toBe(true);
  });

  it('kernel ausente (download antigo) NÃO tira a disponibilidade da voz', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => (key === 'ortWasm' ? null : makeAssetBlob(key)));
    const mod = await freshLocalTts();
    expect(await mod.hasLocalAssets()).toBe(true);
  });

  it('falso sem os assets do modelo', async () => {
    mocks.getAssetBlob.mockResolvedValue(null);
    const mod = await freshLocalTts();
    expect(await mod.hasLocalAssets()).toBe(false);
  });

  it('falso com asset core com tamanho errado (corrompido)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => {
      const blob = makeAssetBlob(key);
      if (key === 'modelA') Object.defineProperty(blob, 'size', { value: 1234, configurable: true });
      return blob;
    });
    const mod = await freshLocalTts();
    expect(await mod.hasLocalAssets()).toBe(false);
  });
});

// ── warmUpLocalTts (sem Worker: aquece na main thread) ────────────────

describe('warmUpLocalTts — sem Worker', () => {
  it('aquece os motores quando os assets existem (e memoiza)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    const mod = await freshLocalTts();
    expect(await mod.warmUpLocalTts()).toBe(true);
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(1);
    // segunda chamada reutiliza: não recria as sessões
    expect(await mod.warmUpLocalTts()).toBe(true);
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(1);
  });

  it('não faz nada quando ainda não há assets', async () => {
    mocks.getAssetBlob.mockResolvedValue(null);
    const mod = await freshLocalTts();
    expect(await mod.warmUpLocalTts()).toBe(false);
    expect(mocks.createModelSessions).not.toHaveBeenCalled();
  });

  it('asset guardado com tamanho errado não inicializa os motores (fallback limpo)', async () => {
    // download antigo interrompido: blob truncado no IndexedDB. Em vez de
    // estourar com erro criptográfico do ORT, initEngines devolve null.
    mocks.getAssetBlob.mockImplementation(async (key) => {
      const blob = makeAssetBlob(key);
      if (key === 'modelA') Object.defineProperty(blob, 'size', { value: 1234, configurable: true });
      return blob;
    });
    const mod = await freshLocalTts();
    expect(await mod.warmUpLocalTts()).toBe(false);
    expect(mocks.createModelSessions).not.toHaveBeenCalled();
  });

  it('falha transitória é recuperável (tenta de novo na próxima chamada)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions
      .mockRejectedValueOnce(new Error('kernel fetch falhou'))
      .mockResolvedValueOnce({ sessionA: {}, sessionB: {}, sessionC: {} });
    const mod = await freshLocalTts();
    expect(await mod.warmUpLocalTts()).toBe(false); // 1ª: falhou
    expect(await mod.warmUpLocalTts()).toBe(true); // 2ª: tenta de novo e consegue
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(2);
  });
});

// ── generateWithLocalTts ───────────────────────────────────────────────

describe('generateWithLocalTts — fallback da main thread (sem Worker)', () => {
  beforeEach(() => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    mocks.synthesizeChunk.mockResolvedValue(new Float32Array(2400).fill(0.05));
  });

  it('sintetiza e devolve um Blob WAV (velocidade padrão 1)', async () => {
    const mod = await freshLocalTts();
    const blob = await mod.generateWithLocalTts('Olá, mundo.');
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBeGreaterThan(44);
    expect(mocks.synthesizeChunk).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 1 }),
    );
  });

  it('passa a velocidade pedida ao tensor do modelo', async () => {
    const mod = await freshLocalTts();
    await mod.generateWithLocalTts('Olá, mundo.', { speed: 1.5 });
    expect(mocks.synthesizeChunk).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 1.5 }),
    );
  });

  it('limita a velocidade ao intervalo do modelo (0.5–2)', async () => {
    const mod = await freshLocalTts();
    await mod.generateWithLocalTts('Olá, mundo.', { speed: 5 });
    expect(mocks.synthesizeChunk).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 2 }),
    );
    await mod.generateWithLocalTts('Olá, mundo.', { speed: 0.1 });
    expect(mocks.synthesizeChunk).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 0.5 }),
    );
  });
});

// ── caminho WORKER ─────────────────────────────────────────────────────

describe('generateWithLocalTts — via Web Worker', () => {
  it('envia o texto ao worker e codifica as amostras em WAV na main', async () => {
    stubWorker();
    const samples = new Float32Array(2400).fill(0.05);
    const mod = await freshLocalTts();
    const blobPromise = mod.generateWithLocalTts('Olá, mundo.', { speed: 1.5 });
    const w = FakeWorker.instances[0];
    expect(w).toBeTruthy(); // worker criado sob demanda
    // responde como o ttsWorker.js responderia
    const msg = w.messages[0];
    expect(msg).toMatchObject({ type: 'generate', text: 'Olá, mundo.', speed: 1.5 });
    w.reply({ type: 'samples', id: msg.id, samples });
    const blob = await blobPromise;
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('audio/wav');
    expect(FakeWorker.instances).toHaveLength(1); // reutilizado, não recriado
  });

  it('samples null (sem assets) vira null — SEM fallback (não é erro)', async () => {
    stubWorker();
    const mod = await freshLocalTts();
    const blobPromise = mod.generateWithLocalTts('Olá, mundo.');
    const w = FakeWorker.instances[0];
    const msg = w.messages[0];
    w.reply({ type: 'samples', id: msg.id, samples: null });
    expect(await blobPromise).toBeNull();
    expect(mocks.createModelSessions).not.toHaveBeenCalled(); // main não foi tocada
  });

  it('erro do worker cai no fallback da main thread e desliga o worker', async () => {
    const worker = stubWorker();
    // main thread pronta para assumir (fallback)
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    mocks.synthesizeChunk.mockResolvedValue(new Float32Array(2400).fill(0.05));
    const mod = await freshLocalTts();
    const blobPromise = mod.generateWithLocalTts('Olá, mundo.');
    const w = FakeWorker.instances[0];
    w.reply({ type: 'error', id: w.messages[0].id, message: 'bom' });
    // fallback na main thread devolve o áudio mesmo assim
    const blob = await blobPromise;
    expect(blob).toBeInstanceOf(Blob);
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(1);
    // worker desligado: próxima geração não recria worker, vai direto p/ main
    await mod.generateWithLocalTts('Outro bloco.');
    expect(FakeWorker.instances).toHaveLength(1);
  });

  it('crash do worker rejeita a geração pendente e o fallback assume', async () => {
    stubWorker();
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    mocks.synthesizeChunk.mockResolvedValue(new Float32Array(2400).fill(0.05));
    const mod = await freshLocalTts();
    const blobPromise = mod.generateWithLocalTts('Olá, mundo.');
    const w = FakeWorker.instances[0];
    w.crash(); // onerror → worker cai
    const blob = await blobPromise;
    expect(blob).toBeInstanceOf(Blob); // fallback na main
    expect(w.terminated).toBe(true);
    await mod.generateWithLocalTts('Outro bloco.');
    expect(FakeWorker.instances).toHaveLength(1);
  });
});

describe('warmUpLocalTts — via Web Worker', () => {
  it('aquece o WORKER (mensagem warm + ready) quando os assets existem', async () => {
    stubWorker();
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    const mod = await freshLocalTts();
    const warmPromise = mod.warmUpLocalTts();
    // o worker nasce depois da checagem de assets (microtasks)
    await vi.waitFor(() => {
      const w = FakeWorker.instances[0];
      expect(w).toBeTruthy();
      expect(w.messages.some((m) => m.type === 'warm')).toBe(true);
    });
    const w = FakeWorker.instances[0];
    w.reply({ type: 'ready', id: w.messages[0].id });
    expect(await warmPromise).toBe(true);
    expect(mocks.createModelSessions).not.toHaveBeenCalled(); // nada na main
  });

  it('worker sem assets não é criado', async () => {
    stubWorker();
    mocks.getAssetBlob.mockResolvedValue(null);
    const mod = await freshLocalTts();
    expect(await mod.warmUpLocalTts()).toBe(false);
    expect(FakeWorker.instances).toHaveLength(0);
  });

  it('falha no warm devolve false (e nunca lança)', async () => {
    stubWorker();
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    const mod = await freshLocalTts();
    const warmPromise = mod.warmUpLocalTts();
    await vi.waitFor(() => {
      const w = FakeWorker.instances[0];
      expect(w).toBeTruthy();
      expect(w.messages.some((m) => m.type === 'warm')).toBe(true);
    });
    const w = FakeWorker.instances[0];
    w.reply({ type: 'error', id: w.messages[0].id, message: 'falhou' });
    expect(await warmPromise).toBe(false);
  });
});

describe('downloadTtsAssets — via Web Worker', () => {
  it('pós-download, aquece o WORKER em segundo plano (sem tocar a main)', async () => {
    stubWorker();
    mockFetchOk();
    const store = new Map();
    mocks.getAssetBlob.mockImplementation(async (key) => store.get(key) ?? null);
    mocks.putAssetBlob.mockImplementation(async (key, blob) => {
      store.set(key, blob);
      return true;
    });
    const mod = await freshLocalTts();
    expect(await mod.downloadTtsAssets()).toBe(true);
    // worker é criado durante o aquecimento pós-download
    await vi.waitFor(() => {
      const w = FakeWorker.instances[0];
      expect(w).toBeTruthy();
      expect(w.messages.some((m) => m.type === 'warm')).toBe(true);
    });
    expect(mocks.createModelSessions).not.toHaveBeenCalled();
  });
});
