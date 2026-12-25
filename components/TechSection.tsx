import React from 'react'
import { Smartphone, Monitor, Cloud, MapPin, Gift, Code } from 'lucide-react'
import Reveal from './Reveal'

const features = [
  { label: 'Apps Mobile', icon: Smartphone, tone: 'bg-brand-faint text-brand' },
  { label: 'Sistemas Web', icon: Monitor, tone: 'bg-sky-faint text-sky' },
  { label: 'Plataformas SaaS', icon: Cloud, tone: 'bg-emerald-faint text-emerald' },
  { label: 'Mapas Inteligentes', icon: MapPin, tone: 'bg-brand-faint text-brand' },
  { label: 'Programas de Fidelização', icon: Gift, tone: 'bg-sky-faint text-sky' },
  { label: 'APIs e Integrações', icon: Code, tone: 'bg-emerald-faint text-emerald' },
]

const marqueeItems = [
  'React',
  'TypeScript',
  'Node.js',
  'Three.js',
  'Vite',
  'Tailwind',
  'MySQL',
  'Railway',
  'PWA',
  'Maps API',
]

export default function TechSection() {
  return (
    <section id="tecnologia" className="py-14 sm:py-20 md:py-24 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent" aria-hidden />

      <Reveal>
        <div className="max-w-5xl mx-auto text-center mb-8 sm:mb-10">
          <p className="section-kicker justify-center">Tecnologia</p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-ink text-center mb-3 sm:mb-4">
            Desenvolvemos qualquer tipo
            <br />
            <span className="text-gradient">de aplicação</span>
          </h2>
          <p className="text-ink-muted mb-0 max-w-lg mx-auto leading-relaxed text-sm sm:text-base">
            Tecnologia moderna, escalável e pronta para o mercado.
          </p>
        </div>
      </Reveal>

      <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 md:gap-4 text-left mb-10 sm:mb-12">
        {features.map((f, i) => {
          const Icon = f.icon
          return (
            <Reveal key={f.label} delay={30 + i * 40}>
              <div className="lift-card surface rounded-xl px-3 py-3 sm:px-3.5 sm:py-3.5 flex items-center gap-2.5 sm:gap-3 h-full">
                <div className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg shrink-0 icon-pop ${f.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-xs sm:text-sm font-semibold text-ink leading-snug">{f.label}</div>
              </div>
            </Reveal>
          )
        })}
      </div>

      <Reveal delay={80}>
        <div className="relative max-w-5xl mx-auto overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-mist to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-mist to-transparent z-10" />
          <div className="marquee-track gap-2.5 sm:gap-3 py-1">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span
                key={`${item}-${i}`}
                className="inline-flex items-center rounded-full border border-brand/20 bg-white px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-ink-soft shadow-sm whitespace-nowrap"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
