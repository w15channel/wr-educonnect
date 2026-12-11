import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, UserRound } from 'lucide-react';
import useProfileCompletion from '@/hooks/useProfileCompletion';

export default function ProfileChecklistItem({ session, profilePath }) {
  const { missing, isLoading, isError } = useProfileCompletion(session);
  if (!session || session.role === 'admin') return null;
  const complete = !isLoading && !isError && missing.length === 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm" aria-labelledby="profile-checklist-title">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {complete ? <CheckCircle2 size={20} /> : <UserRound size={20} />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 id="profile-checklist-title" className="font-bold text-foreground">Dados do aluno</h3>
          {isLoading ? <p className="mt-1 text-sm text-muted-foreground">Verificando os dados salvos...</p>
            : isError ? <p className="mt-1 text-sm text-muted-foreground">Não foi possível verificar o cadastro agora.</p>
              : complete ? <p className="mt-1 text-sm text-green-700 dark:text-green-300">Concluído. Seus dados já estão preenchidos.</p>
                : <>
                  <p className="mt-1 text-sm text-muted-foreground">Faltam {missing.length} dado(s): {missing.map((step) => step.label).join(', ')}.</p>
                  <Link to={profilePath} className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Completar dados</Link>
                </>}
          {isLoading && <Loader2 size={16} className="mt-2 animate-spin text-muted-foreground" aria-label="Carregando" />}
        </div>
      </div>
    </section>
  );
}