import React from 'react'
import Reveal from './Reveal'

function TechBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2.5 py-1 rounded-md text-xs font-semibold text-white/90 border border-white/15 bg-white/10">
      {children}
    </span>
  )
}

const services = [
  {
    title: 'Landing pages de alta conversão',
    body: 'Mensagens claras, testes A/B e carregamento rápido.',
    accent: 'bg-brand',
  },
  {
    title: 'Sites institucionais e portfólios',
    body: 'Identidade visual, SEO técnico e edições simples.',
    accent: 'bg-sky',
  },
  {
    title: 'E-commerce e integrações',
    body: 'Checkout ágil, integrações e acompanhamento de vendas.',
    accent: 'bg-emerald',
  },
  {
    title: 'Manutenção e suporte',
    body: 'Código organizado, deploys previsíveis e suporte contínuo.',
    accent: 'bg-brand-soft',
  },
]

export default function SitesSection() {
  return (
    <section id="sites" className="relative py-14 sm:py-20 md:py-24 px-4 sm:px-6">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-faint/50 via-mist-deep/80 to-mist" aria-hidden />

      <div className="max-w-6xl mx-auto mb-8 sm:mb-12">
        <Reveal>
          <div className="grid lg:grid-cols-[1fr_1.05fr] gap-6 lg:gap-14 items-start">
            <div className="text-center lg:text-left">
              <p className="section-kicker justify-center lg:justify-start">Sites</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-ink mb-0">
                Sites profissionais
                <br />
                <span className="text-gradient">claros, rápidos e fáceis de manter</span>
              </h2>
            </div>
            <p className="text-ink-muted lg:mt-10 max-w-md mx-auto lg:mx-0 leading-relaxed text-sm sm:text-base lg:text-lg mb-0 text-center lg:text-left">
              Design e engenharia alinhados: experiências que convertem, com foco em performance e manutenção reduzida.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {services.map((item, i) => (
            <Reveal key={item.title} delay={40 + i * 50}>
              <article className="lift-card surface rounded-2xl p-5 sm:p-6 relative overflow-hidden h-full">
                <div className={`absolute top-0 left-0 right-0 h-1 ${item.accent}`} aria-hidden />
                <h3 className="text-base sm:text-lg font-bold text-ink mb-2">{item.title}</h3>
                <p className="text-ink-muted text-sm leading-relaxed mb-0">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} className="md:col-span-1">
          <aside className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white p-6 sm:p-7 md:p-8 shadow-lift relative overflow-hidden h-full">
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-brand/30 blur-2xl" aria-hidden />
            <div className="absolute -left-8 bottom-0 w-32 h-32 rounded-full bg-sky/20 blur-2xl" aria-hidden />
            <h3 className="text-lg font-bold mb-5 sm:mb-6 text-sky relative">Destaques</h3>

            <ul className="space-y-4 sm:space-y-5 text-white/80 relative">
              <li>
                <strong className="text-white font-semibold">Performance</strong>
                <p className="text-white/60 text-sm mt-1 mb-0">Otimização real e métricas mensuráveis.</p>
              </li>
              <li>
                <strong className="text-white font-semibold">Acessibilidade</strong>
                <p className="text-white/60 text-sm mt-1 mb-0">Interfaces inclusivas e testadas.</p>
              </li>
              <li>
                <strong className="text-white font-semibold">SEO técnico</strong>
                <p className="text-white/60 text-sm mt-1 mb-0">Estrutura indexável e rápida.</p>
              </li>
            </ul>

            <div className="mt-6 sm:mt-7 flex flex-wrap gap-2 relative">
              <TechBadge>React</TechBadge>
              <TechBadge>TypeScript</TechBadge>
              <TechBadge>Node.js</TechBadge>
              <TechBadge>Vite</TechBadge>
              <TechBadge>Tailwind</TechBadge>
              <TechBadge>MySQL</TechBadge>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
