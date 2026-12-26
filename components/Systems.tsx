import React from 'react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { LEGAL } from '../constants/legal';
import { SYSTEMS, type SystemCase } from '../constants/systems';
import { selectProduct } from '../utils/productNav';
import { handleInternalHashClick } from '../utils/scrollToHash';
import Reveal from './Reveal';

const Chat: React.FC<{ system: SystemCase }> = ({ system }) => (
  <figure className="mb-0 rounded-2xl bg-white p-4 sm:p-5">
    <ul className="space-y-2">
      {system.chat.map((line) => (
        <li
          key={line.text}
          className={`w-fit max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-snug text-ink ${
            line.from === 'agente' ? 'ml-auto rounded-br-md bg-emerald-100' : 'rounded-bl-md bg-slate-100'
          }`}
        >
          <span className="sr-only">{line.from === 'agente' ? 'Agente: ' : 'Cliente: '}</span>
          {line.text}
        </li>
      ))}
    </ul>
    <figcaption className="mt-3 text-xs text-ink-muted">Conversa de exemplo com o agente de IA</figcaption>
  </figure>
);

const Systems: React.FC = () => (
  <section id="sistemas" className="relative bg-white px-4 sm:px-6">
    <div className="container mx-auto">
      <Reveal>
        <div className="mb-10 max-w-3xl sm:mb-14">
          <h2 className="mb-4 text-3xl font-bold text-ink sm:text-4xl md:text-5xl md:leading-[1.1]">
            Sistemas que vendem, atendem e agendam
          </h2>
          <p className="mb-0 max-w-[56ch] leading-relaxed sm:text-lg">
            O PDV cuida do balcão e da loja. O AgendaGuia cuida das reservas. Nos dois, um agente de IA responde o
            cliente a qualquer hora.
          </p>
        </div>
      </Reveal>

      <div className="space-y-6 lg:space-y-8">
        {SYSTEMS.map((system, i) => (
          <Reveal key={system.id} y={30}>
            <article className="overflow-hidden rounded-3xl text-white" style={{ background: system.background }}>
              <div className="grid lg:grid-cols-12">
                <div className={`p-6 sm:p-10 lg:col-span-7 lg:p-12 ${i % 2 ? 'lg:order-2' : ''}`}>
                  <p className="mb-3 text-lg font-bold text-white/85">{system.name}</p>
                  <h3 className="mb-4 max-w-[18ch] text-[1.8rem] font-bold leading-[1.08] text-white sm:text-4xl sm:leading-[1.12] lg:text-[2.75rem] lg:leading-[1.12]">
                    {system.title}
                  </h3>
                  <p className="mb-6 max-w-[48ch] leading-relaxed text-white/85 sm:text-lg">{system.body}</p>
                  <ul className="mb-8 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {system.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[15px] font-medium text-white">
                        <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-300" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="mb-8 max-w-[52ch] border-t border-white/20 pt-6">
                    <h4 className="mb-1.5 text-lg font-bold text-white">{system.agentTitle}</h4>
                    <p className="mb-0 text-[15px] leading-relaxed text-white/85">{system.agentBody}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={LEGAL.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-ink hover:bg-slate-100"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald" aria-hidden />
                      Quero o {system.name}
                    </a>
                    <a
                      href="#produtos"
                      onClick={(e) => {
                        selectProduct(system.id);
                        handleInternalHashClick(e, '#produtos');
                      }}
                      className="pressable group inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/35 px-5 text-sm font-bold text-white hover:bg-white/10"
                    >
                      Ver detalhes
                      <ArrowRight className="cta-arrow h-4 w-4" aria-hidden />
                    </a>
                  </div>
                  <p className="mb-0 mt-8 text-[13px] leading-relaxed text-white/75">
                    Estabelecimentos que já utilizam: {system.usedBy.join(' e ')}.
                  </p>
                </div>

                <div
                  className={`flex flex-col justify-center gap-6 px-6 pb-6 sm:px-10 sm:pb-10 lg:col-span-5 lg:py-10 ${
                    i % 2 ? 'lg:order-1 lg:pl-10 lg:pr-0' : 'lg:pl-0 lg:pr-10'
                  }`}
                >
                  <img
                    src={system.image}
                    alt=""
                    width={618}
                    height={711}
                    loading="lazy"
                    decoding="async"
                    className="mx-auto h-auto w-full max-w-[15rem] object-contain lg:max-w-[17rem]"
                  />
                  <Chat system={system} />
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default Systems;
