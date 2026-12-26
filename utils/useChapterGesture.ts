import { useEffect, useRef, type RefObject, type TouchEvent } from 'react';

/**
 * Em palcos fixos, o gesto lateral troca de capítulo.
 * O scroll vertical continua avançando a página normalmente.
 */
export function useChapterGesture(
  sectionRef: RefObject<HTMLElement | null>,
  index: number,
  goTo: (next: number) => void
) {
  const indexRef = useRef(index);
  const goRef = useRef(goTo);
  const start = useRef<{ x: number; y: number } | null>(null);
  indexRef.current = index;
  goRef.current = goTo;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let acc = 0;
    let lockUntil = 0;
    let idle = 0;

    const pinned = () => {
      const rect = section.getBoundingClientRect();
      return rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
    };

    const step = (dir: number) => {
      const now = performance.now();
      if (now < lockUntil) return;
      lockUntil = now + 620;
      goRef.current(indexRef.current + dir);
    };

    const onWheel = (event: WheelEvent) => {
      if (!pinned()) return;
      if (Math.abs(event.deltaX) < 8 || Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.15) return;
      event.preventDefault();
      const now = performance.now();
      if (now < lockUntil) return;
      acc += event.deltaX;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        acc = 0;
      }, 180);
      if (Math.abs(acc) < 36) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      step(dir);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener('wheel', onWheel);
    };
  }, [sectionRef]);

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    start.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: TouchEvent) => {
    if (!start.current) return;
    const dx = event.changedTouches[0].clientX - start.current.x;
    const dy = event.changedTouches[0].clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goRef.current(indexRef.current + (dx < 0 ? 1 : -1));
    }
  };

  const onTouchCancel = () => {
    start.current = null;
  };

  return { onTouchStart, onTouchEnd, onTouchCancel };
}
