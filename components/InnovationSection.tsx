import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { INNOVATIONS } from '../constants/innovations';
import { prefersReducedMotion } from '../utils/motion';

const InnovationScene = React.lazy(() => import('./InnovationScene'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Se a cena 3D falhar, os textos continuam visíveis. */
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

const COUNT = INNOVATIONS.length;

const InnovationSection: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);
  const progress = useRef(0);
  const chapter = useRef(0);
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const webgl = useMemo(hasWebGL, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const load = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          load.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    const show = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    load.observe(el);
    show.observe(el);

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return;
      const p = Math.min(1, Math.max(0, -rect.top / travel)) * (COUNT - 1);
      progress.current = p;
      const next = Math.round(p);
      if (next !== chapter.current) {
        chapter.current = next;
        setIndex(next);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      load.disconnect();
      show.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY + (travel * i) / (COUNT - 1),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="inovacoes"
      ref={ref}
      aria-label="Inovações em 3D"
      className="innovation relative"
      style={{ height: `${COUNT * 100}svh`, padding: 0 }}
    >
      <div className="innovation-stage sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0" aria-hidden>
          {near && webgl && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <InnovationScene progress={progress} chapter={chapter} active={visible} />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <div className="innovation-shade absolute inset-0 pointer-events-none" aria-hidden />

        <div className="container relative mx-auto flex h-full flex-col justify-end px-4 pb-8 pt-20 pointer-events-none sm:px-6 lg:justify-center lg:pb-0">
          <div className="grid max-w-[29rem]">
            {INNOVATIONS.map((item, i) => (
              <article
                key={item.id}
                className="innovation-copy [grid-area:1/1] self-end lg:self-center"
                data-state={i === index ? 'on' : i < index ? 'before' : 'after'}
                aria-hidden={i !== index}
              >
                <p className="mb-2 text-xs font-semibold text-sky-300 sm:mb-3 sm:text-sm">{item.kicker}</p>
                <h2 className="mb-3 text-[1.7rem] font-bold leading-[1.1] text-white sm:text-4xl lg:mb-5 lg:text-5xl">
                  {item.title}
                </h2>
                <p className="mb-3 text-sm leading-relaxed text-slate-300 sm:text-base lg:mb-5">{item.body}</p>
                <ul className="mb-4 hidden space-y-2 sm:block lg:mb-7">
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
                  tabIndex={i === index ? 0 : -1}
                  className="pressable pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-ink hover:bg-sky-100"
                >
                  {item.linkLabel}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </article>
            ))}
          </div>

          <div className="pointer-events-auto mt-5 flex gap-1 lg:absolute lg:bottom-9 lg:left-6 lg:right-6 lg:mt-0 lg:gap-3">
            {INNOVATIONS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ver ${item.short}`}
                aria-current={i === index ? 'step' : undefined}
                className="group flex-1 py-2 text-left"
              >
                <span className="block h-[3px] overflow-hidden rounded-full bg-white/20">
                  <span
                    className="block h-full origin-left rounded-full bg-sky-400 transition-transform duration-500"
                    style={{ transform: `scaleX(${i <= index ? 1 : 0})` }}
                  />
                </span>
                <span
                  className={`mt-2 hidden text-xs font-semibold lg:block ${
                    i === index ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.short}
                </span>
              </button>
            ))}
          </div>
        </div>
        <p className="pointer-events-none absolute right-4 top-16 mb-0 max-w-[20rem] text-right text-[10px] leading-snug text-slate-400 sm:right-6 sm:max-w-none sm:text-[11px]">
          Relevo e imagem de satélite reais. Contém dados Copernicus Sentinel 2026 modificados.
        </p>
      </div>
    </section>
  );
};

export default InnovationSection;
