import React, { useEffect, useState } from 'react';
import { Feature } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { FEATURES } from '../constants';
import { MODAL_TRANSITION } from '../utils/motion';
import { ChevronRight } from 'lucide-react';
import Reveal from './Reveal';

const tones = [
  'bg-brand text-white',
  'bg-sky text-white',
  'bg-emerald text-white',
  'bg-brand-soft text-white',
  'bg-slate-800 text-white',
  'bg-blue-700 text-white',
];

const Features: React.FC = () => {
  const [selected, setSelected] = useState<Feature | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [selected]);

  return (
    <section id="vantagens" className="py-14 sm:py-20 md:py-28 px-4 sm:px-6">
      <div className="container mx-auto">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 sm:gap-4 mb-8 sm:mb-12 md:mb-14 text-center md:text-left">
            <div>
              <p className="section-kicker justify-center md:justify-start">Vantagens</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-ink mb-0">
                Excelência em <span className="text-mark">cada detalhe</span>
              </h2>
            </div>
            <p className="text-ink-muted max-w-sm mb-0 md:text-right leading-relaxed text-sm sm:text-base mx-auto md:mx-0">
              Rigor de engenharia com cuidado de design — do protótipo ao deploy.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={30 + (index % 3) * 45}>
              <button
                type="button"
                onClick={() => setSelected(feature)}
                className="pressable lift-card group flex flex-col justify-between text-left overflow-hidden rounded-2xl surface w-full min-h-[200px] sm:min-h-[210px]"
              >
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-3 sm:gap-3.5 mb-3">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center icon-pop shadow-sm shrink-0 ${tones[index % tones.length]}`}
                    >
                      {feature.icon}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-ink mb-0 leading-snug">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-ink-muted text-sm leading-relaxed mt-auto mb-0">
                    {feature.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-line flex items-center justify-between">
                    <span className="text-sm text-brand font-bold">Ver mais</span>
                    <ChevronRight className="cta-arrow h-4 w-4 text-brand" />
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        <AnimatePresence>
          {selected && (
            <motion.div
              className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={MODAL_TRANSITION}
              role="presentation"
            >
              <div className="absolute inset-0 bg-slate-950/60" onClick={() => setSelected(null)} />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="feature-modal-title"
                initial={{ opacity: 0, transform: 'translateY(16px) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateY(10px) scale(0.98)' }}
                transition={MODAL_TRANSITION}
                className="relative z-10 max-w-4xl w-full bg-paper rounded-t-2xl sm:rounded-2xl shadow-lift overflow-hidden md:flex md:items-stretch md:min-h-[320px] border border-line max-h-[92svh] sm:max-h-[90vh]"
              >
                <div className="md:w-1/2 w-full h-40 sm:h-44 md:h-auto flex-shrink-0 bg-mist-deep">
                  {selected.image && (
                    <a href={selected.image} target="_blank" rel="noreferrer">
                      <img src={selected.image} alt="" className="w-full h-full object-cover" />
                    </a>
                  )}
                </div>
                <div className="p-5 sm:p-6 md:p-8 md:w-1/2 flex flex-col justify-center overflow-y-auto">
                  <h3 id="feature-modal-title" className="text-xl sm:text-2xl font-bold mb-3 text-ink">
                    {selected.title}
                  </h3>
                  <p className="text-ink-muted mb-4 leading-relaxed text-sm sm:text-base">
                    {selected.details || selected.description}
                  </p>
                  {selected.bullets && (
                    <ul className="list-disc ml-5 mb-5 text-ink-muted space-y-1 text-sm sm:text-base">
                      {selected.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                    <a
                      href="https://wa.me/5512991676955"
                      target="_blank"
                      rel="noreferrer"
                      className="pressable btn-accent px-4 py-3 sm:py-2.5 rounded-xl text-sm font-bold text-center"
                    >
                      Solicitar
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="pressable btn-ghost px-4 py-3 sm:py-2.5 rounded-xl text-sm font-bold"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Features;
