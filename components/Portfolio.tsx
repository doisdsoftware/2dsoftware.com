import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { PROJECTS } from '../constants/portfolio';
import { prefersReducedMotion } from '../utils/motion';
import { scrollToHash } from '../utils/scrollToHash';
import { useChapterGesture } from '../utils/useChapterGesture';
import { useScrollChapters } from '../utils/useScrollChapters';
import BrowserFrame, { PhoneFrame } from './BrowserFrame';
import ChapterNav from './ChapterNav';

const NAV = PROJECTS.map(({ id, name }) => ({ id, label: name }));

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Descansa em cada parceiro e desliza no meio do trecho. */
function rest(p: number) {
  const i = Math.floor(p);
  return i + ease(Math.min(1, Math.max(0, (p - i - 0.18) / 0.64)));
}

const Portfolio: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const { progress, index, goTo } = useScrollChapters(ref, PROJECTS.length);
  const gesture = useChapterGesture(ref, index, goTo);
  const last = index === PROJECTS.length - 1;
  const advance = () => {
    if (last) scrollToHash('#sistemas');
    else goTo(index + 1);
  };

  // O deslocamento lateral vive em --p e só é calculado com a seção na tela.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = prefersReducedMotion();
    let frame = 0;
    let last = 0;
    let p = rest(progress.current);
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const goal = still ? Math.round(progress.current) : rest(progress.current);
      p = still || Math.abs(goal - p) < 0.0005 ? goal : p + (goal - p) * (1 - Math.exp(-9 * dt));
      stage.current?.style.setProperty('--p', p.toFixed(4));
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [progress]);

  return (
    <section
      id="portfolio"
      ref={ref}
      aria-label="Nossos parceiros"
      data-stage
      className="relative bg-mist-deep"
      style={{ height: `${100 + (PROJECTS.length - 1) * 85}svh`, padding: 0 }}
    >
      <div
        ref={stage}
        className="partners sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-5 pt-[4.75rem] lg:pb-8 lg:pt-24"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={gesture.onTouchStart}
        onTouchEnd={gesture.onTouchEnd}
        onTouchCancel={gesture.onTouchCancel}
      >
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 sm:px-6">
          <h2 className="mb-0 whitespace-nowrap text-[1.45rem] min-[380px]:text-[1.65rem] font-bold text-ink sm:text-4xl md:text-5xl">Nossos parceiros</h2>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              aria-label="Parceiro anterior"
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
              className="pressable flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-ink hover:border-brand disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Próximo parceiro"
              disabled={index === PROJECTS.length - 1}
              onClick={() => goTo(index + 1)}
              className="pressable flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-ink hover:border-brand disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          {PROJECTS.map((project, i) => {
            const on = i === index;
            return (
              <article
                key={project.id}
                className="partner absolute inset-0 flex items-center"
                style={{ '--i': i } as React.CSSProperties}
                aria-hidden={!on}
              >
                <div className="container mx-auto grid items-center gap-7 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14">
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Abrir ${project.name}`}
                    tabIndex={on ? 0 : -1}
                    className="partner-frame relative mx-auto block w-full max-w-[34rem] lg:col-span-7 lg:max-w-[min(100%,calc((100svh-19rem)*1.5))]"
                  >
                    <BrowserFrame
                      domain={project.domain}
                      src={project.desktop}
                      alt={`Página inicial do site ${project.name}`}
                    />
                    {project.mobile && (
                      <PhoneFrame
                        src={project.mobile}
                        alt={`${project.name} no celular`}
                        className="partner-phone absolute -bottom-4 right-3 w-[21%] sm:right-6"
                      />
                    )}
                  </a>
                  <div className="partner-text lg:col-span-5">
                    <h3 className="mb-1.5 text-[1.4rem] font-bold text-ink sm:text-3xl lg:mb-2 lg:text-4xl">
                      {project.name}
                    </h3>
                    <p className="mb-3 text-[13px] font-semibold leading-snug text-brand sm:text-sm lg:mb-4">
                      {project.kind}
                    </p>
                    <p className="partner-summary mb-4 max-w-[52ch] text-sm leading-relaxed sm:text-base lg:mb-6">{project.summary}</p>
                    <ul className="partner-points mb-7 hidden divide-y divide-slate-300 border-y border-slate-300 lg:block">
                      {project.highlights.map((h) => (
                        <li key={h} className="py-2.5 text-sm font-medium text-ink-soft">
                          {h}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={on ? 0 : -1}
                      className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white hover:bg-ink-soft"
                    >
                      Visitar o site
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="container mx-auto px-4 pt-2 sm:px-6">
          <button
            type="button"
            onClick={advance}
            className="mx-auto mb-1 flex min-h-[40px] items-center gap-2 rounded-full px-3 text-left"
          >
            <span className="scroll-cue flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-ink">
              <ChevronDown className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-[12px] font-semibold leading-tight text-ink">
              {last ? 'Continue para baixo' : 'Role para baixo'}
              <span className="block font-medium text-slate-500">
                {last ? 'Tem mais conteúdo abaixo' : 'Tem mais abaixo · arraste para o lado'}
              </span>
            </span>
          </button>
          <p className="mb-1 text-center text-[11px] font-semibold tracking-wide text-slate-600 lg:hidden">
            {PROJECTS[index].name}
          </p>
          <ChapterNav items={NAV} index={index} onSelect={goTo} />
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
