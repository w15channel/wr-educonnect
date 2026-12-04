import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createWorkerApi } from './ttsWorker.js';

// ── mock do núcleo (ttsCore) — o protocolo do worker é o alvo aqui ────

const mocks = vi.hoisted(() => ({
  ensureEngines: vi.fn(),
  generateSamples: vi.fn(),
}));
vi.mock('./ttsCore.js', () => ({
  ensureEngines: mocks.ensureEngines,
  generateSamples: mocks.generateSamples,
}));

async function freshWorker() {
  vi.resetModules();
  return import('./ttsWorker.js');
}

beforeEach(() => {
  mocks.ensureEngines.mockReset();
  mocks.generateSamples.mockReset();
  mocks.ensureEngines.mockResolvedValue({ fake: 'engine' });
  mocks.generateSamples.mockResolvedValue(new Float32Array([1, 2, 3]));
});

describe('createWorkerApi — protocolo', () => {
  it('warm: motores prontos → ready', async () => {
    const { createWorkerApi } = await freshWorker();
    const sent = [];
    const api = createWorkerApi((data) => sent.push(data));
    const result = await api.handle({ type: 'warm', id: 1 });
    expect(result).toEqual({ type: 'ready', id: 1 });
    expect(sent).toHaveLength(0); // o api devolve; quem posta é o attach
  });

  it('warm: assets incompletos (engines null) → rejeita', async () => {
    mocks.ensureEngines.mockResolvedValue(null);
    const { createWorkerApi } = await freshWorker();
    const api = createWorkerApi(() => {});
    await expect(api.handle({ type: 'warm', id: 1 })).rejects.toThrow(/incompletos/i);
  });

  it('generate: devolve as amostras com o id da mensagem', async () => {
    const { createWorkerApi } = await freshWorker();
    const api = createWorkerApi(() => {});
    const result = await api.handle({ type: 'generate', id: 7, text: 'Olá, mundo.', speed: 1.5 });
    expect(result.type).toBe('samples');
    expect(result.id).toBe(7);
    expect(result.samples).toEqual(new Float32Array([1, 2, 3]));
    expect(mocks.generateSamples).toHaveBeenCalledWith(
      { fake: 'engine' },
      'Olá, mundo.',
      { speed: 1.5 },
    );
  });

  it('generate: sem assets → samples null (não é erro)', async () => {
    mocks.ensureEngines.mockResolvedValue(null);
    const { createWorkerApi } = await freshWorker();
    const api = createWorkerApi(() => {});
    const result = await api.handle({ type: 'generate', id: 2, text: 'Olá.' });
    expect(result).toEqual({ type: 'samples', id: 2, samples: null });
    expect(mocks.generateSamples).not.toHaveBeenCalled();
  });

  it('gerações são processadas em série (na ordem de chegada)', async () => {
    const calls = [];
    let releaseFirst;
    mocks.generateSamples.mockImplementation((engine, text) => {
      calls.push(text);
      if (calls.length === 1) {
        return new Promise((resolve) => {
          releaseFirst = () => resolve(new Float32Array([0]));
        });
      }
      return Promise.resolve(new Float32Array([0]));
    });
    const { createWorkerApi } = await freshWorker();
    const api = createWorkerApi(() => {});
    const p1 = api.handle({ type: 'generate', id: 1, text: 'primeiro' });
    const p2 = api.handle({ type: 'generate', id: 2, text: 'segundo' });
    // deixa a fila de microtasks processar o primeiro antes de checar
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls).toEqual(['primeiro']); // o segundo espera o primeiro
    releaseFirst();
    await Promise.all([p1, p2]);
    expect(calls).toEqual(['primeiro', 'segundo']);
  });

  it('falha em uma geração não quebra a seguinte', async () => {
    mocks.generateSamples
      .mockRejectedValueOnce(new Error('chunk quebrou'))
      .mockResolvedValueOnce(new Float32Array([9]));
    const { createWorkerApi } = await freshWorker();
    const api = createWorkerApi(() => {});
    await expect(api.handle({ type: 'generate', id: 1, text: 'a' })).rejects.toThrow('chunk quebrou');
    const result = await api.handle({ type: 'generate', id: 2, text: 'b' });
    expect(result.samples).toEqual(new Float32Array([9]));
  });

  it('tipo desconhecido lança (e o attach convertiria em mensagem de erro)', () => {
    const api = createWorkerApi(() => {});
    expect(() => api.handle({ type: 'xyz', id: 1 })).toThrow(/desconhecida/i);
  });
});

describe('módulo ttsWorker.js em contexto não-worker (Node)', () => {
  it('exporta o api sem efeito colateral (não faz attach)', async () => {
    const mod = await freshWorker();
    expect(typeof mod.createWorkerApi).toBe('function');
    // se houvesse attach, o módulo teria acessado self.onmessage — em Node
    // self não existe, então o import acima não lança (já provado).
  });
});
