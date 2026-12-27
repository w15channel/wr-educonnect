import React from 'react';
import { ArrowRight } from 'lucide-react';
import { NEEDS } from '@/components/assinatura/needsCatalog';

const G = '#d4b96a';

export default function NeedsPicker({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {NEEDS.map((need) => {
        const active = selected === need.id;
        return (
          <button
            key={need.id}
            type="button"
            onClick={() => onSelect(active ? null : need.id)}
            aria-pressed={active}
            className="group flex h-full flex-col items-start border p-5 text-left transition-all hover:border-white/25"
            style={active
              ? { borderColor: G, background: `${G}14` }
              : { borderColor: `${G}18`, background: 'rgba(255,255,255,0.02)' }}
          >
            <span
              className="rounded-full border px-2.5 py-1 text-[9px] font-light uppercase tracking-[0.18em]"
              style={active ? { borderColor: G, color: G } : { borderColor: `${G}25`, color: `${G}90` }}
            >
              {need.stage}
            </span>

            <p className="mt-3 text-[14px] font-light leading-snug text-white/90">{need.title}</p>
            <p className="mt-2 flex-1 text-[11.5px] font-light leading-relaxed text-white/40">{need.detail}</p>

            <span className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-light uppercase tracking-[0.16em]" style={{ color: active ? G : `${G}80` }}>
              {need.courseIds.length} cursos indicados
              <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}