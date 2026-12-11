import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const COURSE_MODULE_COUNTS = {
  tcc: 10,
  psicanalise: 10,
  sexologia: 10,
  'aconselhamento-familiar': 10,
  'cuidados-idosos': 10,
  'consultoria-teologica': 10,
  'preparatorio-noivos-namorados': 5,
  'criacao-educacao-filhos': 5,
  'relacionamento-casais': 5,
  'sexualidade-conjugal': 5,
  'novos-relacionamentos': 5,
};

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, '');
}

async function studentKeyFor(code) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`wr-edu-offensive:${code}`));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function normalizeQuestions(raw) {
  if (!Array.isArray(raw) || raw.length !== 25) return null;
  const questions = raw.map((item, index) => ({
    id: String(item?.id || ''),
    text: String(item?.text || '').trim(),
    hint: String(item?.hint || '').trim(),
  }));
  if (questions.some((item, index) => item.id !== `q${index + 1}` || !item.text || item.text.length > 500 || item.hint.length > 250)) return null;
  return questions;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const code = normalizeCode(payload.access_code);
    const action = String(payload.action || '');
    if (!code) return Response.json({ error: 'Código de acesso obrigatório.' }, { status: 400 });

    const matches = await base44.asServiceRole.entities.AccessCode.filter({ code }, '-created_date', 5);
    const access = matches.find((item) => item.code === code && item.is_active !== false);
    if (!access) return Response.json({ error: 'Código inválido ou desativado.' }, { status: 401 });

    const course = access.course || 'tcc';
    const requestedCourse = String(payload.course || course);
    if (requestedCourse !== course && access.profile_category !== 'teacher') return Response.json({ error: 'Este código não possui acesso a esse curso.' }, { status: 403 });
    const moduleCount = COURSE_MODULE_COUNTS[course];
    if (!moduleCount) return Response.json({ error: 'Curso sem grade de ofensivas.' }, { status: 400 });
    const date = new Date().toISOString().slice(0, 10);
    const studentKey = await studentKeyFor(code);
    const challenges = base44.asServiceRole.entities.DailyChallenge;

    const moduleNumber = Number(payload.module_number);
    if (!Number.isInteger(moduleNumber) || moduleNumber < 1 || moduleNumber > moduleCount) {
      return Response.json({ error: 'Módulo inválido para este curso.' }, { status: 400 });
    }

    const query = { student_key: studentKey, course, module_number: moduleNumber };
    const existing = await challenges.filter(query, '-created_date', 1);
    const currentChallenge = existing[0] || null;
    const studentIdentifier = access.student_email || access.id;
    const priorResponses = currentChallenge
      ? await base44.asServiceRole.entities.DailyChallengeResponse.filter({ challenge_id: currentChallenge.id, student_email: studentIdentifier }, '-created_date', 1)
      : [];
    const priorResponse = priorResponses[0] || null;
    const completed = Math.max(Number(priorResponse?.questions_answered) || 0, Array.isArray(priorResponse?.answers) ? priorResponse.answers.length : 0) >= 25;

    if (action === 'load') return Response.json({ success: true, challenge: currentChallenge, completed });
    if (action !== 'generate') return Response.json({ error: 'Ação inválida.' }, { status: 400 });
    if (currentChallenge && !completed) return Response.json({ success: true, created: false, challenge: currentChallenge, completed: false });

    const moduleTitle = String(payload.module_title || '').trim();
    const questions = normalizeQuestions(payload.questions);
    if (!moduleTitle || moduleTitle.length > 180 || !questions) {
      return Response.json({ error: 'O módulo precisa fornecer cinco temas e 25 questões válidas.' }, { status: 400 });
    }

    const record = await challenges.create({
      date,
      course,
      module_number: moduleNumber,
      lesson_id: `module-${moduleNumber}`,
      lesson_ref: moduleTitle,
      student_key: studentKey,
      questions,
      created_by_admin: 'student-self-generated',
    });
    return Response.json({ success: true, created: true, challenge: record });
  } catch (error) {
    return Response.json({ error: error?.message || 'Não foi possível gerar a ofensiva.' }, { status: 500 });
  }
}