// Relatórios com service role só podem ser acessados por um administrador
// autenticado pelo Base44. Campos do corpo, inclusive automation/admin_email,
// não são prova de identidade. A RLS das entidades ainda precisa ser validada.
export async function getNativeUser(base44) {
  return base44.auth.me().catch((error) => {
    const status = error?.status || error?.response?.status;
    if (status === 401 || status === 403) return null;
    throw error;
  });
}

export async function isNativeAdmin(base44) {
  return (await getNativeUser(base44))?.role === 'admin';
}

export async function handleAdminReport(req, createClientFromRequest, buildReport) {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await isNativeAdmin(base44))) {
      return Response.json({ success: false, error: 'Acesso restrito a administradores autenticados no Base44.' }, { status: 403 });
    }
    const payload = await req.json().catch(() => ({}));
    const report = await buildReport(base44.asServiceRole.entities, payload);
    return Response.json(report);
  } catch (error) {
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
