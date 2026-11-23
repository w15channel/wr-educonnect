import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Fake minimal do window.indexedDB (só o que openDb()/getAssetBlob()
 * tocam). A 1ª chamada de open() pode falhar (failFirstOpen) para
 * testar a resiliência: falha de open NÃO pode memoizar null e matar o
 * store até recarregar a página.
 */
function fakeWindowIndexedDB({ failFirstOpen = false } = {}) {
  const entries = new Map([['x', { name: 'x', blob: new Blob(['payload']) }]]);
  const fake = {
    opens: 0,
    open: () => {
      const request = {};
      const shouldFail = failFirstOpen && fake.opens === 0;
      fake.opens += 1;
      if (shouldFail) {
        queueMicrotask(() => request.onerror && request.onerror(new Error('disk full')));
      } else {
        request.result = {
          objectStoreNames: { contains: () => true },
          transaction: () => ({
            objectStore: () => ({
              get: (key) => {
                const req = { result: entries.get(key) ?? null };
                queueMicrotask(() => req.onsuccess && req.onsuccess());
                return req;
              },
            }),
          }),
        };
        queueMicrotask(() => request.onsuccess && request.onsuccess());
      }
      return request;
    },
  };
  return fake;
}

async function freshIdbStore() {
  vi.resetModules();
  return import('./idbStore.js');
}

describe('idbStore — resiliência do open', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('falha transitória no open não deixa o store morto para sempre', async () => {
    const fakeIdb = fakeWindowIndexedDB({ failFirstOpen: true });
    vi.stubGlobal('window', { indexedDB: fakeIdb });
    const { getAssetBlob } = await freshIdbStore();
    expect(await getAssetBlob('x')).toBeNull(); // 1ª: open falhou
    expect(await getAssetBlob('x')).not.toBeNull(); // 2ª: tenta abrir de novo e consegue
    expect(fakeIdb.opens).toBe(2);
  });

  it('caminho feliz: open é memoizado e a leitura devolve o blob guardado', async () => {
    const fakeIdb = fakeWindowIndexedDB();
    vi.stubGlobal('window', { indexedDB: fakeIdb });
    const { getAssetBlob } = await freshIdbStore();
    const blob = await getAssetBlob('x');
    expect(blob).not.toBeNull();
    expect(await blob.text()).toBe('payload');
    expect(await getAssetBlob('x')).not.toBeNull();
    expect(fakeIdb.opens).toBe(1);
  });
});
