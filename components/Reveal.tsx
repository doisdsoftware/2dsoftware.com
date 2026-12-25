import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../utils/motion';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Extra delay after entering view (ms) */
  delay?: number;
  /** How far the element rises (px) */
  y?: number;
  /** Once visible, stay visible */
  once?: boolean;
};

/**
 * Entrada de seção (marketing): uma vez por container.
 * Propósito: evitar salto brusco ao entrar na viewport.
 */
const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  y = 18,
  once = true,
}) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) io.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, reduce]);

  if (reduce) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, transform: `translateY(${y}px)` }}
      animate={
        shown
          ? { opacity: 1, transform: 'translateY(0px)' }
          : { opacity: 0, transform: `translateY(${y}px)` }
      }
      transition={{ duration: 0.45, delay: delay / 1000, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
