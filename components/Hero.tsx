import React, { useRef } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { CLIENTS, PROJECTS } from '../constants/portfolio';
import { LEGAL } from '../constants/legal';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { prefersReducedMotion } from '../utils/motion';
import BrowserFrame, { PhoneFrame } from './BrowserFrame';
import serra from '../assets/mapa/serra.webp';
import serraSmall from '../assets/mapa/serra-m.webp';

const [convention, explorer] = PROJECTS;

const TRUSTED = ['Convention Bureau', 'AME Campos', 'Patinhas que Amam', ...CLIENTS.map((c) => c.short)];

/** Telas reais do portfólio em perspectiva. */
const Showcase: React.FC = () => (
  <a
    href="#portfolio"
    onClick={(e) => handleInternalHashClick(e, '#portfolio')}
    aria-label="Ver o portfólio"
    className="hero-stage block"
  >
    <div className="hero-stack relative pb-[12%] pt-[12%]">
      <div className="absolute right-0 top-0 w-[74%]" style={{ transform: 'translateZ(-80px)' }}>
        <BrowserFrame domain={explorer.domain} src={explorer.desktop} alt="" eager />
      </div>
      <div className="relative w-[91%]">
        <BrowserFrame
          domain={convention.domain}
          src={convention.desktop}
          alt="Portal Visite Campos do Jordão, criado pela 2D Software"
          eager
        />
      </div>
      <div className="absolute bottom-0 right-[1%] w-[24%]" style={{ transform: 'translateZ(80px)' }}>
        <PhoneFrame src={explorer.mobile!} alt="City Explorer no celular" eager />
      </div>
    </div>
  </a>
);

const Hero: React.FC = () => {
  const ref = useRef<HTMLElement | null>(null);

  // A serra e as telas respondem ao mouse em profundidades diferentes.
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    ref.current?.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
    ref.current?.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      className="hero relative isolate flex min-h-[100svh] flex-col overflow-hidden px-4 sm:px-6"
      style={{ paddingTop: 'calc(6rem + env(safe-area-inset-top, 0px))', paddingBottom: 0 }}
    >
      <picture className="hero-land pointer-events-none absolute inset-x-[-3%] bottom-[-2%] -z-10" aria-hidden>
        <source media="(max-width: 767px)" srcSet={serraSmall} />
        <img src={serra} alt="" className="h-full w-full object-cover object-top" />
      </picture>
      <div className="hero-veil pointer-events-none absolute inset-0 -z-10" aria-hidden />

      <div className="container mx-auto grid flex-1 items-center gap-10 pb-10 lg:grid-cols-[1fr_1.08fr] lg:gap-12">
        <div className="max-w-xl">
          <h1 className="hero-title mb-5 text-[2.35rem] font-extrabold leading-[1.04] text-white sm:text-6xl lg:text-[3.9rem] xl:text-[4.4rem]">
            Tecnologia que move Campos do Jordão
          </h1>
          <p className="hero-copy mb-8 max-w-[46ch] text-base leading-relaxed text-slate-200 sm:text-lg">
            Criamos o portal de turismo do Convention Bureau, o guia da cidade e os sistemas que restaurantes, lojas e
            oficinas usam para vender e atender.
          </p>
          <div className="hero-cta flex flex-col gap-3 sm:flex-row">
            <a
              href={LEGAL.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-white px-6 font-bold text-ink hover:bg-sky-100"
            >
              <MessageCircle className="h-5 w-5 text-emerald" aria-hidden />
              Pedir um orçamento
            </a>
            <a
              href="#portfolio"
              onClick={(e) => handleInternalHashClick(e, '#portfolio')}
              className="pressable group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 font-bold text-white hover:bg-white/20"
            >
              Ver portfólio
              <ArrowRight className="cta-arrow h-5 w-5" aria-hidden />
            </a>
          </div>
        </div>

        <div className="hero-panel">
          <Showcase />
        </div>
      </div>

      <div className="container mx-auto border-t border-white/20 py-5 sm:py-6">
        <h2 className="sr-only">Quem já trabalha com a 2D Software</h2>
        <ul className="hero-names flex items-center gap-x-9 gap-y-3 overflow-x-auto scrollbar-none lg:justify-between lg:gap-x-5">
          {TRUSTED.map((name) => (
            <li key={name} className="shrink-0 font-display text-[15px] font-semibold text-white/85 xl:text-base">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
