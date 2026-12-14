import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { X, Sparkles, Loader2, CheckCircle2, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import { generateApostilaLesson } from '@/lib/apostilaLessonGenerator';

const MODULE_SIZE = 5;

export default function ModuleBatchGenerator({ chapters, courseTitle, onClose, onPublish, saving = false }) {
  const eligibleModules = useMemo(() => chapters.filter((chapter) => chapter.lessons?.length === MODULE_SIZE), [chapters]);
  const [moduleId, setModuleId] = useState(eligibleModules[0]?.id || '');
  const [drafts, setDrafts] = useState([]);
  const [stage, setStage] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const selectedModule = eligibleModules.find((item) => item.id === moduleId) || null;
  const completed = drafts.length === MODULE_SIZE && drafts.every(Boolean);
  const allValid = completed && drafts.every((draft) => draft.status === 'ready' && draft.issues.length === 0);
  const publishable = allValid && confirmed;

  const generateModule = async () => {
    if (!selectedModule || busy || saving) return;
    setBusy(true);
    setConfirmed(false);
    const nextDrafts = [...drafts];
    const setDraftAt = (index, draft) => {
      nextDrafts[index] = draft;
      setDrafts([...nextDrafts]);
    };
    let activeIndex = 0;

    try {
      for (let index = 0; index < selectedModule.lessons.length; index += 1) {
        activeIndex = index;
        const lesson = selectedModule.lessons[index];
        const existingDraft = nextDrafts[index];
        if (existingDraft?.status === 'ready' && existingDraft.issues.length === 0) continue;

        setStage(`Aula ${index + 1}/${MODULE_SIZE}: iniciando geração...`);
        const generated = await generateApostilaLesson({
          lesson,
          courseTitle,
          onStage: (message) => setStage(`Aula ${index + 1}/${MODULE_SIZE}: ${message}`),
        });
        const issues = generated.validation.issues;
        const draft = {
          chapterId: selectedModule.id,
          lessonId: lesson.id,
          title: lesson.title,
          topics: generated.topics,
          content: generated.content,
          issues,
          status: generated.validation.valid ? 'ready' : 'needs-fix',
          attempts: (existingDraft?.attempts || 0) + 1,
        };
        setDraftAt(index, draft);
        if (issues.length) throw new Error(`A aula "${lesson.title}" precisa de nova geração: ${issues.join(' ')}`);
      }

      setStage('');
      toast.success('As cinco aulas foram geradas individualmente com o mesmo processo do gerador de capítulo.');
    } catch (error) {
      const lesson = selectedModule.lessons[activeIndex];
      const previous = nextDrafts[activeIndex];
      setDraftAt(activeIndex, {
        chapterId: selectedModule.id,
        lessonId: lesson.id,
        title: lesson.title,
        topics: previous?.topics || [],
        content: previous?.content || '',
        issues: [error?.message || 'Não foi possível gerar esta aula.'],
        status: 'needs-fix',
        attempts: previous?.attempts || 0,
      });
      setStage('');
      toast.error(error?.message || 'Não foi possível concluir o módulo. As aulas aprovadas foram mantidas.');
    } finally {
      setBusy(false);
    }
  };

  const publishModule = async () => {
    if (!publishable || busy || saving) return;
    setBusy(true);
    try {
      await onPublish(drafts.map(({ chapterId, lessonId, content }) => ({ chapterId, lessonId, content })));
      toast.success('As cinco aulas foram publicadas na apostila.');
      onClose();
    } catch (error) {
      toast.error(error?.message || 'Falha ao publicar o módulo. Os rascunhos continuam nesta janela.');
    } finally {
      setBusy(false);
    }
  };

  if (!eligibleModules.length) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold">Gerador de módulo completo</h2>
          <p className="mt-2 text-sm text-muted-foreground">Não há módulos com exatamente cinco aulas nesta apostila. O gerador em lote não altera módulos com outra quantidade de aulas.</p>
          <Button className="mt-4" onClick={onClose}>Fechar</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-violet-500/30 bg-card shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-5">
          <div>
            <h2 className="text-lg font-bold text-foreground">Gerador de módulo completo</h2>
            <p className="text-xs text-muted-foreground">5 aulas em sequência · geradas individualmente · publicação conjunta</p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} disabled={busy || saving} aria-label="Fechar"><X size={16} /></Button>
        </div>

        <div className="space-y-4 p-5">
          <label className="block space-y-1.5 text-xs font-semibold text-muted-foreground">
            Módulo com cinco aulas
            <select value={moduleId} disabled={busy || saving} onChange={(event) => { setModuleId(event.target.value); setDrafts([]); setConfirmed(false); }} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground">
              {eligibleModules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
            </select>
          </label>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 text-xs leading-relaxed text-muted-foreground">
            Cada aula usa seu próprio texto-base, título e foco. O módulo repete o mesmo planejamento de seis tópicos, redação e revisão por tópico usado em “Reescrever capítulo”; nada é publicado até a confirmação.
          </div>

          <Button onClick={generateModule} disabled={busy || saving || !selectedModule} className="gap-2">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {busy ? (stage || 'Processando módulo...') : drafts.length ? 'Continuar / corrigir pendências' : 'Gerar as cinco aulas'}
          </Button>

          {drafts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Progresso do lote</span>
                <span>{drafts.length}/{MODULE_SIZE} aulas</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${(drafts.length / MODULE_SIZE) * 100}%` }} /></div>
              {drafts.map((draft, index) => (
                <div key={draft.lessonId} className="rounded-xl border border-border p-3">
                  <div className="flex items-start gap-2">
                    {draft.status !== 'ready' || draft.issues.length ? <AlertTriangle size={16} className="mt-0.5 text-amber-500" /> : <CheckCircle2 size={16} className="mt-0.5 text-emerald-500" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{index + 1}. {draft.title}</p>
                      <p className="text-xs text-muted-foreground">{draft.topics.length} tópicos · {draft.topics.reduce((sum, topic) => sum + topic.paragraphs.length, 0)} parágrafos · {draft.status === 'ready' && !draft.issues.length ? `pronta · ${draft.attempts || 1} geração(ões)` : `${draft.issues.length} pendência(s)`}</p>
                      {draft.issues.length > 0 && <ul className="mt-2 list-disc pl-4 text-xs text-amber-500">{draft.issues.slice(0, 8).map((issue, issueIndex) => <li key={issueIndex}>{issue}</li>)}</ul>}
                    </div>
                  </div>
                  {draft.content && <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-medium text-violet-400">Pré-visualizar conteúdo da aula</summary>
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-secondary/30 p-3 text-xs leading-relaxed">{draft.content}</pre>
                  </details>}
                </div>
              ))}
            </div>
          )}

          {completed && allValid && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-sm font-semibold text-emerald-500">
              <CheckCircle2 size={16} /> As cinco aulas foram geradas e passaram pela conferência estrutural individual.
            </div>
          )}

          {completed && !allValid && <p className="text-xs text-amber-500">A publicação está bloqueada. Use “Continuar / corrigir pendências”; as aulas prontas serão mantidas e apenas as pendentes serão geradas novamente.</p>}

          {completed && allValid && (
            <label className="flex items-start gap-2 rounded-xl border border-border p-3 text-xs text-muted-foreground">
              <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-0.5" />
              Revisei a prévia das cinco aulas e autorizo a publicação conjunta na apostila.
            </label>
          )}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button onClick={publishModule} disabled={!publishable || busy || saving} className="gap-2">
              {saving || busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Publicar as cinco aulas
            </Button>
            <Button variant="outline" onClick={generateModule} disabled={busy || saving} className="gap-2"><RefreshCw size={14} /> Corrigir / continuar lote</Button>
            <Button variant="ghost" onClick={onClose} disabled={busy || saving}>Fechar</Button>
          </div>
        </div>
      </div>
    </div>
  );
}