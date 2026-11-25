import { useCustomAuth } from '@/lib/CustomAuthContext';

/**
 * Nome legado do hook: as telas agora filtram a matrícula por `course`, em
 * vez de consultar uma lista global de e-mails ou inferir turma pelo prefixo.
 * As rotas atuais são planas; o curso selecionado na sessão é a referência.
 * Isso limita a interface, mas não substitui autorização no servidor.
 */
export default function useCourseFilteredEmails(providedSession) {
  const auth = useCustomAuth();
  const session = providedSession || auth?.session;
  return { course: session?.course || null };
}
