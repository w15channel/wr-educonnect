import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, GraduationCap, Users } from 'lucide-react';
import { PORTAL_COURSES } from '@/components/courses/portalCourses';

const G = '#d4b96a';
const BG3 = '#101014';

const DIVISIONS = [
  {
    id: 'educacionais',
    title: 'Cursos Educacionais',
    kicker: 'Para a vida',
    summary: 'Formações livres para aplicar no dia a dia: relacionamentos, família, comunicação, autoestima e organização financeira.',
    examples: ['Relacionamento para Casais', 'Criação e Educação de Filhos', 'Comunicação Assertiva', 'Autoestima e Autoimagem', 'Controle Financeiro Familiar'],
    Icon: Users,
  },
  {
    id: 'profissionalizantes',
    title: 'Cursos Profissionalizantes',
    kicker: 'Para a atuação profissional',
    summary: 'Formações técnicas com apostila, atividades e provas: das abordagens clínicas à neurociência do comportamento.',
    examples: ['Terapia Comportamental', 'Psicanálise', 'Terapia TRG', 'DBT e ACT', 'Análise do Comportamento Aplicada'],
    Icon: GraduationCap,
  },
];

const INCLUDED = ['Apostila digital', 'Videoaulas gravadas', 'Atividades e provas', 'Certificação'];

export default function CoursePlanBanners() {
  return (
    <div className="mx-auto mt-10 max-w-5xl space-y-5 text-left">
      {/* Banner principal de assinatura */}
      <div className="site-card relative overflow-hidden p-6 sm:p-8">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${G}, transparent)` }} />
        <div className="flex flex-col items-center gap-7 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
          <div className="max-w-xl">
            <p className="text-[9px] font-light uppercase tracking-[0.3em]" style={{ color: `${G}90` }}>Promoção por tempo limitado</p>
            <div className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 lg:justify-start">
              <span className="text-lg font-light text-white/35 line-through">R$ 350,00</span>
              <span className="text-[30px] font-thin leading-none sm:text-4xl" style={{ color: G }}>R$ 50,00</span>
              <span className="text-[12px] font-light text-white/40">por mês</span>
            </div>
            <p className="mt-3 text-[13.5px] font-light leading-relaxed text-white/60">
              Pela <strong className="font-medium text-white/85">contribuição voluntária mínima de R$ 50,00 por mês</strong>, você assina mais de 30 cursos para concluir no seu ritmo.
            </p>
            <p className="mt-2 text-[11.5px] font-light leading-relaxed text-white/35">
              Uma assinatura, todos os cursos liberados — sem cobrança por curso e sem prazo para terminar.
            </p>
          </div>

          <div className="w-full shrink-0 border p-5 lg:w-[290px]" style={{ borderColor: `${G}22`, background: 'rgba(255,255,255,0.02)' }}>
            <p className="mb-3 text-[9px] font-light uppercase tracking-[0.24em] text-white/35">Incluído na assinatura</p>
            <div className="space-y-2">
              {INCLUDED.map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[11.5px] font-light text-white/55">
                  <Check size={12} style={{ color: G }} className="shrink-0" />
                  {item}
                </div>
              ))}
            </div>
            <Link
              to="/assinatura"
              className="mt-4 flex items-center justify-center gap-2 border py-2.5 text-[10px] font-light uppercase tracking-[0.16em] text-white/55 transition-colors hover:text-white"
              style={{ borderColor: `${G}22` }}
            >
              Conhecer a assinatura <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Dois banners: divisões do catálogo */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {DIVISIONS.map((division) => {
          const count = PORTAL_COURSES.filter((course) => course.division === division.id).length;
          return (
            <div key={division.id} className="site-card flex flex-col p-6" style={{ background: `linear-gradient(180deg, ${BG3}, #0d0d10)` }}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border" style={{ borderColor: `${G}30`, background: `linear-gradient(160deg, ${G}14, transparent)` }}>
                    <division.Icon size={17} style={{ color: G }} />
                  </div>
                  <div>
                    <p className="text-[8.5px] font-light uppercase tracking-[0.24em]" style={{ color: `${G}85` }}>{division.kicker}</p>
                    <h3 className="mt-0.5 text-[12px] font-light uppercase tracking-[0.18em] text-white">{division.title}</h3>
                  </div>
                </div>
                <div className="shrink-0 border px-2.5 py-1 text-center" style={{ borderColor: `${G}25` }}>
                  <p className="font-mono text-sm font-light leading-none" style={{ color: G }}>{count}</p>
                  <p className="mt-1 text-[7.5px] uppercase tracking-[0.18em] text-white/30">cursos</p>
                </div>
              </div>

              <p className="text-[11.5px] font-light leading-relaxed text-white/45">{division.summary}</p>

              <div className="mt-4 flex-1 space-y-1.5">
                {division.examples.map((example) => (
                  <div key={example} className="flex items-start gap-2.5 text-[11px] font-light leading-snug text-white/40">
                    <span className="mt-[6px] h-px w-2.5 shrink-0" style={{ background: `${G}90` }} />
                    {example}
                  </div>
                ))}
              </div>

              <a
                href="/ementa-cursos"
                className="mt-5 flex w-full items-center justify-center border py-2.5 text-[10px] font-light uppercase tracking-[0.18em] text-white/45 transition-colors hover:border-[#d4b96a]/40 hover:text-white/75"
                style={{ borderColor: `${G}18` }}
              >
                Ver todas as ementas
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}