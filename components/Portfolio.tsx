import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CLIENTS, PROJECTS } from '../constants/portfolio';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { selectProduct } from '../utils/productNav';
import BrowserFrame, { PhoneFrame } from './BrowserFrame';
import Reveal from './Reveal';

const Portfolio: React.FC = () => (
  <section id="portfolio" className="relative overflow-hidden bg-white px-4 sm:px-6">
    <div className="container mx-auto">
      <Reveal>
        <div className="mb-12 max-w-3xl sm:mb-16">
          <h2 className="mb-4 text-3xl font-bold text-ink sm:text-4xl md:text-5xl">
            Projetos que já estão no ar em Campos do Jordão
          </h2>
          <p className="mb-0 max-w-[60ch] text-base leading-relaxed sm:text-lg">
            Turismo, cultura, causa animal e comércio local. Abra cada site e veja funcionando.
          </p>
        </div>
      </Reveal>

      <div className="space-y-16 sm:space-y-24 lg:space-y-32">
        {PROJECTS.map((project, i) => (
          <Reveal key={project.id} y={28}>
            <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir ${project.name}`}
                className={`portfolio-frame relative block lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}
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
                    className="absolute -bottom-6 right-3 w-[23%] sm:right-6"
                  />
                )}
              </a>
              <div className={`lg:col-span-5 ${i % 2 ? 'lg:order-1' : ''}`}>
                <h3 className="mb-2 text-2xl font-bold text-ink sm:text-3xl">{project.name}</h3>
                <p className="mb-4 text-sm font-semibold text-brand">{project.kind}</p>
                <p className="mb-6 max-w-[52ch] leading-relaxed">{project.summary}</p>
                <ul className="mb-7 divide-y divide-line border-y border-line">
                  {project.highlights.map((h) => (
                    <li key={h} className="py-2.5 text-sm font-medium text-ink-soft">
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white hover:bg-ink-soft"
                  >
                    Visitar o site
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                  {project.links?.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable btn-ghost inline-flex min-h-[46px] items-center rounded-xl px-5 text-sm font-bold"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="mt-20 grid gap-8 border-t border-line pt-14 sm:mt-28 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-4">
          <h3 className="mb-3 text-2xl font-bold text-ink sm:text-3xl">Quem usa nossos sistemas no dia a dia</h3>
          <p className="mb-0 max-w-[40ch] leading-relaxed">
            Empresas que vendem pelo nosso PDV e organizam reservas e horários pelo AgendaGuia.
          </p>
        </Reveal>
        <ul className="divide-y divide-line border-y border-line lg:col-span-8">
          {CLIENTS.map((client) => (
            <li key={client.name} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
              <div>
                <h4 className="mb-1 text-lg font-bold text-ink sm:text-xl">{client.name}</h4>
                <p className="mb-0 text-sm leading-relaxed">{client.about}</p>
              </div>
              <a
                href="#produtos"
                onClick={(e) => {
                  selectProduct(client.productId);
                  handleInternalHashClick(e, '#produtos');
                }}
                className="pressable inline-flex min-h-[44px] w-fit items-center rounded-lg bg-brand-faint px-3.5 text-sm font-bold text-brand hover:bg-blue-200"
              >
                Usa o {client.product}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Portfolio;
