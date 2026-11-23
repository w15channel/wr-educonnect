// Voz de leitura da Apostila — "nossa voz" feminina do portal.
//
// Ordem de geração de cada bloco:
//   1. Voz LOCAL no dispositivo: Kokoro-82M rodando em WASM no navegador
//      (módulo src/lib/tts — gratuita, privada, sem cota). Dispara apenas
//      se o aluno já baixou o modelo no leitor da apostila (~162 MB, um
//      download só, fica em IndexedDB).
//   2. Função de backend `generateReaderVoice`:
//      • ElevenLabs (voz dedicada WR-THERAPHY, pt-BR) quando há chave
//        configurada;
//      • senão (ou se a cota acabar), o TTS gratuito do Pollinations.
//
// Cada bloco gerado fica guardado em IndexedDB neste dispositivo (30 dias,
// no máx. 300 blocos), então a segunda leitura é instantânea e sem custo.
// Se tudo falhar, o módulo devolve null — e o leitor da apostila cai na
// voz nativa do navegador (comportamento existente em Apostila.jsx).
//
// Este módulo NÃO faz parte da Luna: é totalmente independente.

const CACHE_DB_NAME = 'wr-reading-voice';
const CACHE_STORE = 'audio';
const CACHE_DB_VERSION = 1;
const MAX_CACHE_ENTRIES = 300;
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias
// Após uma falha do serviço, esperamos um pouco antes de tentar de novo
// (no intervalo, o leitor usa a voz nativa do navegador).
const FAILURE_COOLDOWN_MS = 2 * 60 * 1000;

let cooledUntil = 0;
const inFlight = new Map();

/**
 * Prepara o texto para narração: quebras de parágrafo viram pausas de
 * frase (ponto), espaços são colapsados e o texto termina com pontuação.
 */
export function normalizeForReading(text) {
  let normalized = String(text || '');
  normalized = normalized.replace(/[\f\x00\x0B]/g, ' ');
  normalized = normalized.replace(/\n{2,}/g, '. ');
  normalized = normalized.replace(/\n/g, ' ');
  normalized = normalized.replace(/ {2,}/g, ' ');
  normalized = normalized.replace(/\.{2,}/g, '.');
  normalized = normalized.replace(/-{2,}/g, ', ');
  normalized = normalized.trim();
  if (normalized && !/[.!?,;:]$/.test(normalized)) {
    normalized += '.';
  }
  return normalized;
}

function hashText(text) {
  const str = String(text || '');
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & 0xffffffff;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Chave estável do cache para um texto + velocidade (idêntica em todo
 * dispositivo). A velocidade entra na chave porque o áudio local é
 * gerado com a velocidade embutida no modelo: o mesmo texto em 1x e 2x
 * são áudios diferentes. Entradas antigas (sem sufixo) simplesmente
 * saem do caminho — o TTL/evicção as limpa.
 */
export function readingVoiceKey(text, rate = 1) {
  return `v1:reader:${hashText(normalizeForReading(text))}:${String(rate)}`;
}

/** Converte a resposta base64 da função de backend em Blob de áudio. */
export function base64ToBlob(base64, contentType = 'audio/mpeg') {
  const binary = atob(String(base64 || ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType });
}

// ── Cache em IndexedDB ─────────────────────────────────────────────────

let dbPromise = null;

function openCache() {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      let request;
      try {
        request = window.indexedDB.open(CACHE_DB_NAME, CACHE_DB_VERSION);
      } catch {
        resolve(null);
        return;
      }
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CACHE_STORE)) {
          db.createObjectStore(CACHE_STORE, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    });
  }
  return dbPromise;
}

function store(db, mode) {
  return db.transaction(CACHE_STORE, mode).objectStore(CACHE_STORE);
}

function requestAsPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Devolve { blob, genRate } ou null. `genRate` é a velocidade embutida
 * na GERAÇÃO: 1 para o backend, a velocidade real para o áudio local
 * (o modelo já o gerou mais rápido). Entradas antigas (pré-speed) não
 * têm o campo — todas eram geradas em velocidade 1, então `?? 1`.
 */
async function cacheGet(key) {
  const db = await openCache();
  if (!db) return null;
  try {
    const entry = await requestAsPromise(store(db, 'readonly').get(key));
    if (!entry?.blob || Date.now() - (entry.ts || 0) > CACHE_TTL_MS) return null;
    return { blob: entry.blob, genRate: entry.genRate ?? 1 };
  } catch {
    return null;
  }
}

async function cacheSet(key, blob, genRate) {
  const db = await openCache();
  if (!db) return;
  try {
    await requestAsPromise(
      store(db, 'readwrite').put({ key, blob, genRate, ts: Date.now() }),
    );
    await evictIfFull(db);
  } catch {
    // Cache é conveniência: falha aqui não deve impedir a leitura.
  }
}

async function evictIfFull(db) {
  const keys = await requestAsPromise(store(db, 'readonly').getAllKeys()).catch(() => []);
  if (!keys.length || keys.length <= MAX_CACHE_ENTRIES + 10) return;
  const entries = [];
  await new Promise((resolve) => {
    const cursorRequest = store(db, 'readonly').openCursor();
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result;
      if (!cursor) return resolve();
      if (cursor.value?.ts) entries.push({ key: cursor.key, ts: cursor.value.ts });
      cursor.continue();
    };
    cursorRequest.onerror = () => resolve();
  });
  entries.sort((a, b) => a.ts - b.ts);
  const toDelete = entries.slice(0, keys.length - MAX_CACHE_ENTRIES).map((entry) => entry.key);
  if (!toDelete.length) return;
  await new Promise((resolve) => {
    const writeTx = store(db, 'readwrite');
    toDelete.forEach((key) => writeTx.delete(key));
    writeTx.oncomplete = () => resolve();
    writeTx.onerror = () => resolve();
  });
}

// ── Geração de áudio ───────────────────────────────────────────────────

/**
 * Devolve { blob, genRate }. `genRate` = velocidade embutida na geração
 * (1 no backend — a velocidade dele é aplicada só na reprodução; a
 * velocidade pedida no local — o modelo já gerou o áudio mais rápido).
 */
async function fetchReadingAudioBlob(normalizedText, rate) {
  // 1ª chance: a nossa voz NO DISPOSITIVO (Kokoro-82M via
  // onnxruntime-web/WASM — gratuita, privada e sem cota). Só responde se o
  // aluno já baixou o modelo no leitor da apostila; caso contrário devolve
  // null na hora, sem iniciar nenhum download por conta própria.
  try {
    const { generateWithLocalTts } = await import('@/lib/tts/localTts');
    const localBlob = await generateWithLocalTts(normalizedText, { speed: rate });
    if (localBlob) return { blob: localBlob, genRate: rate };
  } catch {
    // seguimos para o backend
  }

  // 2ª chance: função de backend (import dinâmico: o client do Base44 só
  // existe no navegador).
  const { base44 } = await import('@/api/base44Client');
  const response = await base44.functions.invoke('generateReaderVoice', { text: normalizedText });
  const data = response?.data ?? response;
  if (!data?.success || !data.audio_base64) {
    throw new Error(data?.error || 'A narração em voz feminina retornou uma resposta inválida.');
  }
  return { blob: base64ToBlob(data.audio_base64, data.content_type || 'audio/mpeg'), genRate: 1 };
}

async function getOrFetchBlob(text, rate = 1) {
  const normalized = normalizeForReading(text);
  if (!normalized) return null;
  if (Date.now() < cooledUntil) return null;

  const key = readingVoiceKey(text, rate);
  const cached = await cacheGet(key);
  if (cached) return cached;

  if (!inFlight.has(key)) {
    inFlight.set(key, fetchReadingAudioBlob(normalized, rate)
      .then((result) => {
        cacheSet(key, result.blob, result.genRate);
        return result;
      })
      .catch((error) => {
        cooledUntil = Date.now() + FAILURE_COOLDOWN_MS;
        console.warn('Voz de leitura indisponível, usando a voz nativa.', error?.message || error);
        throw error;
      })
      .finally(() => {
        inFlight.delete(key);
      }));
  }

  return inFlight.get(key);
}

/**
 * O `audio` já sai com a velocidade correta: `playbackRate = rate /
 * genRate`. Para o backend (genRate 1) é a mesma fórmula de antes; para o
 * local o modelo já embutiu a velocidade, então o playbackRate fica 1 (ou
 * a fração, se a velocidade mudar em tempo real — ver Apostila.jsx).
 */
function makeAudio(blob, rate, genRate) {
  const audio = new Audio(URL.createObjectURL(blob));
  audio.preload = 'auto';
  audio.readingVoiceGenRate = genRate;
  audio.playbackRate = rate / genRate;
  return audio;
}

/**
 * Retorna um <Audio> pronto para tocar com a voz de leitura da apostila,
 * já com a velocidade pedida aplicada (ver makeAudio). Devolve null quando
 * o texto está vazio ou o serviço falhou — o chamador deve, nesse caso,
 * usar a voz nativa do navegador.
 */
export async function createReadingVoiceAudio(text, rate = 1) {
  const result = await getOrFetchBlob(text, rate).catch(() => null);
  return result ? makeAudio(result.blob, rate, result.genRate) : null;
}

/**
 * Pré-carrega (ou confirma no cache) o áudio de um bloco sem tocar —
 * usado para o botão "Play" responder na hora e para buscar o próximo
 * bloco enquanto o atual está sendo lido.
 */
export function prefetchReadingVoice(text, rate = 1) {
  return getOrFetchBlob(text, rate).catch(() => null);
}

/** Libera um <Audio> criado por este módulo (revoga a blob URL). */
export function releaseReadingVoiceAudio(audio) {
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  audio.ontimeupdate = null;
  audio.oncanplaythrough = null;
  const src = audio.src;
  audio.removeAttribute('src');
  audio.load();
  if (typeof URL !== 'undefined' && src && src.startsWith('blob:')) {
    URL.revokeObjectURL(src);
  }
}

/** Limpa todo o cache local de narração (uso em manutenção/debug). */
export async function clearReadingVoiceCache() {
  const db = await openCache();
  if (!db) return;
  await new Promise((resolve) => {
    const tx = store(db, 'readwrite');
    tx.clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
