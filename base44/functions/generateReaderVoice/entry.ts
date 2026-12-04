// Voz de leitura da Apostila — "nossa voz" do portal (leitura feminina).
//
// Hierarquia de provedores (a primeira que responder vence):
//   1. ElevenLabs — voz dedicada WR-THERAPHY (pt-BR, eleven_multilingual_v2),
//      usada quando o secret ELEVENLABS_API_KEY está configurado no app.
//   2. Pollinations TTS — gratuito, sem chave; voz feminina "nova".
//
// O cliente (src/lib/readingVoice.js) faz cache em IndexedDB por dispositivo,
// então cada bloco só é gerado uma vez. Se ambos os provedores falharem, o
// leitor da apostila cai na voz nativa do navegador (comportamento existente).
//
// Resposta: JSON { success, audio_base64, content_type, source } — formato
// esperado pelo functions.invoke do SDK (o áudio bruto em base64).

// Troque aqui se quiser outra voz da ElevenLabs (ex.: um ID de voz pt-BR feminina).
const ELEVENLABS_VOICE_ID = 'WR-THERAPHY';
const ELEVENLABS_TTS_URL = `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`;
const ELEVENLABS_MODEL_ID = 'eleven_multilingual_v2';

// Voz feminina do TTS gratuito do Pollinations (OpenAI TTS): "nova" | "shimmer".
const POLLINATIONS_TTS_URL = 'https://text.pollinations.ai';
const POLLINATIONS_VOICE = 'nova';

// O leitor envia blocos de ~5 parágrafos; o limite protege a URL do provedor.
const MAX_TEXT_CHARS = 4000;

function getTextFromPayload(payload: unknown) {
  if (typeof payload === 'string') return payload;
  if (!payload || typeof payload !== 'object') return '';

  const data = payload as Record<string, unknown>;
  const nestedData = data.data && typeof data.data === 'object'
    ? data.data as Record<string, unknown>
    : null;

  return String(data.text || data.input || nestedData?.text || nestedData?.input || '');
}

function jsonError(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status });
}

function okAudio(audioBase64: string, contentType: string, source: string) {
  return Response.json({
    success: true,
    audio_base64: audioBase64,
    content_type: contentType,
    source,
  });
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

type TtsResult = { ok: boolean; audio?: ArrayBuffer; error?: string };

async function generateWithElevenLabs(apiKey: string, text: string): Promise<TtsResult> {
  const response = await fetch(ELEVENLABS_TTS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
      'xi-api-key': apiKey,
    },
    body: JSON.stringify({ text, model_id: ELEVENLABS_MODEL_ID }),
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) {
    const details = await response.text().catch(() => '');
    return { ok: false, error: `ElevenLabs ${response.status}${details ? `: ${details.slice(0, 200)}` : ''}` };
  }
  const audio = await response.arrayBuffer();
  if (audio.byteLength < 1024) return { ok: false, error: 'ElevenLabs retornou áudio vazio' };
  return { ok: true, audio };
}

async function generateWithPollinations(text: string): Promise<TtsResult> {
  const url = `${POLLINATIONS_TTS_URL}/${encodeURIComponent(text)}?model=openai-audio&voice=${POLLINATIONS_VOICE}`;
  const response = await fetch(url, {
    headers: { Accept: 'audio/mpeg,audio/*' },
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok) return { ok: false, error: `Pollinations ${response.status}` };
  const audio = await response.arrayBuffer();
  if (audio.byteLength < 1024) return { ok: false, error: 'Pollinations retornou áudio vazio' };
  return { ok: true, audio };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return jsonError('Método não permitido. Envie uma requisição POST com { text } para narrar.', 405);
  }

  const payload = await req.json().catch(() => ({}));
  const text = getTextFromPayload(payload).trim();

  if (!text) {
    return jsonError('O campo text é obrigatório para gerar o áudio da apostila.', 400);
  }
  if (text.length > MAX_TEXT_CHARS) {
    return jsonError('O texto é longo demais para um bloco de narração.', 413);
  }

  const errors: string[] = [];

  const apiKey = Deno.env.get('ELEVENLABS_API_KEY');
  if (apiKey) {
    const elevenLabs = await generateWithElevenLabs(apiKey, text).catch(
      (error) => ({ ok: false as const, error: error instanceof Error ? error.message : 'erro desconhecido' }),
    );
    if (elevenLabs.ok && elevenLabs.audio) {
      return okAudio(bufferToBase64(elevenLabs.audio), 'audio/mpeg', 'elevenlabs');
    }
    errors.push(elevenLabs.error || 'ElevenLabs indisponível');
  }

  const pollinations = await generateWithPollinations(text).catch(
    (error) => ({ ok: false as const, error: error instanceof Error ? error.message : 'erro desconhecido' }),
  );
  if (pollinations.ok && pollinations.audio) {
    return okAudio(bufferToBase64(pollinations.audio), 'audio/mpeg', 'pollinations');
  }
  errors.push(pollinations.error || 'Pollinations indisponível');

  return jsonError(`Não foi possível gerar a narração (${errors.join(' | ')}).`, 502);
});
