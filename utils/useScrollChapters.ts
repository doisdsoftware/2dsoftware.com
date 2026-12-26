import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';

/** Altura do palco fixo. Não muda quando a barra do navegador do celular some, ao contrário de innerHeight. */
const stageHeight = (el: HTMLElement) =>
  el.querySelector<HTMLElement>(':scope > .sticky')?.offsetHeight ?? window.innerHeight;

/**
 * Seção alta com um palco fixo (sticky): converte o scroll em capítulos.
 * `progress` é contínuo (0 a count - 1) e `index` é o capítulo mais próximo.
 */
export function useScrollChapters(ref: RefObject<HTMLElement | null>, count: number) {
  const progress = useRef(0);
  const chapter = useRef(0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - stageHeight(el);
      if (travel <= 0) return;
      const p = Math.min(1, Math.max(0, -rect.top / travel)) * (count - 1);
      progress.current = p;
      const next = Math.round(p);
      if (next !== chapter.current) {
        chapter.current = next;
        setIndex(next);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, count]);

  // No toque: quando o gesto termina entre dois capítulos, desliza até o próximo na direção do dedo.
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;
    let touching = false;
    let timer = 0;
    let dir = 0;
    let lastY = window.scrollY;
    const settle = () => {
      if (touching) return;
      const travel = el.offsetHeight - stageHeight(el);
      const top = el.getBoundingClientRect().top;
      if (travel <= 0 || -top <= 0 || -top >= travel) return;
      const p = (-top / travel) * (count - 1);
      const near = Math.round(p);
      // Um toque curto volta ao lugar; um gesto claro avança.
      const target = Math.abs(p - near) < 0.1 ? near : dir > 0 ? Math.ceil(p) : Math.floor(p);
      const y = top + window.scrollY + (travel * target) / (count - 1);
      if (Math.abs(y - window.scrollY) > 2) window.scrollTo({ top: y, behavior: 'smooth' });
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 110);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      wait();
    };
    const onTouch = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      if (touching) window.clearTimeout(timer);
      else wait();
    };
    const opts = { passive: true } as const;
    window.addEventListener('scroll', onScroll, opts);
    window.addEventListener('touchstart', onTouch, opts);
    window.addEventListener('touchend', onTouch, opts);
    window.addEventListener('touchcancel', onTouch, opts);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchend', onTouch);
      window.removeEventListener('touchcancel', onTouch);
    };
  }, [ref, count]);

  const goTo = useCallback(
    (i: number) => {
      const el = ref.current;
      if (!el) return;
      const travel = el.offsetHeight - stageHeight(el);
      const target = Math.min(count - 1, Math.max(0, i));
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY + (travel * target) / (count - 1),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [ref, count]
  );

  return { progress, chapter, index, goTo };
}
