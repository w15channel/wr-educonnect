import React from 'react';
import { ArrowRight } from 'lucide-react';

const G = '#d4b96a';

export default function DivisionSelector({ tabs, activeId, onSelect, counts }) {
  return (
    <section id="divisoes" className="border-y px-6 py-14 lg:px-20" style={{ borderColor: `${G}14`, background: '#0a0a0d' }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[9px] font-light uppercase tracking-[0.24em]" style={{ color: `${G}90` }}>Escolha por onde começar</p>
            <h2 className="mt-3 text-3xl font-thin tracking-[-0.01em] sm:text-4xl">Duas formas de usar a sua assinatura</h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-white/45">
              As duas opções estão incluídas no mesmo plano. Selecione uma agora e troque quando quiser.
            </p>
          </div>
          <a href="#cursos" className="text-[10px] font-light uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white">
            Ver os cursos
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {tabs.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                className="group border p-6 text-left transition-all"
                style={active
                  ? { borderColor: G, background: `${G}14` }
                  : { borderColor: `${G}18`, background: 'rgba(255,255,255,0.02)' }}
              >
                <p className="text-[9px] font-light uppercase tracking-[0.22em]" style={{ color: active ? G : `${G}80` }}>{item.kicker}</p>
                <p className="mt-3 text-xl font-light leading-snug text-white sm:text-2xl">{item.label}</p>
                <p className="mt-2 text-[12px] font-light leading-relaxed text-white/45">{item.description}</p>
                <div className="mt-5 flex items-center justify-between border-t pt-4" style={{ borderColor: `${G}14` }}>
                  <span className="text-[10px] font-light uppercase tracking-[0.16em]" style={{ color: `${G}90` }}>
                    {counts[item.id] || 0} cursos
                  </span>
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" style={{ color: G }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}