import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSession, setSession as persistSession, clearSession } from '@/lib/customAuth';
import { base44 } from '@/api/base44Client';
import { queryClientInstance } from '@/lib/query-client';

const CustomAuthContext = createContext();

/**
 * Link de acesso direto: /?acesso=EDU-XXXX-XXXX
 * O aluno clica no atalho enviado pela coordenação e cai direto na dashboard,
 * já com o acesso lembrado neste dispositivo (a caixinha "Lembrar acesso"
 * aparece marcada com o código dele caso saia da conta).
 *
 * Parâmetro opcional redirect: /?acesso=EDU-XXXX-XXXX&redirect=/checklist
 * Quando presente, o aluno é levado direto para a página indicada após o login,
 * em vez de passar pelo lobby.
 */
async function loginFromAccessLink() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('acesso') || params.get('code');
  if (!raw) return null;

  const code = raw.trim().toUpperCase().replace(/\s+/g, '');
  const redirect = params.get('redirect') || params.get('ir');
  try {
    const response = await base44.functions.invoke('siteLogin', { mode: 'student', code });
    const session = response.data.session;
    persistSession(session, { remember: true });
    localStorage.setItem('wr_remember_student_code', 'yes');
    localStorage.setItem('wr_saved_student_code', code);
    // Redireciona para a página solicitada ou para o lobby se não houver redirect
    const target = redirect ? `/${redirect.replace(/^\/+/, '')}` : '/lobby';
    window.history.replaceState({}, '', target);
    return session;
  } catch {
    // Código inválido/desativado — segue para a tela de login normal.
    window.history.replaceState({}, '', '/');
    return null;
  }
}

/** A sessão local administrativa só é exibida após validação nativa no backend. */
async function checkGoogleAuth() {
  let user;
  try {
    user = await base44.auth.me();
  } catch (error) {
    const status = error?.status || error?.response?.status;
    return { session: null, error: status === 401 || status === 403 ? null : 'Não foi possível confirmar a autenticação administrativa. Tente novamente.' };
  }
  if (!user?.email) return { session: null, error: null };

  try {
    const response = await base44.functions.invoke('siteLogin', { mode: 'admin_google' });
    const session = response?.data?.session;
    if (session?.role === 'admin' && session.email) return { session, error: null };
    return { session: null, error: 'Não foi possível confirmar o papel de administrador no Base44.' };
  } catch (error) {
    return { session: null, error: error?.response?.data?.error || 'Não foi possível confirmar o papel de administrador no Base44. Tente novamente.' };
  }
}

export function CustomAuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminLoginError, setAdminLoginError] = useState('');

  useEffect(() => {
    (async () => {
      // 1. Verifica link de acesso direto (?acesso=EDU-XXXX)
      const fromLink = await loginFromAccessLink();
      if (fromLink) {
        setSession(fromLink);
        setLoading(false);
        return;
      }

      // 2. Sessões de aluno continuam usando o fluxo por código existente.
      // Uma sessão admin antiga não é prova de que o token ainda é válido.
      const existing = getSession();
      if (existing && existing.role !== 'admin') {
        setSession(existing);
        setLoading(false);
        return;
      }

      // 3. Retorno do Google ou sessão admin armazenada: revalidar no servidor.
      const result = await checkGoogleAuth();
      if (result.session) {
        const sameAdmin = String(existing?.email || '').trim().toLowerCase() === String(result.session.email).trim().toLowerCase();
        const verified = { ...result.session, course: sameAdmin ? existing?.course || null : null };
        queryClientInstance.clear();
        persistSession(verified, { remember: true });
        setSession(verified);
      } else {
        if (existing?.role === 'admin') {
          clearSession();
          queryClientInstance.clear();
        }
        setAdminLoginError(result.error || (existing?.role === 'admin' ? 'Sua sessão administrativa não pôde ser confirmada. Entre novamente com Google.' : ''));
        setSession(null);
      }
      setLoading(false);
    })();
  }, []);

  const login = () => {
    // A mesma chave de consulta pode ter sido preenchida pela sessão anterior.
    // Esvazie o cache antes de trocar pessoa, função ou matrícula.
    queryClientInstance.clear();
    setAdminLoginError('');
    setSession(getSession());
  };

  const logout = () => {
    clearSession();
    queryClientInstance.clear();
    setAdminLoginError('');
    setSession(null);
    // Também encerra o token/cookie nativo; caso contrário um reload poderia
    // restaurar automaticamente a sessão administrativa anterior.
    if (session?.role === 'admin') base44.auth.logout('/');
  };

  return (
    <CustomAuthContext.Provider value={{ session, loading, login, logout, adminLoginError, isAdmin: session?.role === 'admin', isStudent: session?.role !== 'admin' }}>
      {children}
    </CustomAuthContext.Provider>
  );
}

export function useCustomAuth() {
  return useContext(CustomAuthContext);
}