import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const MAX_TEXT_CHARS = 5000;

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, '');
}

function normalizeSpeechText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\r\n\f\x00\x0B]+/g, ' ')
    .replace(/[\u2010-\u2015\u2212-]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s.,;:?!'’]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default async function(req) {
  try {
    if (req.method !== 'POST') {
      return Response.json({ success: false, error: 'Use uma requisição POST.' }, { status: 405 });
    }

    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const rawText = String(payload.text || '');
    if (rawText.length > 15000) {
      return Response.json({ success: false, error: 'O parágrafo excede o limite de leitura.' }, { status: 413 });
    }

    const text = normalizeSpeechText(rawText);
    if (!text) {
      return Response.json({ success: false, error: 'Não há texto para narrar.' }, { status: 400 });
    }
    if (text.length > MAX_TEXT_CHARS) {
      return Response.json({ success: false, error: 'O parágrafo excede o limite de 5.000 caracteres.' }, { status: 413 });
    }

    const user = await base44.auth.me().catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    let isAuthorized = user?.role === 'admin';
    if (!isAuthorized && user?.email) {
      const adminCheck = await base44.functions.invoke('siteLogin', { mode: 'admin_google' }).catch(() => null);
      isAuthorized = (adminCheck?.data ?? adminCheck)?.session?.role === 'admin';
    }

    if (!isAuthorized) {
      const code = normalizeCode(payload.access_code);
      if (!code) {
        return Response.json({ success: false, error: 'Acesso à narração não autorizado.' }, { status: 401 });
      }
      const matchingCodes = await base44.entities.AccessCode.filter({ code });
      const access = matchingCodes.find((record) => record.code === code && record.is_active !== false);
      if (!access) {
        return Response.json({ success: false, error: 'Código inválido ou desativado.' }, { status: 401 });
      }
      const requestedCourse = String(payload.course || access.course || 'tcc');
      if (requestedCourse !== (access.course || 'tcc') && access.profile_category !== 'teacher') {
        return Response.json({ success: false, error: 'Este código não possui acesso a esse curso.' }, { status: 403 });
      }
    }

    const generated = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text,
      voice: 'honey',
      language_code: 'pt',
    });
    if (!generated?.url) {
      return Response.json({ success: false, error: 'O gerador não retornou um áudio.' }, { status: 502 });
    }

    return Response.json({ success: true, audio_url: generated.url });
  } catch (error) {
    return Response.json({ success: false, error: error?.message || 'Falha ao gerar a narração.' }, { status: 500 });
  }
}