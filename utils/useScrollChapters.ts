import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';
import { useTouchChapters } from './useTouchChapters';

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

  useTouchChapters(ref, count, stageHeight);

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
