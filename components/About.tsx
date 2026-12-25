import React from 'react';
import Reveal from './Reveal';

const specialties = [
  'Aplicativos mobile nativos e híbridos',
  'Sistemas web progressivos (PWA)',
  'Mapas interativos e geolocalização',
  'Gamificação para turismo e varejo',
];

const About: React.FC = () => {
  return (
    <section id="sobre" className="py-16 sm:py-24 md:py-28 px-4 sm:px-6 relative overflow-hidden">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 sm:gap-10 lg:gap-16 items-start">
          <Reveal>
            <div className="lg:sticky lg:top-28 text-center lg:text-left">
              <p className="section-kicker justify-center lg:justify-start">Sobre</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-ink mb-4 sm:mb-5">
                Nascida no coração da{' '}
                <span className="text-gradient">Serra da Mantiqueira</span>
              </h2>
              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-[42ch] mx-auto lg:mx-0 mb-0">
                A 2D Software é uma empresa de desenvolvimento sediada em Campos do Jordão – SP.
                Fundada por <strong className="text-ink font-semibold">Daniel Baisso</strong> e{' '}
                <strong className="text-ink font-semibold">Douglas Moraes</strong>, nossa missão é
                elevar o padrão tecnológico da região com software escalável e design cuidadoso.
              </p>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 sm:gap-5">
            <Reveal delay={60}>
              <article className="relative surface lift-card rounded-2xl p-5 sm:p-6 md:p-8 overflow-hidden">
                <div
                  className="accent-bar absolute left-0 top-0 bottom-0 w-1.5 bg-brand rounded-l-2xl"
                  aria-hidden
                />
                <h3 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-5 text-ink pl-2">Especialidade</h3>
                <ul className="space-y-3 sm:space-y-3.5 text-ink-muted font-medium pl-2">
                  {specialties.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-2 w-2 h-2 rounded-full bg-brand shrink-0" />
                      <span className="text-sm sm:text-base">{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>

            <Reveal delay={120}>
              <article className="relative surface lift-card rounded-2xl p-5 sm:p-6 md:p-8 overflow-hidden">
                <div
                  className="accent-bar absolute left-0 top-0 bottom-0 w-1.5 bg-emerald rounded-l-2xl"
                  style={{ animationDelay: '120ms' }}
                  aria-hidden
                />
                <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-ink pl-2">Filosofia</h3>
                <p className="text-ink-muted leading-relaxed font-medium pl-2 mb-0 text-sm sm:text-base">
                  Transformamos tecnologia em vantagem competitiva. Sistemas robustos, intuitivos e
                  preparados para expansão — qualidade não é detalhe, é o padrão.
                </p>
              </article>
            </Reveal>

            <Reveal delay={180}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {[
                  { label: 'Apps & SaaS', tone: 'bg-brand-faint text-brand' },
                  { label: 'Sites & SEO', tone: 'bg-sky-faint text-sky' },
                  { label: 'Mapas & IoT', tone: 'bg-emerald-faint text-emerald' },
                ].map((chip) => (
                  <div
                    key={chip.label}
                    className={`rounded-xl px-4 py-3 text-center text-sm font-bold ${chip.tone}`}
                  >
                    {chip.label}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
