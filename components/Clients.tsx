import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CLIENTS } from '../constants/portfolio';
import { handleInternalHashClick } from '../utils/scrollToHash';
import { selectProduct } from '../utils/productNav';
import Reveal from './Reveal';

const Clients: React.FC = () => (
  <section id="clientes" className="relative bg-mist-deep px-4 sm:px-6">
    <div className="container mx-auto">
      <Reveal>
        <div className="mb-10 grid gap-4 sm:mb-14 lg:grid-cols-12 lg:items-end">
          <h2 className="mb-0 text-3xl font-bold text-ink sm:text-4xl md:text-5xl lg:col-span-7">
            Do fogão a lenha à oficina, com sistema 2D
          </h2>
          <p className="mb-0 max-w-[46ch] leading-relaxed sm:text-lg lg:col-span-5">
            Cada negócio atende de um jeito. O mesmo sistema se adapta ao balcão, ao salão e à bancada.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12 lg:gap-6">
        {CLIENTS.map((client, i) => (
          <Reveal
            key={client.name}
            delay={(i % 2) * 90}
            y={30}
            className={i === 0 || i === 3 ? 'lg:col-span-7' : 'lg:col-span-5'}
          >
            <article
              className="client-card relative flex h-[23rem] flex-col justify-between overflow-hidden rounded-3xl p-6 text-white sm:h-[25rem] sm:p-8"
              style={{ background: client.background }}
            >
              <img
                src={client.image}
                alt=""
                loading="lazy"
                decoding="async"
                className={`client-art pointer-events-none absolute object-contain ${client.imageClass}`}
              />
              <div className="relative">
                <h3 className="mb-2 max-w-[13ch] text-[1.65rem] font-bold leading-[1.08] text-white sm:text-3xl">
                  {client.name}
                </h3>
                <p className="mb-0 max-w-[25ch] text-sm leading-relaxed text-white/85">{client.about}</p>
              </div>
              <a
                href="#produtos"
                onClick={(e) => {
                  selectProduct(client.productId);
                  handleInternalHashClick(e, '#produtos');
                }}
                className="pressable relative inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-ink hover:bg-slate-100"
              >
                Usa o {client.product}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default Clients;
