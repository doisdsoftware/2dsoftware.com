import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { INNOVATIONS } from '../constants/innovations';
import { LEGAL } from '../constants/legal';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { useScrollChapters } from '../utils/useScrollChapters';
import ChapterNav from './ChapterNav';
import serra from '../assets/mapa/serra.webp';
import serraSmall from '../assets/mapa/serra-m.webp';

const InnovationScene = React.lazy(() => import('./InnovationScene'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Se a cena 3D falhar, a foto da serra e os textos continuam visíveis. */
class SceneBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  declare props: { children: React.ReactNode };
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** A abertura mais um capítulo para cada sistema. */
const COUNT = INNOVATIONS.length + 1;
const NAV = INNOVATIONS.map(({ id, short }) => ({ id, label: short }));

const chapterState = (i: number, index: number) => (i === index ? 'on' : i < index ? 'before' : 'after');

const Hero: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  const { progress, chapter, index, goTo } = useScrollChapters(ref, COUNT);
  const [start, setStart] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const webgl = useMemo(hasWebGL, []);
  const onReady = useCallback(() => setReady(true), []);
  const intro = index === 0;

  // O texto e a foto aparecem primeiro; a cena 3D entra depois.
  useEffect(() => {
    const id = window.setTimeout(() => setStart(true), 250);
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (el) io.observe(el);
    return () => {
      window.clearTimeout(id);
      io.disconnect();
    };
  }, []);

  return (
    <section
      id="inicio"
      ref={ref}
      aria-label="Apresentação"
      data-stage
      className="relative"
      style={{ height: `${100 + (COUNT - 1) * 80}svh`, padding: 0 }}
    >
      <div className="hero sticky top-0 isolate h-[100svh] overflow-hidden">
        <picture
          className="hero-land pointer-events-none absolute inset-x-0 bottom-0"
          data-hidden={ready || !intro}
          aria-hidden
        >
          <source media="(max-width: 767px)" srcSet={serraSmall} />
          <img src={serra} alt="" className="h-full w-full object-cover object-top" />
        </picture>
        <div className="hero-scene absolute inset-0" data-ready={ready} aria-hidden>
          {start && webgl && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <InnovationScene progress={progress} chapter={chapter} active={visible} onReady={onReady} />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <div className="hero-shade hero-shade-intro pointer-events-none absolute inset-0" data-on={intro} aria-hidden />
        <div className="hero-shade hero-shade-chapter pointer-events-none absolute inset-0" data-on={!intro} aria-hidden />

        <div className="container pointer-events-none relative mx-auto h-full px-4 pb-6 pt-24 sm:px-6 lg:pb-0 lg:pt-20">
          <div className="grid h-full pb-14 lg:pb-16">
            <div
              className="innovation-copy max-w-xl self-start [grid-area:1/1] lg:self-center"
              data-state={chapterState(0, index)}
              aria-hidden={!intro}
            >
              <h1 className="hero-title mb-4 text-[2.5rem] font-extrabold leading-[1.04] text-white sm:text-6xl lg:mb-5 lg:text-[3.9rem] xl:text-[4.6rem]">
                Software de alto impacto
              </h1>
              <p className="hero-copy mb-6 max-w-[42ch] text-base leading-relaxed text-slate-200 sm:text-lg lg:mb-8">
                Interfaces claras, código escalável e produtos que resolvem o dia a dia de negócios reais.
              </p>
              <div className="hero-cta pointer-events-auto flex flex-wrap gap-2.5 sm:gap-3">
                <a
                  href={LEGAL.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={intro ? 0 : -1}
                  className="pressable inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-white px-3 text-sm font-bold min-[380px]:px-3.5 min-[380px]:text-[15px] sm:text-base text-ink hover:bg-sky-100 sm:px-6"
                >
                  <MessageCircle className="h-5 w-5 text-emerald" aria-hidden />
                  Pedir um orçamento
                </a>
                <a
                  href="#sistemas"
                  onClick={(e) => handleInternalHashClick(e, '#sistemas')}
                  tabIndex={intro ? 0 : -1}
                  className="pressable group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-3 text-sm font-bold min-[380px]:px-3.5 min-[380px]:text-[15px] sm:text-base text-white hover:bg-white/20 sm:px-6"
                >
                  Ver sistemas
                  <ArrowRight className="cta-arrow hidden h-5 w-5 min-[380px]:block" aria-hidden />
                </a>
              </div>
            </div>

            {INNOVATIONS.map((item, i) => {
              const on = i + 1 === index;
              return (
                <article
                  key={item.id}
                  className="innovation-copy max-w-[29rem] self-end [grid-area:1/1] lg:self-center"
                  data-state={chapterState(i + 1, index)}
                  aria-hidden={!on}
                >
                  <p className="mb-2 text-xs font-semibold text-sky-300 sm:mb-3 sm:text-sm">{item.kicker}</p>
                  <h2 className="mb-3 text-[1.7rem] font-bold leading-[1.1] text-white sm:text-4xl lg:mb-5 lg:text-5xl">
                    {item.title}
                  </h2>
                  <p className="mb-3 text-sm leading-relaxed text-slate-300 sm:text-base lg:mb-5">{item.body}</p>
                  <ul className="innovation-points mb-4 hidden space-y-2 sm:block lg:mb-7">
                    {item.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm text-slate-200">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={on ? 0 : -1}
                    className="pressable pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-ink hover:bg-sky-100"
                  >
                    {item.linkLabel}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </article>
              );
            })}
          </div>

          <div className="absolute inset-x-4 bottom-3 sm:inset-x-6 lg:bottom-4">
            <ChapterNav
              items={NAV}
              index={index - 1}
              onSelect={(i) => goTo(i + 1)}
              dark
              className="pointer-events-auto"
            />
            <p className="mb-0 mt-1 text-[10px] leading-snug text-slate-400 lg:mt-3 lg:text-[11px]">
              Relevo e imagem de satélite reais. Contém dados Copernicus Sentinel 2026 modificados.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
