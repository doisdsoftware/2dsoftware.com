import React, { useRef } from 'react';
import { ChevronDown, ChevronRight, MessageSquare } from 'lucide-react';
import { PROJECTS } from '../constants/portfolio';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { selectProduct } from '../utils/productNav';
import { prefersReducedMotion } from '../utils/motion';
import BrowserFrame, { PhoneFrame } from './BrowserFrame';

const [convention, explorer] = PROJECTS;

/** Telas reais do portfólio em perspectiva; inclinam de leve com o mouse. */
const HeroShowcase: React.FC = () => {
  const ref = useRef<HTMLDivElement | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--hero-ry', `${-13 + x * 12}deg`);
    el.style.setProperty('--hero-rx', `${5 - y * 8}deg`);
  };

  const onPointerLeave = () => {
    ref.current?.style.removeProperty('--hero-ry');
    ref.current?.style.removeProperty('--hero-rx');
  };

  return (
    <div ref={ref} className="hero-stage" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <a
        href="#portfolio"
        onClick={(e) => handleInternalHashClick(e, '#portfolio')}
        aria-label="Ver o portfólio"
        className="hero-stack relative block pb-[14%] pt-[13%]"
      >
        <div className="absolute right-0 top-0 w-[76%]" style={{ transform: 'translateZ(-70px)' }}>
          <BrowserFrame domain={explorer.domain} src={explorer.desktop} alt="" eager />
        </div>
        <div className="relative w-[90%]">
          <BrowserFrame
            domain={convention.domain}
            src={convention.desktop}
            alt="Portal Visite Campos do Jordão, criado pela 2D Software"
            eager
          />
        </div>
        <div className="absolute bottom-0 right-[1%] w-[25%]" style={{ transform: 'translateZ(70px)' }}>
          <PhoneFrame src={explorer.mobile!} alt="City Explorer no celular" eager />
        </div>
      </a>
    </div>
  );
};

const chips = [
  { id: 'fidelidade', label: 'PDV online' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'explorer', label: 'City Explorer' },
  { id: 'agendaguia', label: 'AgendaGuia' },
  { id: 'contas', label: 'Finanças e ponto' },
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
            Criamos sites, sistemas e aplicativos que já movem o turismo, a cultura e o comércio de Campos do Jordão.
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
              href="#portfolio"
              onClick={(e) => handleInternalHashClick(e, '#portfolio')}
              className="pressable btn-ghost group flex items-center justify-center space-x-2 px-5 py-3 sm:px-8 sm:py-4 rounded-2xl font-bold min-h-[46px] sm:min-h-[48px] w-full sm:w-auto"
            >
              <span>Ver portfólio</span>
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
          <div className="w-full max-w-[26rem] sm:max-w-xl lg:max-w-none">
            <HeroShowcase />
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
