import React from 'react';
import { Loader2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PersonalOffensiveControls({ courseTitle, modules, selectedModuleId, onModuleChange, onGenerate, generating, hasChallenge, completed }) {
  return (
    <section className="mb-4 rounded-2xl border border-orange-500/20 bg-card p-4">
      <p className="text-sm font-bold text-foreground">Minha ofensiva · {courseTitle}</p>
      <label className="mt-3 grid gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wide text-muted-foreground">Escolha o módulo</span>
        <select value={selectedModuleId} onChange={(event) => onModuleChange(event.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-orange-400">
          {modules.map((module) => <option key={module.id} value={module.id}>Módulo {module.moduleNumber} · {module.label}</option>)}
        </select>
      </label>
      <Button onClick={onGenerate} disabled={generating || modules.length === 0} size="sm" className="mt-3 w-full gap-2 bg-orange-500 text-white hover:bg-orange-600">
        {generating ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
        {generating ? 'Preparando sua ofensiva…' : completed ? 'Gerar nova ofensiva' : hasChallenge ? 'Continuar neste módulo' : 'Gerar minha ofensiva'}
      </Button>
      <p className="mt-2 text-[11px] text-muted-foreground">25 etapas, 5 baús e 1 ponto por ofensiva concluída. O progresso fica salvo até concluir; a geração não usa créditos de IA.</p>
    </section>
  );
}