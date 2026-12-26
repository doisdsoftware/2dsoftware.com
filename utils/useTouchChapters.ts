import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';

const GLIDE = 560;

/**
 * No toque, cada deslizada move no máximo um capítulo, por mais forte que seja.
 * O dedo arrasta a página normalmente; ao soltar, ela desliza até o capítulo, sem embalo.
 * Antes do primeiro e depois do último capítulo, a rolagem é a do navegador.
 */
export function useTouchChapters(
  ref: RefObject<HTMLElement | null>,
  count: number,
  stageHeight: (el: HTMLElement) => number
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: coarse)').matches) return;
    const last = count - 1;

    /** Distância rolada dentro da seção, percurso total e tamanho de um capítulo. */
    const read = () => {
      const travel = el.offsetHeight - stageHeight(el);
      return { offset: -el.getBoundingClientRect().top, travel, step: travel / last };
    };
    const scrollToOffset = (offset: number) =>
      window.scrollTo({ top: window.scrollY + offset - read().offset, behavior: 'instant' });

    let frame = 0;
    let glide: { target: number; from: number; start: number } | null = null;
    const stop = () => {
      cancelAnimationFrame(frame);
      glide = null;
    };
    const glideTo = (target: number) => {
      stop();
      const { offset, step } = read();
      if (Math.abs(offset - target * step) < 1) return;
      if (prefersReducedMotion()) {
        scrollToOffset(target * step);
        return;
      }
      const g = { target, from: offset, start: performance.now() };
      glide = g;
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - g.start) / GLIDE));
        scrollToOffset(g.from + (target * read().step - g.from) * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
        else glide = null;
      };
      frame = requestAnimationFrame(tick);
    };

    type Drag = { mode: 'undecided' | 'chapter' | 'ignore'; y: number; base: number; from: number; lastY: number; time: number; speed: number };
    let drag: Drag | null = null;
    let touching = false;
    /** O navegador rolou por causa do toque (e ainda pode ter embalo). */
    let native = false;
    /** De que lado da seção o gesto começou. */
    let side = 0;
    /** Capítulo da borda que segura o embalo de quem chega de fora. */
    let held: number | null = null;
    let timer = 0;

    const onStart = (e: TouchEvent) => {
      touching = true;
      native = false;
      held = null;
      drag = null;
      window.clearTimeout(timer);
      unbrake();
      const { offset, travel, step } = read();
      side = offset < -2 ? -1 : offset > travel + 2 ? 1 : 0;
      if (travel <= 0 || side || e.touches.length !== 1 || !el.contains(e.target as Node)) {
        stop();
        return;
      }
      const y = e.touches[0].clientY;
      // Outra deslizada logo no começo da troca não pula mais um capítulo.
      const early = glide && performance.now() - glide.start < GLIDE * 0.55;
      const base = glide ? glide.target : Math.round(offset / step);
      if (!early) stop();
      drag = { mode: early ? 'ignore' : 'undecided', y, base, from: offset, lastY: y, time: e.timeStamp, speed: 0 };
    };

    const onMove = (e: TouchEvent) => {
      if (!drag) return;
      // Pinça de zoom, ou rolagem que o navegador já assumiu.
      if (e.touches.length !== 1 || !e.cancelable) {
        drag = null;
        return;
      }
      const y = e.touches[0].clientY;
      const moved = drag.y - y;
      if (drag.mode === 'undecided') {
        const leaving = (drag.base === 0 && moved < 0) || (drag.base === last && moved > 0);
        if (leaving) {
          drag = null;
          return;
        }
        if (moved !== 0) drag.mode = 'chapter';
      }
      e.preventDefault();
      if (drag.mode !== 'chapter') return;
      const dt = Math.max(1, e.timeStamp - drag.time);
      drag.speed = drag.speed * 0.4 + ((drag.lastY - y) / dt) * 0.6;
      drag.lastY = y;
      drag.time = e.timeStamp;
      const { step } = read();
      const low = Math.max(0, drag.base - 1) * step;
      const high = Math.min(last, drag.base + 1) * step;
      scrollToOffset(Math.min(high, Math.max(low, drag.from + moved)));
    };

    const onEnd = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      if (touching) return;
      const d = drag;
      drag = null;
      if (d?.mode === 'chapter') {
        const moved = d.y - d.lastY;
        const speed = e.timeStamp - d.time > 90 ? 0 : d.speed;
        const flick = Math.abs(speed) > 0.3 && Math.abs(moved) > 16 && Math.sign(speed) === Math.sign(moved);
        const far = Math.abs(moved) > window.innerHeight * 0.16;
        // Voltar o dedo antes de soltar cancela a troca.
        const back = Math.abs(speed) > 0.3 && Math.sign(speed) !== Math.sign(moved);
        const dir = (flick || far) && !back ? Math.sign(moved) : 0;
        glideTo(Math.min(last, Math.max(0, d.base + dir)));
        return;
      }
      if (native) {
        hold();
        wait();
      }
    };

    /** Tirar a rolagem por um instante é o que faz o navegador abandonar o embalo. */
    let release = 0;
    const brake = () => {
      if (release || document.body.style.overflow) return;
      document.body.style.overflow = 'hidden';
      release = window.setTimeout(unbrake, 90);
    };
    const unbrake = () => {
      // Só desfaz a própria trava: janelas abertas também travam o fundo.
      if (!release) return;
      window.clearTimeout(release);
      release = 0;
      document.body.style.overflow = '';
    };

    /** Quem chega de fora com embalo para no primeiro capítulo que encontra. */
    const hold = () => {
      const { offset, travel, step } = read();
      if (held === null && ((side < 0 && offset > 0) || (side > 0 && offset < travel))) {
        held = side < 0 ? 0 : last;
        brake();
      }
      if (held !== null && Math.abs(offset - held * step) > 1) scrollToOffset(held * step);
    };
    const settle = () => {
      if (touching || glide) return;
      native = false;
      held = null;
      const { offset, travel, step } = read();
      if (offset > 0 && offset < travel) glideTo(Math.round(offset / step));
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, held === null ? 130 : 320);
    };
    const onScroll = () => {
      if (glide || drag) return;
      if (touching) {
        native = true;
        return;
      }
      if (native) hold();
      wait();
    };

    const passive = { passive: true } as const;
    window.addEventListener('touchstart', onStart, passive);
    el.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd, passive);
    window.addEventListener('touchcancel', onEnd, passive);
    window.addEventListener('scroll', onScroll, passive);
    return () => {
      stop();
      unbrake();
      window.clearTimeout(timer);
      window.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, count, stageHeight]);
}
