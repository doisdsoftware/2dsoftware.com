import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Descansa em cada capítulo e desliza no meio do trecho. */
export function rest(p: number) {
  const i = Math.floor(p);
  return i + ease(Math.min(1, Math.max(0, (p - i - 0.18) / 0.64)));
}

/** Escreve a posição do scroll em --p no palco, só com a seção na tela. */
export function useStageProgress(
  sectionRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
  progress: RefObject<number>
) {
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const still = prefersReducedMotion();
    // No toque o scroll já é contínuo: menos atraso deixa o efeito preso ao dedo.
    const follow = window.matchMedia('(pointer: coarse)').matches ? 18 : 9;
    let frame = 0;
    let last = 0;
    let written = '';
    let p = rest(progress.current ?? 0);
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const raw = progress.current ?? 0;
      const goal = still ? Math.round(raw) : rest(raw);
      p = still || Math.abs(goal - p) < 0.0005 ? goal : p + (goal - p) * (1 - Math.exp(-follow * dt));
      const next = p.toFixed(4);
      if (next !== written) {
        written = next;
        stageRef.current?.style.setProperty('--p', next);
      }
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [sectionRef, stageRef, progress]);
}
