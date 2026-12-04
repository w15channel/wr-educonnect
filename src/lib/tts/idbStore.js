// Armazenamento de assets do TTS em IndexedDB (Blob por nome).
//
// O modelo tem 163 MB — não cabe em memória permanente nem em localStorage;
// o IndexedDB é o lugar certo e sobrevive a recargas. Este store é
// separado do cache de narração (readingVoice.js) de propósito.

const DB_NAME = 'wr-tts-assets';
const STORE = 'assets';
const DB_VERSION = 1;

let dbPromise = null;

/**
 * indexedDB independente de contexto: na main thread globalThis é o
 * window; no worker de síntese é o self — nos dois expõem indexedDB.
 * (Este store é lido PELO WORKER, então "window" não pode ser
 * pré-requisito.)
 */
function getIndexedDB() {
  if (typeof globalThis !== 'undefined' && globalThis.indexedDB) return globalThis.indexedDB;
  if (typeof window !== 'undefined' && window.indexedDB) return window.indexedDB;
  return undefined;
}

function openDb() {
  const indexedDB = getIndexedDB();
  if (!indexedDB) return Promise.resolve(null);
  if (!dbPromise) {
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      // Throw síncrono (raro): null SEM memoizar — a próxima chamada
      // tenta abrir de novo (memoizar mataria o store até recarregar).
      return Promise.resolve(null);
    }
    let openPromise;
    openPromise = new Promise((resolve) => {
      let blockedTimer = null;
      const giveUp = () => {
        // Falha de open NÃO fica memoizada: a próxima chamada tenta de
        // novo. (O guard evita apagar um open POSTERIOR já em curso.)
        if (blockedTimer) clearTimeout(blockedTimer);
        if (dbPromise === openPromise) dbPromise = null;
        resolve(null);
      };
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'name' });
        }
      };
      request.onsuccess = () => {
        if (blockedTimer) clearTimeout(blockedTimer);
        resolve(request.result);
      };
      request.onerror = () => giveUp();
      request.onblocked = () => {
        // Outra conexão segura uma versão antiga do banco (aba do app
        // aberto na versão anterior): por spec o open completa quando
        // ela fecha. Se não fechar, libera os chamados após 30 s — via
        // giveUp, para a próxima chamada tentar abrir de novo.
        blockedTimer = setTimeout(giveUp, 30_000);
      };
    });
    dbPromise = openPromise;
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
