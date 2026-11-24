import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ASSETS } from './assets.js';

// ── mocks (mesmos módulos que o ttsCore importa) ───────────────────────

const mocks = vi.hoisted(() => ({
  getAssetBlob: vi.fn(),
  loadOrt: vi.fn(async () => ({})),
  createModelSessions: vi.fn(),
  synthesizeChunk: vi.fn(async () => new Float32Array()),
  espeakInitialize: vi.fn(async () => {}),
  espeakSetVoice: vi.fn(),
  espeakGetPhonemes: vi.fn(),
}));
vi.mock('./idbStore.js', () => ({
  getAssetBlob: mocks.getAssetBlob,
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

async function freshCore() {
  vi.resetModules();
  return import('./ttsCore.js');
}

function makeAssetBlob(key) {
  if (key === 'voice') return new Blob([new Uint8Array(ASSETS.voice.size)]);
  const content = key === 'espeakManifest' ? JSON.stringify({ v: 1 }) : 'x';
  const blob = new Blob([content]);
  Object.defineProperty(blob, 'size', { value: ASSETS[key].size, configurable: true });
  return blob;
}

beforeEach(() => {
  mocks.getAssetBlob.mockReset();
  mocks.loadOrt.mockReset();
  mocks.createModelSessions.mockReset();
  mocks.synthesizeChunk.mockReset();
  mocks.synthesizeChunk.mockResolvedValue(new Float32Array());
  mocks.espeakGetPhonemes.mockReset();
  mocks.espeakGetPhonemes.mockImplementation((t) => [
    { phonemes: String(t).toLowerCase(), terminator: '', isSentenceEnd: false },
  ]);
});

// ── ensureEngines ──────────────────────────────────────────────────────

describe('ensureEngines', () => {
  it('monta os motores com os assets completos (e memoiza)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    const core = await freshCore();
    const engine = await core.ensureEngines();
    expect(engine).toBeTruthy();
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(1);
    expect(mocks.espeakSetVoice).toHaveBeenCalledWith('pt-br');
    const again = await core.ensureEngines();
    expect(again).toBe(engine);
    expect(mocks.createModelSessions).toHaveBeenCalledTimes(1);
  });

  it('asset com tamanho errado devolve null (sem chamar o ORT)', async () => {
    mocks.getAssetBlob.mockImplementation(async (key) => {
      const blob = makeAssetBlob(key);
      if (key === 'modelA') Object.defineProperty(blob, 'size', { value: 1234, configurable: true });
      return blob;
    });
    const core = await freshCore();
    expect(await core.ensureEngines()).toBeNull();
    expect(mocks.createModelSessions).not.toHaveBeenCalled();
  });

  it('sem assets devolve null', async () => {
    mocks.getAssetBlob.mockResolvedValue(null);
    const core = await freshCore();
    expect(await core.ensureEngines()).toBeNull();
  });
});

// ── generateSamples ────────────────────────────────────────────────────

describe('generateSamples', () => {
  async function setup() {
    mocks.getAssetBlob.mockImplementation(async (key) => makeAssetBlob(key));
    mocks.createModelSessions.mockResolvedValue({ sessionA: {}, sessionB: {}, sessionC: {} });
    const core = await freshCore();
    return { core, engine: await core.ensureEngines() };
  }

  it('concatena as amostras de todos os blocos', async () => {
    mocks.synthesizeChunk.mockResolvedValue(new Float32Array([0.1, 0.2, 0.3]));
    const { core, engine } = await setup();
    const samples = await core.generateSamples(engine, 'Olá, mundo.');
    expect(samples).toBeInstanceOf(Float32Array);
    expect(samples.length).toBeGreaterThan(0);
  });

  it('limita a velocidade ao intervalo do modelo (0.5–2)', async () => {
    const { core, engine } = await setup();
    await core.generateSamples(engine, 'Olá, mundo.', { speed: 9 });
    expect(mocks.synthesizeChunk).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 2 }),
    );
    await core.generateSamples(engine, 'Olá, mundo.', { speed: 0.01 });
    expect(mocks.synthesizeChunk).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ speed: 0.5 }),
    );
  });

  it('texto vazio devolve null (sem tocar o ORT)', async () => {
    const { core, engine } = await setup();
    mocks.synthesizeChunk.mockClear();
    expect(await core.generateSamples(engine, '   ')).toBeNull();
    expect(await core.generateSamples(engine, '')).toBeNull();
    expect(mocks.synthesizeChunk).not.toHaveBeenCalled();
  });

  it('bloco sem amostras do ORT devolve null', async () => {
    const { core, engine } = await setup();
    mocks.synthesizeChunk.mockResolvedValue(new Float32Array());
    expect(await core.generateSamples(engine, 'Olá, mundo.')).toBeNull();
  });
});
