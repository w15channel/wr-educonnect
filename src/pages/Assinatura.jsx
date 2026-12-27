import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, Check, ChevronRight, Clock, MessageCircle, Sparkles, Users,
} from 'lucide-react';
import { BRAND_LEGAL_NAME, WR_PRIMARY_LOGO } from '@/lib/brand';
import { buildWhatsAppLink } from '@/lib/contacts';
import { buildCourseSyllabus } from '@/lib/courseSyllabus';
import SocialInitiativeNotice from '@/components/landing/SocialInitiativeNotice';
import ShareButtons from '@/components/share/ShareButtons';
import NeedsPicker from '@/components/assinatura/NeedsPicker';
import { NEEDS } from '@/components/assinatura/needsCatalog';
import { COURSE_PITCHES } from '@/components/assinatura/coursePitches';
import { absoluteUrl, OFFER_SHARE_TEXT } from '@/lib/shareLinks';

const G = '#d4b96a';
const BG = '#08080a';
const BG3 = '#101014';
const SYLLABUS = buildCourseSyllabus();
const SUBSCRIBE_MESSAGE = 'Olá! Quero assinar o acesso a todos os cursos por R$ 50,00 mensais.';

const TABS = [
  {
    id: 'profissionalizantes',
    kicker: 'Para trabalhar e atender',
    label: 'Aprenda a sua nova profissão',
    description: 'Formações técnicas com apostila, provas, prática orientada e certificação.',
  },
  {
    id: 'educacionais',
    kicker: 'Para viver melhor',
    label: 'Descubra uma nova versão sua para a vida',
    description: 'Cursos para relacionamentos, família, emoções, comunicação e carreira.',
  },
];

const INCLUDED = [
  { title: 'Todos os cursos liberados', text: 'Mais de 30 formações com uma única assinatura — sem pagar por curso.' },
  { title: 'Você conclui no seu ritmo', text: 'Sem prazo para terminar e sem mensalidade por disciplina.' },
  { title: 'Apostila, aulas e provas', text: 'Material digital, videoaulas gravadas, atividades e avaliações.' },
  { title: 'Certificação e comunidade', text: 'Certificado ao concluir e convivência com outros alunos e professores.' },
];

export default function Assinatura() {
  const [needId, setNeedId] = useState(null);
  const [tab, setTab] = useState('profissionalizantes');
  const shareUrl = absoluteUrl('/assinatura');

  useEffect(() => {
    const previous = document.title;
    document.title = 'Assinatura WR-EDU · mais de 30 cursos por R$ 50/mês';
    return () => { document.title = previous; };
  }, []);

  const selectedNeed = NEEDS.find((need) => need.id === needId) || null;
  const activeTab = TABS.find((item) => item.id === tab) || TABS[0];
  const visibleCourses = SYLLABUS.filter(
    (course) => course.division === tab && (!selectedNeed || selectedNeed.courseIds.includes(course.id)),
  );

  const handleSelectNeed = (id) => {
    setNeedId(id);
    const need = NEEDS.find((item) => item.id === id);
    if (need) {
      const professional = need.courseIds.filter(
        (courseId) => SYLLABUS.find((course) => course.id === courseId)?.division === 'profissionalizantes',
      ).length;
      setTab(professional * 2 >= need.courseIds.length ? 'profissionalizantes' : 'educacionais');
    }
    requestAnimationFrame(() => {
      document.getElementById('cursos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="min-h-screen overflow-hidden text-white" style={{ background: BG }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(circle at top left, ${G}18, transparent 45%)` }} />

      <header className="relative z-10 border-b px-6 py-6 lg:px-20" style={{ borderColor: `${G}14`, background: 'rgba(8,8,10,0.85)' }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src={WR_PRIMARY_LOGO} alt="WR" className="h-11 w-11 object-contain" />
            <div className="min-w-0">
              <p className="truncate text-sm font-light uppercase tracking-[0.18em]">{BRAND_LEGAL_NAME}</p>
              <p className="mt-1 text-[10px] font-light uppercase tracking-[0.2em]" style={{ color: `${G}80` }}>Assinatura mensal</p>
            </div>
          </Link>
          <Link to="/" className="hidden items-center gap-2 text-sm font-light text-white/50 transition-colors hover:text-white sm:inline-flex">
            <ArrowLeft size={15} /> Voltar ao site
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO */}
        <section className="px-6 py-16 lg:px-20 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2" style={{ borderColor: `${G}40`, background: `${G}10` }}>
                <Sparkles size={13} style={{ color: G }} />
                <span className="text-[10px] font-light uppercase tracking-[0.22em]" style={{ color: G }}>Promoção por tempo limitado</span>
              </div>

              <h1 className="text-4xl font-thin leading-[1.02] tracking-[-0.01em] sm:text-5xl lg:text-6xl">
                Mais de 30 cursos por
                <span className="block font-light italic" style={{ color: G }}>R$ 50 por mês</span>
              </h1>

              <div className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span className="text-xl font-light text-white/35 line-through">R$ 350,00</span>
                <span className="text-4xl font-thin" style={{ color: G }}>R$ 50,00</span>
                <span className="text-sm font-light text-white/45">por mês</span>
              </div>

              <p className="mt-4 max-w-xl text-[15px] font-light leading-relaxed text-white/55">
                Contribuição voluntária mínima de R$ 50,00 por mês. Uma assinatura, todos os cursos liberados, para você concluir no seu ritmo.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={buildWhatsAppLink(SUBSCRIBE_MESSAGE)} target="_blank" rel="noopener noreferrer" className="site-btn site-btn--solid">
                  Quero assinar agora <ChevronRight size={14} />
                </a>
                <a href="#necessidades" className="site-btn site-btn--ghost">
                  Encontrar meu curso
                </a>
              </div>

              <div className="mt-8 border-t pt-6" style={{ borderColor: `${G}14` }}>
                <p className="mb-3 text-[9px] font-light uppercase tracking-[0.24em] text-white/35">Compartilhar esta oferta</p>
                <ShareButtons url={shareUrl} text={OFFER_SHARE_TEXT} />
              </div>
            </div>

            <div className="border p-6 sm:p-8" style={{ borderColor: `${G}22`, background: `linear-gradient(180deg, ${BG3}, #0b0b0e)` }}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center border" style={{ borderColor: `${G}35`, background: `${G}12` }}>
                  <Users size={18} style={{ color: G }} />
                </div>
                <div>
                  <p className="text-[11px] font-light uppercase tracking-[0.2em] text-white/80">O que está incluído</p>
                  <p className="mt-1 text-[10.5px] font-light text-white/35">Uma assinatura para toda a plataforma</p>
                </div>
              </div>
              <div className="space-y-3">
                {INCLUDED.map((item) => (
                  <div key={item.title} className="flex items-start gap-3 border p-4" style={{ borderColor: `${G}12`, background: 'rgba(255,255,255,0.02)' }}>
                    <Check size={14} className="mt-0.5 shrink-0" style={{ color: G }} />
                    <div>
                      <p className="text-[12.5px] font-light text-white/80">{item.title}</p>
                      <p className="mt-1 text-[11px] font-light leading-relaxed text-white/40">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 text-[10.5px] font-light text-white/35">
                <Clock size={12} style={{ color: `${G}90` }} /> Condição válida enquanto durar a promoção
              </div>
            </div>
          </div>
        </section>

        {/* NECESSIDADES */}
        <section id="necessidades" className="border-y px-6 py-16 lg:px-20" style={{ borderColor: `${G}14`, background: '#0a0a0d' }}>
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 max-w-2xl">
              <p className="text-[9px] font-light uppercase tracking-[0.24em]" style={{ color: `${G}90` }}>Fale como você está vivendo</p>
              <h2 className="mt-3 text-3xl font-thin tracking-[-0.01em] sm:text-4xl">Qual destas frases é a sua hoje?</h2>
              <p className="mt-3 text-sm font-light leading-relaxed text-white/45">
                Escolha a que mais parece com o seu momento. Em um clique abrimos os cursos indicados, com o resumo da abordagem de cada um — todos já incluídos na assinatura.
              </p>
            </div>
            <NeedsPicker selected={needId} onSelect={handleSelectNeed} />
          </div>
        </section>

        {/* CURSOS */}
        <section id="cursos" className="px-6 py-16 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TABS.map((item) => {
                const active = tab === item.id;
                const count = SYLLABUS.filter((course) => course.division === item.id).length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-pressed={active}
                    className="border p-5 text-left transition-all"
                    style={active
                      ? { borderColor: G, background: `${G}14` }
                      : { borderColor: `${G}18`, background: 'rgba(255,255,255,0.02)' }}
                  >
                    <p className="text-[9px] font-light uppercase tracking-[0.22em]" style={{ color: active ? G : `${G}80` }}>{item.kicker}</p>
                    <p className="mt-2 text-lg font-light leading-snug text-white">{item.label}</p>
                    <p className="mt-2 text-[11.5px] font-light leading-relaxed text-white/40">{item.description}</p>
                    <p className="mt-3 text-[10px] font-light uppercase tracking-[0.16em]" style={{ color: `${G}80` }}>{count} cursos</p>
                  </button>
                );
              })}
            </div>

            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[9px] font-light uppercase tracking-[0.24em]" style={{ color: `${G}90` }}>
                  {selectedNeed ? `Filtro: ${selectedNeed.stage}` : activeTab.kicker}
                </p>
                <h2 className="mt-3 text-3xl font-thin tracking-[-0.01em] sm:text-4xl">
                  {selectedNeed ? selectedNeed.title : activeTab.label}
                </h2>
                {selectedNeed && (
                  <p className="mt-3 max-w-2xl text-sm font-light leading-relaxed text-white/45">{selectedNeed.detail}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="border px-3 py-2 text-[10px] font-light uppercase tracking-[0.18em] text-white/50" style={{ borderColor: `${G}18` }}>
                  {visibleCourses.length} cursos
                </span>
                {selectedNeed && (
                  <button type="button" onClick={() => setNeedId(null)} className="border px-3 py-2 text-[10px] font-light uppercase tracking-[0.18em] text-white/50 transition-colors hover:text-white" style={{ borderColor: `${G}18` }}>
                    Ver todos
                  </button>
                )}
              </div>
            </div>

            {visibleCourses.length === 0 && (
              <p className="border p-6 text-sm font-light text-white/45" style={{ borderColor: `${G}18` }}>
                Nenhum curso desta opção corresponde à necessidade escolhida. Troque de opção acima ou veja todos os cursos.
              </p>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleCourses.map((course) => (
                <article key={course.id} className="flex flex-col border p-5" style={{ borderColor: `${G}16`, background: `linear-gradient(180deg, ${BG3}, #0b0b0e)` }}>
                  <span className="h-px w-10" style={{ background: course.accent }} />
                  <h3 className="mt-3 text-[13px] font-light uppercase leading-snug tracking-[0.14em] text-white">{course.title}</h3>
                  <p className="mt-2 text-[11.5px] font-light leading-relaxed text-white/40">{course.qualification}</p>
                  <div className="mt-3 border-l pl-3" style={{ borderColor: `${G}35` }}>
                    <p className="text-[8.5px] font-light uppercase tracking-[0.2em] text-white/30">Abordagem</p>
                    <p className="mt-1.5 text-[12px] leading-snug text-white/85">{COURSE_PITCHES[course.id]?.headline || course.qualification}</p>
                    <p className="mt-1.5 text-[11.5px] font-light leading-relaxed text-white/55">{COURSE_PITCHES[course.id]?.pitch || course.description}</p>
                  </div>
                  <p className="mt-3 text-[10px] font-light uppercase tracking-[0.16em]" style={{ color: `${G}80` }}>
                    {course.moduleCount} módulos · {course.lessonCount} aulas
                  </p>
                  <div className="mt-4 flex-1" />
                  <a
                    href={buildWhatsAppLink(`Olá! Quero assinar e começar pelo curso ${course.title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-between gap-2 border px-4 py-2.5 text-[10px] font-light uppercase tracking-[0.16em] text-white/55 transition-colors hover:text-white"
                    style={{ borderColor: `${G}20` }}
                  >
                    Tenho interesse <ChevronRight size={13} />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="border-t px-6 py-16 lg:px-20" style={{ borderColor: `${G}14`, background: '#0a0a0d' }}>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-8 h-px w-24" style={{ background: `linear-gradient(90deg, transparent, ${G}80, transparent)` }} />
            <h2 className="text-3xl font-thin tracking-[-0.01em] sm:text-4xl">
              Uma assinatura. Todos os cursos.
              <span className="block font-light italic" style={{ color: G }}>R$ 50 por mês</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-relaxed text-white/45">
              Vagas com acompanhamento próximo e condição promocional por tempo limitado. Fale com a equipe para garantir o seu acesso.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href={buildWhatsAppLink(SUBSCRIBE_MESSAGE)} target="_blank" rel="noopener noreferrer" className="site-btn site-btn--solid w-full sm:w-auto">
                <MessageCircle size={14} /> Quero assinar agora
              </a>
              <Link to="/ementa-cursos" className="site-btn site-btn--ghost w-full sm:w-auto">
                <BookOpen size={14} /> Ver ementas
              </Link>
            </div>
            <div className="mx-auto mt-10 max-w-xl">
              <SocialInitiativeNotice className="text-left" />
            </div>
            <div className="mt-10 border-t pt-8" style={{ borderColor: `${G}14` }}>
              <p className="mb-4 text-[9px] font-light uppercase tracking-[0.24em] text-white/30">Indique para quem precisa</p>
              <div className="flex justify-center">
                <ShareButtons url={shareUrl} text={OFFER_SHARE_TEXT} />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}