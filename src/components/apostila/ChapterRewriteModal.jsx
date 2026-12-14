/**
 * ChapterRewriteModal — gerador estruturado de aulas para a apostila.
 * Usa diretamente o modelo GPT Luna 6, corrige divergências com novas chamadas
 * à IA e só salva conteúdo realmente produzido pela integração.
 */
import React, { useMemo, useState } from 'react';
import { Sparkles, Loader2, X, Wand2, Save, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { parseLesson, analyzeLesson, TOPIC_COUNT, PARAGRAPHS_PER_TOPIC, MIN_WORDS, MAX_WORDS } from '@/lib/apostilaStructure';
import { generateApostilaLesson } from '@/lib/apostilaLessonGenerator';

export default function ChapterRewriteModal({ chapters, courseTitle, onClose, onSave, saving }) {
  const [chapterId, setChapterId] = useState(chapters[0]?.id || '');
  const [lessonId, setLessonId] = useState(chapters[0]?.lessons?.[0]?.id || '');
  const [generating, setGenerating] = useState(false);
  const [rewritten, setRewritten] = useState('');
  const [stage, setStage] = useState('');
  const [autoSaveFailed, setAutoSaveFailed] = useState(false);

  const chapter = useMemo(() => chapters.find((item) => item.id === chapterId) || null, [chapters, chapterId]);
  const lesson = useMemo(() => chapter?.lessons.find((item) => item.id === lessonId) || null, [chapter, lessonId]);
  const structure = useMemo(() => (rewritten ? analyzeLesson(parseLesson(rewritten)) : null), [rewritten]);
  const lessonTitle = lesson?.title || 'Aula da apostila';

  const clearDraft = () => {
    setRewritten('');
    setAutoSaveFailed(false);
  };

  const handleChapterChange = (nextChapterId) => {
    setChapterId(nextChapterId);
    const nextChapter = chapters.find((item) => item.id === nextChapterId);
    setLessonId(nextChapter?.lessons?.[0]?.id || '');
    clearDraft();
  };

  const handleGenerate = async () => {
    if (!lesson || generating || saving) return;
    setGenerating(true);
    clearDraft();
    try {
      setStage('Iniciando geração com GPT Luna 6...');
      const generated = await generateApostilaLesson({ lesson, courseTitle, onStage: setStage });
      setRewritten(generated.content);

      setStage('Conteúdo validado. Salvando na apostila...');
      try {
        await onSave({ chapterId: chapter.id, lessonId: lesson.id, content: generated.content });
      } catch (error) {
        setAutoSaveFailed(true);
        toast.error(`O texto ficou pronto, mas o salvamento automático falhou${error?.message ? `: ${error.message}` : '.'} Você pode tentar salvar novamente.`);
      }
    } catch (error) {
      toast.error(error?.message || 'Não foi possível gerar o texto com GPT Luna 6.');
    } finally {
      setGenerating(false);
      setStage('');
    }
  };

  const handleSave = async () => {
    if (!chapter || !lesson || !rewritten.trim() || saving) return;
    try {
      await onSave({ chapterId: chapter.id, lessonId: lesson.id, content: rewritten.trim() });
      setAutoSaveFailed(false);
    } catch (error) {
      setAutoSaveFailed(true);
      toast.error(error?.message || 'Não foi possível salvar o texto na apostila.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-violet-500/30 bg-card shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700">
              <Wand2 size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Gerar aula da apostila com GPT Luna 6</h2>
              <p className="text-xs text-muted-foreground">Planejamento, redação e revisão usam o modelo da Luna · ajuste automático · salvamento</p>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} disabled={generating || saving} aria-label="Fechar">
            <X size={16} />
          </Button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
              Capítulo (módulo)
              <select disabled={generating || saving} value={chapterId} onChange={(event) => handleChapterChange(event.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground">
                {chapters.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
              Aula
              <select disabled={generating || saving} value={lessonId} onChange={(event) => { setLessonId(event.target.value); clearDraft(); }} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-normal text-foreground">
                {(chapter?.lessons || []).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </label>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 text-xs leading-relaxed text-muted-foreground">
            O gerador solicita redação técnica e didática ao GPT Luna 6, valida o formato e faz até duas rodadas de revisão com a própria IA. Falhas de integração não são convertidas em texto repetido da aula-base.
          </div>

          <Button onClick={handleGenerate} disabled={generating || saving || !lesson} className="gap-2">
            {generating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {generating ? (stage || 'Gerando...') : rewritten ? 'Gerar outra versão' : 'Gerar, revisar e salvar'}
          </Button>

          {rewritten && (
            <div className="space-y-3">
              {structure && (
                <div className={`space-y-2 rounded-xl border p-3 text-xs font-medium ${structure.valid
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-400'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    {structure.valid ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                    <span>{structure.topicCount}/{TOPIC_COUNT} tópicos</span>
                    <span>·</span>
                    <span>{structure.paragraphCount}/{TOPIC_COUNT * PARAGRAPHS_PER_TOPIC} parágrafos</span>
                    <span>·</span>
                    <span>{structure.outOfRange} fora da faixa de {MIN_WORDS}–{MAX_WORDS} palavras</span>
                  </div>
                  {structure.valid && <p className="font-normal">Contagem por tópico: {structure.topicWordTotals.join(' · ')} palavras no corpo (sem contar os títulos).</p>}
                  {!structure.valid && <p className="font-normal">O texto foi ajustado e a conferência não bloqueia o salvamento.</p>}
                </div>
              )}
              {autoSaveFailed && <p role="alert" className="text-xs text-amber-500">O rascunho permanece nesta janela. Use “Salvar na apostila” para tentar novamente.</p>}
              <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border bg-secondary/20 p-4 text-sm leading-relaxed text-foreground/90">
                {rewritten}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={handleSave} disabled={saving || generating || !rewritten.trim()} className="gap-1.5">
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  {saving ? 'Salvando...' : autoSaveFailed ? 'Tentar salvar novamente' : 'Salvar na apostila'}
                </Button>
                <Button size="sm" variant="outline" onClick={handleGenerate} disabled={generating || saving} className="gap-1.5">
                  <RefreshCw size={13} /> Gerar outra versão
                </Button>
                <Button size="sm" variant="ghost" onClick={onClose} disabled={saving || generating}>Cancelar</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}