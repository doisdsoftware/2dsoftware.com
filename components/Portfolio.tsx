import React, { useRef } from 'react';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { PROJECTS } from '../constants/portfolio';
import { scrollToHash } from '../utils/scrollToHash';
import { useChapterGesture } from '../utils/useChapterGesture';
import { useScrollChapters } from '../utils/useScrollChapters';
import { useStageProgress } from '../utils/useStageProgress';
import BrowserFrame, { PhoneFrame } from './BrowserFrame';
import ChapterNav, { ChapterRail } from './ChapterNav';

const NAV = PROJECTS.map(({ id, name }) => ({ id, label: name }));

/** Scroll de cada parceiro, em % da altura da tela. */
const CHAPTER = 85;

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

  useStageProgress(ref, stage, progress);

  return (
    <section
      id="portfolio"
      ref={ref}
      aria-label="Nossos parceiros"
      data-stage
      className="relative bg-mist-deep"
      style={{ height: `calc(100lvh + ${(PROJECTS.length - 1) * CHAPTER}svh)`, padding: 0 }}
    >
      {/* O palco cobre a tela toda (lvh); o conteúdo cabe na área sempre visível (svh). */}
      <div
        ref={stage}
        className="partners sticky top-0 h-[100lvh] overflow-hidden"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={gesture.onTouchStart}
        onTouchEnd={gesture.onTouchEnd}
        onTouchCancel={gesture.onTouchCancel}
      >
        <div className="relative flex h-[100svh] flex-col pb-4 pt-[4.5rem] lg:pb-8 lg:pt-24">
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 sm:px-6">
          <h2 className="mb-0 whitespace-nowrap text-[1.45rem] min-[380px]:text-[1.65rem] font-bold text-ink sm:text-4xl md:text-5xl">Nossos parceiros</h2>
          <div className="hidden shrink-0 gap-2 lg:flex">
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

        <div className="partner-deck relative min-h-0 flex-1">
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
                      eager={i <= index + 1}
                    />
                    {project.mobile && (
                      <PhoneFrame
                        src={project.mobile}
                        alt={`${project.name} no celular`}
                        eager={i <= index + 1}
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

        <ChapterRail items={NAV} index={index} onSelect={goTo} />
        <div className="container mx-auto hidden px-4 pt-2 sm:px-6 lg:block">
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
                {last ? 'Tem mais conteúdo abaixo' : `Próximo: ${PROJECTS[index + 1].name}`}
              </span>
            </span>
          </button>
          <ChapterNav items={NAV} index={index} onSelect={goTo} className="flex" />
        </div>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
