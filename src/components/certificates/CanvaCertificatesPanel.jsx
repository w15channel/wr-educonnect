import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderOpen,
  Link2,
  Loader2,
  PencilLine,
  Search,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CANVA_FOLDER,
  CERTIFICATE_IDENTITIES,
  WR_ENTITY,
  normalizeCanvaInput,
  resolveCanvaLink,
} from '@/lib/certificateIdentity';

const LINKS_STORAGE_KEY = 'wr_cert_canva_links';

function loadLinkOverrides() {
  try {
    const raw = window.localStorage.getItem(LINKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLinkOverrides(overrides) {
  try {
    window.localStorage.setItem(LINKS_STORAGE_KEY, JSON.stringify(overrides));
    return true;
  } catch {
    return false;
  }
}

/**
 * Painel administrativo dos certificados do Canva: um design por curso do
 * portal, com a identidade WR-EDU + a identidade de cada curso (cor, lema,
 * motivo visual e arte). "Usar no gerador" aplica essa identidade ao
 * certificado que está sendo emitido; "Abrir no Canva" abre a arte-mãe do
 * curso para edição.
 */
export default function CanvaCertificatesPanel({ onUseCourse }) {
  const [search, setSearch] = useState('');
  const [overrides, setOverrides] = useState({});
  const [editingSlug, setEditingSlug] = useState(null);
  const [linkDraft, setLinkDraft] = useState('');

  useEffect(() => { setOverrides(loadLinkOverrides()); }, []);

  const linkedCount = useMemo(
    () => CERTIFICATE_IDENTITIES.filter((identity) => resolveCanvaLink(identity, overrides).designId).length,
    [overrides],
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return CERTIFICATE_IDENTITIES;
    return CERTIFICATE_IDENTITIES.filter((identity) =>
      [identity.title, identity.qualification, identity.tagline, identity.motif, identity.divisionLabel]
        .join(' ').toLowerCase().includes(term),
    );
  }, [search]);

  const handleSaveLink = (identity) => {
    const designId = normalizeCanvaInput(linkDraft);
    if (!designId) {
      toast.error('Cole o ID ou a URL do design do Canva.');
      return;
    }
    const next = { ...overrides, [identity.slug]: { designId } };
    setOverrides(next);
    if (!saveLinkOverrides(next)) {
      toast.error('Não foi possível salvar o vínculo neste navegador.');
      return;
    }
    setEditingSlug(null);
    setLinkDraft('');
    toast.success(`Design do Canva vinculado a ${identity.qualification}.`);
  };

  const handleCopyLink = async (link) => {
    if (!link?.viewUrl) return;
    try {
      await navigator.clipboard.writeText(link.viewUrl);
      toast.success('Link do Canva copiado.');
    } catch {
      toast.error('Não foi possível copiar o link.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 text-sm font-black text-foreground">
              <Award size={16} className="text-amber-500" />
              Certificados no Canva — um por curso do portal
            </h3>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">
              Cada curso tem seu próprio design na pasta do Canva, com a identidade da{' '}
              <strong>{WR_ENTITY.name}</strong> (azul-marinho e dourado) e a identidade do curso
              (cor do tema, lema e motivo visual da arte). O site emite o PDF/PNG com a mesma
              identidade — nome do aluno, QR Code e verso acadêmico — e guarda o design usado
              no campo <span className="font-mono">template_id</span> do registro.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 size={13} /> {linkedCount}/{CERTIFICATE_IDENTITIES.length} no Canva
            </span>
            <a
              href={CANVA_FOLDER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"
            >
              <FolderOpen size={13} /> Pasta no Canva
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="relative mt-4 max-w-md">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar curso, lema ou motivo visual..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Nenhum curso encontrado para “{search}”.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((identity) => {
            const link = resolveCanvaLink(identity, overrides);
            const Icon = identity.icon;
            const isEditing = editingSlug === identity.slug;
            return (
              <article
                key={identity.slug}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:border-primary/40"
              >
                <div className="relative h-32 bg-slate-100">
                  {identity.art ? (
                    <img src={identity.art} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="h-full w-full" style={{ background: `linear-gradient(135deg, ${identity.colors.navy}, ${identity.colors.print})` }} />
                  )}
                  <div
                    className="absolute inset-x-0 bottom-0 h-14"
                    style={{ background: 'linear-gradient(to top, rgba(10,18,40,0.72), transparent)' }}
                  />
                  <div className="absolute bottom-2 left-3 right-3 flex items-center gap-2">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow"
                      style={{ backgroundColor: identity.colors.print }}
                    >
                      {Icon ? <Icon size={16} /> : <Award size={16} />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-black uppercase tracking-widest text-white">
                        {WR_ENTITY.shortName} · {identity.divisionLabel}
                      </p>
                      <p className="truncate text-[10px] italic text-white/85">{identity.tagline}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 p-4">
                  <div>
                    <h4 className="text-sm font-black leading-snug text-foreground">{identity.qualification}</h4>
                    <p className="text-xs text-muted-foreground">{identity.title}</p>
                  </div>

                  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                    <Sparkles size={13} className="mt-0.5 shrink-0" style={{ color: identity.colors.print }} />
                    <span><strong className="text-foreground">Motivo visual:</strong> {identity.motif}</span>
                  </p>

                  <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded-sm border border-black/10" style={{ backgroundColor: identity.colors.accent }} title={`Cor do tema: ${identity.colors.accent}`} />
                      Tema {identity.colors.accent}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded-sm border border-black/10" style={{ backgroundColor: identity.colors.print }} title={`Cor de impressão: ${identity.colors.print}`} />
                      Impressão {identity.colors.print}
                    </span>
                  </div>

                  {link.designId ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-2.5 py-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 size={13} /> No Canva
                      </span>
                      <span className="truncate font-mono text-[10px] text-emerald-800/70">{link.designId}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-700">
                      <Loader2 size={13} /> Design pendente no Canva — a arte do site já está vinculada
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          value={linkDraft}
                          onChange={(event) => setLinkDraft(event.target.value)}
                          placeholder="URL ou ID do design do Canva"
                          className="min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <button onClick={() => handleSaveLink(identity)} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                          Salvar
                        </button>
                        <button onClick={() => { setEditingSlug(null); setLinkDraft(''); }} className="shrink-0 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold hover:bg-secondary">
                          Cancelar
                        </button>
                      </div>
                      <p className="text-[10px] leading-relaxed text-muted-foreground">
                        Fica salvo neste navegador. Para valer para todos, informe o mesmo ID ao desenvolvedor para atualizar{' '}
                        <span className="font-mono">CANVA_LINKS_BY_COURSE</span> em <span className="font-mono">certificateIdentity.js</span>.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        onClick={() => onUseCourse?.(identity)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-90"
                        style={{ backgroundColor: identity.colors.print }}
                      >
                        <Award size={13} /> Usar no gerador
                      </button>
                      {link.designId ? (
                        <>
                          <a
                            href={link.editUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"
                          >
                            <ExternalLink size={13} /> Abrir no Canva
                          </a>
                          <button
                            onClick={() => handleCopyLink(link)}
                            title="Copiar link do Canva"
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"
                          >
                            <Copy size={13} />
                          </button>
                        </>
                      ) : null}
                      <button
                        onClick={() => { setEditingSlug(identity.slug); setLinkDraft(link.designId || ''); }}
                        title="Vincular ou trocar o design do Canva deste curso"
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"
                      >
                        <Link2 size={13} /> <PencilLine size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
