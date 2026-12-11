const audioUrlCache = new Map();
const pendingRequests = new Map();
const MAX_CACHE_ENTRIES = 200;

function hashText(text) {
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) + hash) + text.charCodeAt(index);
    hash &= 0xffffffff;
  }
  return Math.abs(hash).toString(36);
}

export function normalizeForReading(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\r\n\f\x00\x0B]+/g, ' ')
    .replace(/[\u2010-\u2015\u2212-]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s.,;:?!'’]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readingVoiceKey(text) {
  return `v2:reader:${hashText(normalizeForReading(text))}`;
}

async function getAudioUrl(text, accessCode, course) {
  const key = readingVoiceKey(text);
  if (audioUrlCache.has(key)) return audioUrlCache.get(key);
  if (pendingRequests.has(key)) return pendingRequests.get(key);

  const request = (async () => {
    const { base44 } = await import('@/api/base44Client');
    const response = await base44.functions.invoke('generateReaderVoice', {
      text,
      access_code: accessCode || '',
      course: course || '',
    });
    const data = response?.data ?? response;
    if (!data?.success || typeof data.audio_url !== 'string') {
      throw new Error(data?.error || 'Não foi possível gerar o áudio da apostila.');
    }
    if (audioUrlCache.size >= MAX_CACHE_ENTRIES) {
      audioUrlCache.delete(audioUrlCache.keys().next().value);
    }
    audioUrlCache.set(key, data.audio_url);
    return data.audio_url;
  })().finally(() => pendingRequests.delete(key));

  pendingRequests.set(key, request);
  return request;
}

export async function createReadingVoiceAudio(text, rate = 1, { accessCode, course } = {}) {
  const normalizedText = normalizeForReading(text);
  if (!normalizedText) return null;

  const audioUrl = await getAudioUrl(normalizedText, accessCode, course);
  const audio = new Audio(audioUrl);
  audio.preload = 'auto';
  audio.playbackRate = rate;
  return audio;
}

export function releaseReadingVoiceAudio(audio) {
  if (!audio) return;
  audio.pause();
  audio.onended = null;
  audio.onerror = null;
  audio.ontimeupdate = null;
  audio.removeAttribute('src');
  audio.load();
}