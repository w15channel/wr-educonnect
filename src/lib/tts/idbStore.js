// Armazenamento de assets do TTS em IndexedDB (Blob por nome).
//
// O modelo tem 163 MB — não cabe em memória permanente nem em localStorage;
// o IndexedDB é o lugar certo e sobrevive a recargas. Este store é
// separado do cache de narração (readingVoice.js) de propósito.

const DB_NAME = 'wr-tts-assets';
const STORE = 'assets';
const DB_VERSION = 1;

let dbPromise = null;

function openDb() {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      let request;
      try {
        request = window.indexedDB.open(DB_NAME, DB_VERSION);
      } catch {
        resolve(null);
        return;
      }
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'name' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    });
  }
  return dbPromise;
}

function requestAsPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Retorna o Blob de um asset já baixado (ou null). */
export async function getAssetBlob(name) {
  const db = await openDb();
  if (!db) return null;
  try {
    const entry = await requestAsPromise(
      db.transaction(STORE, 'readonly').objectStore(STORE).get(name),
    );
    return entry?.blob ?? null;
  } catch {
    return null;
  }
}

/** Salva o Blob de um asset (substitui a versão anterior). */
export async function putAssetBlob(name, blob) {
  const db = await openDb();
  if (!db) return false;
  try {
    await requestAsPromise(
      db.transaction(STORE, 'readwrite')
        .objectStore(STORE)
        .put({ name, blob, ts: Date.now() }),
    );
    return true;
  } catch {
    return false;
  }
}

/** Remove um asset (manutenção/debug). */
export async function deleteAssetBlob(name) {
  const db = await openDb();
  if (!db) return;
  try {
    await requestAsPromise(
      db.transaction(STORE, 'readwrite').objectStore(STORE).delete(name),
    );
  } catch {
    // store é conveniência; falha aqui não deve propagar
  }
}

/** Limpa todos os assets baixados (devolve quantos foram removidos). */
export async function clearAssets() {
  const db = await openDb();
  if (!db) return 0;
  let removed = 0;
  try {
    const keys = await requestAsPromise(
      db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys(),
    );
    const tx = db.transaction(STORE, 'readwrite');
    keys.forEach((key) => tx.objectStore(STORE).delete(key));
    await new Promise((resolve) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    removed = keys.length;
  } catch {
    // ignore
  }
  return removed;
}
