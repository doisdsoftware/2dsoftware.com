/** Tokens compartilhados — curvas do animate skill (Emil Kowalski). */
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const MODAL_TRANSITION = {
  duration: 0.25,
  ease: EASE_OUT,
} as const;

export const MENU_TRANSITION = {
  duration: 0.22,
  ease: EASE_OUT,
} as const;

export const BANNER_TRANSITION = {
  duration: 0.28,
  ease: EASE_OUT,
} as const;

export const REVEAL_TRANSITION = {
  duration: 0.45,
  ease: EASE_OUT,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
