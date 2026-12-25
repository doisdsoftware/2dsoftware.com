import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, MessageSquare, Sparkles } from 'lucide-react';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { selectProduct } from '../utils/productNav';
import { prefersReducedMotion } from '../utils/motion';

const TerminalAnimation: React.FC = () => {
  const lines = [
    'npm run dev',
    'vite v6.4.1 ready in 300ms',
    "import App from './App';",
    "fetch('/api/sites').then(res => res.json()).then(console.log)",
    'GET /api/products 200 OK',
    'db.connect()',
    'serviceWorker.register()',
    "analytics.track('page_view', { path: '/' })",
    'git add . && git commit -m "feat: deploy"',
    'build: success',
    'deploy: success',
  ];

  const maxVisible = 4;
  const [reduce, setReduce] = useState(prefersReducedMotion);
  const [history, setHistory] = useState<string[]>(() =>
    prefersReducedMotion() ? lines.slice(0, maxVisible) : []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [display, setDisplay] = useState('');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduce(mq.matches);
      if (mq.matches) setHistory(lines.slice(0, maxVisible));
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduce) return;
    let timeout: number;
    const current = lines[currentIndex];

    if (charIndex < current.length) {
      timeout = window.setTimeout(() => {
        const next = charIndex + 1;
        setCharIndex(next);
        setDisplay(current.slice(0, next));
      }, 36);
    } else {
      timeout = window.setTimeout(() => {
        setHistory((h) => {
          const next = [...h, current];
          if (next.length > maxVisible) next.shift();
          return next;
        });
        setCurrentIndex((i) => (i + 1) % lines.length);
        setCharIndex(0);
        setDisplay('');
      }, 650 + Math.random() * 350);
    }

    return () => window.clearTimeout(timeout);
  }, [charIndex, currentIndex, reduce]);

  if (reduce) {
    return (
      <>
        {history.map((l, i) => (
          <div key={i} className="text-emerald-300">
            {l}
          </div>
        ))}
      </>
    );
  }

  return (
    <>
      {history.map((l, i) => (
        <div key={i} className="text-emerald-300">
          {l}
        </div>
      ))}
      <div className="text-emerald-300">
        {display}
        <span className="terminal-caret ml-0.5 align-[-0.05em] h-[1em]" aria-hidden />
      </div>
    </>
  );
};

const chips = [
  { id: 'fidelidade', label: 'PDV online' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'explorer', label: 'City Explorer' },
  { id: 'agendai', label: 'AgendAI' },
  { id: 'cardapio', label: 'Cardápio' },
];

const Hero: React.FC = () => {
  return (
    <section className="relative min-h-[100svh] min-h-[100dvh] flex items-center pt-[calc(4.75rem+env(safe-area-inset-top,0px))] pb-14 sm:pb-20 md:pb-24 px-4 sm:px-6 overflow-hidden">
      <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-br from-brand-faint/90 via-mist to-sky-faint/60" />
        <div className="orb-drift absolute -top-24 -right-16 w-[min(28rem,90vw)] h-[min(28rem,90vw)] rounded-full bg-brand/25 blur-[90px]" />
        <div className="orb-drift-slow absolute top-[38%] -left-24 w-[min(22rem,80vw)] h-[min(22rem,80vw)] rounded-full bg-sky/25 blur-[80px]" />
        <div className="absolute bottom-0 left-0 right-0 h-28 sm:h-36 bg-gradient-to-t from-mist to-transparent" />
      </div>

      <div className="container mx-auto grid gap-10 sm:gap-12 lg:gap-16 items-center relative z-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
          <p className="hero-kicker section-kicker mb-3 sm:mb-4 justify-center lg:justify-start">
            2D Software · Campos do Jordão
          </p>

          <h1 className="hero-title text-[1.85rem] leading-[1.08] sm:text-5xl md:text-6xl lg:text-[4.15rem] font-extrabold mb-3 sm:mb-6">
            Software{' '}
            <span className="text-gradient">de alto impacto</span>
          </h1>

          <p className="hero-copy text-[0.9rem] sm:text-lg md:text-xl text-ink-muted mb-5 sm:mb-9 leading-relaxed max-w-[38ch] sm:max-w-[42ch] mx-auto lg:mx-0 font-medium">
            Interfaces claras, código escalável e produtos que resolvem o dia a dia de negócios reais.
          </p>

          <div className="hero-cta flex flex-col sm:flex-row gap-2.5 sm:gap-4 mb-5 sm:mb-8 justify-center lg:justify-start w-full sm:w-auto">
            <a
              href="https://wa.me/5512991676955"
              className="pressable btn-accent cta-glow shimmer-bar flex items-center justify-center space-x-3 px-5 py-3 sm:px-8 sm:py-4 rounded-2xl font-bold text-[0.92rem] sm:text-base min-h-[46px] sm:min-h-[48px] w-full sm:w-auto"
            >
              <MessageSquare className="w-5 h-5 shrink-0" />
              <span>Falar no WhatsApp</span>
            </a>
            <a
              href="#produtos"
              onClick={(e) => handleInternalHashClick(e, '#produtos')}
              className="pressable btn-ghost group flex items-center justify-center space-x-2 px-5 py-3 sm:px-8 sm:py-4 rounded-2xl font-bold min-h-[46px] sm:min-h-[48px] w-full sm:w-auto"
            >
              <span>Nossas soluções</span>
              <ChevronRight className="cta-arrow w-5 h-5 text-brand" />
            </a>
          </div>

          <div className="hero-chips flex flex-wrap gap-2 justify-center lg:justify-start">
            {chips.map((chip) => (
              <a
                key={chip.id}
                href="#produtos"
                onClick={(e) => {
                  selectProduct(chip.id);
                  handleInternalHashClick(e, '#produtos');
                }}
                className="pressable chip-float rounded-full border border-brand/25 bg-white/85 px-3 py-2 text-[11px] sm:text-xs font-semibold text-ink-soft shadow-sm min-h-[36px] inline-flex items-center hover:border-brand/45 hover:text-brand"
              >
                {chip.label}
              </a>
            ))}
          </div>
        </div>

        <div className="hero-panel relative flex flex-col items-center justify-center w-full">
          <p className="lg:hidden text-sm font-bold text-ink-muted text-center mb-3 tracking-wide">
            Evoluindo e modernizando sempre
          </p>

          <div className="relative z-10 w-full max-w-[22rem] sm:max-w-md lg:max-w-lg mx-auto">
            <div
              className="float-y absolute -left-2 sm:-left-6 -top-3 z-20 hidden sm:flex items-center gap-2 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-xs font-bold text-brand shadow-panel"
              aria-hidden
            >
              <span className="h-2 w-2 rounded-full bg-emerald animate-pulse" />
              Online
            </div>
            <div
              className="float-y-delayed absolute -right-1 sm:-right-5 bottom-8 z-20 hidden sm:flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand text-white px-3 py-1.5 text-xs font-bold shadow-glow"
              aria-hidden
            >
              <Sparkles className="h-3.5 w-3.5" />
              Deploy OK
            </div>

            <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-tr from-brand/30 via-sky/20 to-emerald/25 blur-xl opacity-90" aria-hidden />
            <div className="relative glass rounded-2xl sm:rounded-[28px] p-1.5 sm:p-3 border border-white/70 shadow-lift">
              <div className="rounded-xl sm:rounded-2xl w-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-stretch p-1.5 sm:p-3">
                <div className="w-full rounded-lg bg-[#071032] border border-blue-500/25 p-3 sm:p-4 flex flex-col min-h-[180px] sm:min-h-[320px] md:min-h-[380px]">
                  <div className="flex items-center gap-2 mb-3 sm:mb-4">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                    <div className="ml-2 text-[11px] sm:text-xs text-slate-400 font-medium tracking-wide truncate">
                      2d-software — terminal
                    </div>
                  </div>
                  <div className="flex-1 overflow-auto pr-1">
                    <pre className="font-mono text-[11px] sm:text-sm md:text-base text-emerald-300 leading-5 sm:leading-7 whitespace-pre-wrap">
                      <TerminalAnimation />
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#sobre"
        onClick={(e) => handleInternalHashClick(e, '#sobre')}
        className="scroll-cue absolute bottom-5 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1 text-brand/70 hover:text-brand"
        aria-label="Ir para Sobre"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Explorar</span>
        <ChevronDown className="h-5 w-5" />
      </a>
    </section>
  );
};

export default Hero;
