import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  AnimatePresence,
  type PanInfo,
} from 'framer-motion';
import { PRODUCTS } from '../constants';
import { Product } from '../types';
import { ArrowUpRight, CheckCircle, ChevronLeft, ChevronRight, Hand } from 'lucide-react';
import { EASE_OUT } from '../utils/motion';
import { PRODUCT_SELECT_EVENT } from '../utils/productNav';
import Reveal from './Reveal';

const ACCENTS = [
  { bar: '#2563EB', glow: 'rgba(37,99,235,0.45)', chip: 'bg-brand-faint text-brand', soft: 'from-blue-500/20' },
  { bar: '#0EA5E9', glow: 'rgba(14,165,233,0.45)', chip: 'bg-sky-faint text-sky', soft: 'from-sky-500/20' },
  { bar: '#059669', glow: 'rgba(5,150,105,0.45)', chip: 'bg-emerald-faint text-emerald', soft: 'from-emerald-500/20' },
  { bar: '#3B82F6', glow: 'rgba(59,130,246,0.45)', chip: 'bg-brand-faint text-brand', soft: 'from-blue-400/20' },
  { bar: '#0284C7', glow: 'rgba(2,132,199,0.45)', chip: 'bg-sky-faint text-sky', soft: 'from-cyan-500/20' },
];

const springSoft = { type: 'spring' as const, stiffness: 260, damping: 28, mass: 0.85 };
const springSnap = { type: 'spring' as const, stiffness: 380, damping: 32, mass: 0.7 };

function usePointerFine() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return fine;
}

/** Card com tilt 3D no mouse + spotlight; press feedback no toque. */
const TiltCard: React.FC<{
  product: Product;
  accent: (typeof ACCENTS)[number];
  active: boolean;
  onOpen: () => void;
}> = ({ product, accent, active, onOpen }) => {
  const reduce = useReducedMotion();
  const fine = usePointerFine();
  const ref = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), springSoft);
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), springSoft);
  const glareX = useSpring(useTransform(mx, [-0.5, 0.5], [0, 100]), springSoft);
  const glareY = useSpring(useTransform(my, [-0.5, 0.5], [0, 100]), springSoft);
  const spotlightBg = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(520px circle at ${Number(x)}% ${Number(y)}%, ${accent.glow}, transparent 55%)`
  );

  const resetTilt = useCallback(() => {
    mx.set(0);
    my.set(0);
  }, [mx, my]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!fine || reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mx.set(px);
    my.set(py);
  };

  const features = expanded ? product.features : product.features.slice(0, 3);

  return (
    <motion.div
      ref={ref}
      className="product-tilt relative h-full touch-manipulation"
      style={{
        rotateX: reduce || !fine ? 0 : rx,
        rotateY: reduce || !fine ? 0 : ry,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={springSnap}
    >
      <div
        className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/60 bg-white shadow-lift h-full min-h-[320px] sm:min-h-[360px] flex flex-col ${
          active ? 'ring-2 ring-brand/30' : ''
        }`}
        style={{
          boxShadow: active
            ? `0 24px 48px -20px ${accent.glow}, 0 1px 0 rgba(15,23,42,0.04)`
            : undefined,
        }}
      >
        {/* Spotlight — segue o cursor (desktop) */}
        <motion.div
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            background: spotlightBg,
            opacity: !reduce && fine ? 0.7 : 0,
          }}
          aria-hidden
        />

        <div className={`absolute inset-0 bg-gradient-to-br ${accent.soft} via-transparent to-transparent opacity-80`} aria-hidden />
        <div
          className="absolute left-0 top-0 bottom-0 w-1.5"
          style={{ background: accent.bar }}
          aria-hidden
        />

        <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-7 pl-6 sm:pl-8">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className={`p-3 rounded-2xl ${accent.chip} shadow-sm`}>{product.icon}</div>
            {product.href && (
              <motion.a
                href={product.href}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex items-center gap-1.5 rounded-xl border border-brand/20 bg-brand-faint px-3 py-2 text-xs font-bold text-brand min-h-[40px]"
                whileHover={reduce ? undefined : { scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                onClick={(e) => e.stopPropagation()}
              >
                Abrir
                <ArrowUpRight className="w-3.5 h-3.5" />
              </motion.a>
            )}
          </div>

          <h3 className="text-2xl sm:text-3xl font-bold text-ink mb-2">{product.title}</h3>
          <p className="text-ink-muted text-sm sm:text-base leading-relaxed mb-5 max-w-[48ch]">
            {product.description}
          </p>

          <div className="mt-auto space-y-2.5">
            <AnimatePresence initial={false} mode="popLayout">
              {features.map((feature) => (
                <motion.div
                  key={feature}
                  layout
                  initial={reduce ? false : { opacity: 0, transform: 'translateY(6px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  exit={{ opacity: 0, transform: 'translateY(-4px)' }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="flex items-start gap-2.5"
                >
                  <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: accent.bar }} />
                  <span className="text-sm font-medium text-ink-soft">{feature}</span>
                </motion.div>
              ))}
            </AnimatePresence>

            {product.features.length > 3 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((v) => !v);
                }}
                className="pressable mt-2 text-sm font-bold text-brand"
              >
                {expanded
                  ? 'Ver menos'
                  : `+${product.features.length - 3} funcionalidade${product.features.length - 3 === 1 ? '' : 's'}`}
              </button>
            )}
          </div>

          <motion.button
            type="button"
            onClick={onOpen}
            className="pressable mt-5 w-full rounded-xl bg-ink text-white py-3 text-sm font-bold min-h-[48px] sm:hidden"
            whileTap={reduce ? undefined : { scale: 0.97 }}
          >
            Ver detalhes
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

const Products: React.FC = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const product = PRODUCTS[active];
  const accent = ACCENTS[active % ACCENTS.length];

  const go = useCallback(
    (next: number) => {
      const len = PRODUCTS.length;
      setActive(((next % len) + len) % len);
    },
    []
  );

  useEffect(() => {
    const onSelect = (ev: Event) => {
      const id = (ev as CustomEvent<{ id: string }>).detail?.id;
      if (!id) return;
      const idx = PRODUCTS.findIndex((p) => p.id === id);
      if (idx >= 0) setActive(idx);
    };
    window.addEventListener(PRODUCT_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(PRODUCT_SELECT_EVENT, onSelect);
  }, []);

  // Keyboard (desktop)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const section = document.getElementById('produtos');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(active + 1);
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(active - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, go]);

  useEffect(() => {
    if (!detailOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [detailOpen]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x;
    const velocity = info.velocity.x;
    if (swipe < -60 || velocity < -500) go(active + 1);
    else if (swipe > 60 || velocity > 500) go(active - 1);
  };

  return (
    <section
      id="produtos"
      className="pt-6 sm:pt-8 pb-16 sm:pb-24 px-4 sm:px-6 relative overflow-visible"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-brand-faint/30 to-transparent" aria-hidden />

      <div className="container mx-auto">
        <Reveal>
          <div className="products-offset flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6 sm:mb-8 relative z-[60]">
            <div className="text-center lg:text-left">
              <p className="section-kicker justify-center lg:justify-start">Produtos</p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-ink mb-2">
                Soluções e <span className="text-mark">funcionalidades</span>
              </h2>
              <p className="text-ink-muted max-w-md mb-0 leading-relaxed text-sm sm:text-base mx-auto lg:mx-0">
                Arraste, passe o mouse ou use as setas — explore cada produto em produção.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-ink-muted">
              <Hand className="w-3.5 h-3.5 text-brand" />
              <span className="hidden sm:inline">Mouse · Dedo · ← →</span>
              <span className="sm:hidden">Deslize para trocar</span>
            </div>
          </div>
        </Reveal>

        {/* Product tabs */}
        <Reveal delay={40}>
          <div className="relative mb-6 sm:mb-8">
            <div
              ref={trackRef}
              className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory -mx-1 px-1"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {PRODUCTS.map((p, i) => {
                const a = ACCENTS[i % ACCENTS.length];
                const isActive = i === active;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go(i)}
                    className="pressable relative snap-start shrink-0 rounded-full px-4 py-2.5 text-sm font-bold min-h-[44px] border transition-[color,border-color,background-color] duration-150"
                    style={{
                      color: isActive ? '#fff' : undefined,
                      borderColor: isActive ? a.bar : 'rgba(226,232,240,1)',
                      background: isActive ? a.bar : 'rgba(255,255,255,0.9)',
                    }}
                    aria-pressed={isActive}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="product-tab-glow"
                        className="absolute inset-0 rounded-full"
                        style={{ boxShadow: `0 10px 24px -8px ${a.glow}` }}
                        transition={springSnap}
                      />
                    )}
                    <span className="relative z-10">{p.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Stage */}
        <div className="relative">
          <div className="hidden sm:flex absolute -left-1 top-1/2 -translate-y-1/2 z-20">
            <button
              type="button"
              aria-label="Produto anterior"
              onClick={() => go(active - 1)}
              className="pressable h-11 w-11 rounded-full border border-line bg-white/90 shadow-panel flex items-center justify-center text-ink hover:border-brand/40"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
          <div className="hidden sm:flex absolute -right-1 top-1/2 -translate-y-1/2 z-20">
            <button
              type="button"
              aria-label="Próximo produto"
              onClick={() => go(active + 1)}
              className="pressable h-11 w-11 rounded-full border border-line bg-white/90 shadow-panel flex items-center justify-center text-ink hover:border-brand/40"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <motion.div
            className="relative mx-auto max-w-3xl touch-pan-y"
            drag={reduce ? false : 'x'}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={onDragEnd}
            style={{ touchAction: 'pan-y' }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={product.id}
                initial={
                  reduce
                    ? false
                    : { opacity: 0, transform: 'translateX(28px) scale(0.98)' }
                }
                animate={{ opacity: 1, transform: 'translateX(0px) scale(1)' }}
                exit={{ opacity: 0, transform: 'translateX(-22px) scale(0.98)' }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="px-0 sm:px-10"
              >
                <TiltCard
                  product={product}
                  accent={accent}
                  active
                  onOpen={() => setDetailOpen(true)}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Dots */}
          <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Produtos">
            {PRODUCTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={p.title}
                onClick={() => go(i)}
                className="pressable relative h-2.5 rounded-full min-w-[10px] transition-[width,background-color] duration-200"
                style={{
                  width: i === active ? 28 : 10,
                  background: i === active ? ACCENTS[i % ACCENTS.length].bar : '#CBD5E1',
                }}
              />
            ))}
          </div>
        </div>

        {/* Thumbnail strip — desktop interaction */}
        <Reveal delay={80}>
          <div className="mt-8 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {PRODUCTS.map((p, i) => {
              const a = ACCENTS[i % ACCENTS.length];
              const isActive = i === active;
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  onClick={() => go(i)}
                  onHoverStart={() => {
                    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                      go(i);
                    }
                  }}
                  className="pressable text-left rounded-2xl border bg-white/90 p-3.5 sm:p-4 overflow-hidden relative min-h-[96px]"
                  style={{
                    borderColor: isActive ? a.bar : 'rgba(226,232,240,1)',
                    boxShadow: isActive ? `0 12px 28px -16px ${a.glow}` : undefined,
                  }}
                  whileHover={
                    reduce
                      ? undefined
                      : { y: -3, transition: { duration: 0.18, ease: EASE_OUT } }
                  }
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                >
                  <div className={`mb-2 w-fit rounded-lg p-2 ${a.chip}`}>{p.icon}</div>
                  <div className="text-sm font-bold text-ink leading-snug">{p.title}</div>
                  {isActive && (
                    <motion.div
                      layoutId="thumb-bar"
                      className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                      style={{ background: a.bar }}
                      transition={springSnap}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </Reveal>
      </div>

      {/* Mobile detail sheet */}
      <AnimatePresence>
        {detailOpen && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-slate-950/55"
              aria-label="Fechar"
              onClick={() => setDetailOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-sheet-title"
              initial={{ opacity: 0, transform: 'translateY(100%)' }}
              animate={{ opacity: 1, transform: 'translateY(0%)' }}
              exit={{ opacity: 0, transform: 'translateY(100%)' }}
              transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.y > 100 || info.velocity.y > 500) setDetailOpen(false);
              }}
              className="relative z-10 w-full sm:max-w-lg bg-paper rounded-t-3xl sm:rounded-3xl border border-line shadow-lift p-5 sm:p-7 max-h-[88svh] overflow-y-auto"
              style={{ touchAction: 'none' }}
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden />
              <div className={`mb-4 w-fit rounded-xl p-3 ${accent.chip}`}>{product.icon}</div>
              <h3 id="product-sheet-title" className="text-2xl font-bold text-ink mb-2">
                {product.title}
              </h3>
              <p className="text-ink-muted mb-5 leading-relaxed">{product.description}</p>
              <ul className="space-y-2.5 mb-6">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm font-medium text-ink-soft">
                    <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: accent.bar }} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2">
                {product.href && (
                  <a
                    href={product.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable btn-accent rounded-xl py-3.5 text-center text-sm font-bold min-h-[48px]"
                  >
                    Abrir produto
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="pressable btn-ghost rounded-xl py-3.5 text-sm font-bold min-h-[48px]"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Products;
