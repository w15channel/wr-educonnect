import React from 'react';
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
            className="group flex h-full flex-col items-start border p-5 text-left transition-all"
            style={active
              ? { borderColor: G, background: `${G}14` }
              : { borderColor: `${G}18`, background: 'rgba(255,255,255,0.02)' }}
          >
            <p className="text-[9px] font-light uppercase tracking-[0.22em]" style={{ color: `${G}90` }}>
              {active ? 'Selecionado' : 'Necessidade'}
            </p>
            <p className="mt-2 text-[13.5px] font-light leading-snug text-white/85">{need.label}</p>
            <p className="mt-2 text-[11.5px] font-light leading-relaxed text-white/40">{need.description}</p>
            <span className="mt-3 text-[10px] font-light uppercase tracking-[0.18em]" style={{ color: active ? G : `${G}70` }}>
              {need.courseIds.length} cursos indicados
            </span>
          </button>
        );
      })}
    </div>
  );
}