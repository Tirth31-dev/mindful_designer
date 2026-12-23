/**
 * Centralized motion tokens for Mindful Designer.
 * Adjust durations, easing curves, or springs here to tune the whole site.
 */

export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];
export const CURTAIN_EASE: readonly [number, number, number, number] = [0.76, 0, 0.24, 1];

export const MOTION_DURATION = {
  /** Fast kinetic preloader count (total stays <= 1.1s) */
  preloaderCount: 0.68,
  /** Curtain wipe upward into hero */
  preloaderWipe: 0.4,
  /** Standard section / card reveal */
  reveal: 0.72,
  /** Masked display headline line reveal */
  lineReveal: 0.82,
  /** Hero portrait settle */
  portraitSettle: 1.0,
  /** Filter / modal / UI transitions */
  ui: 0.36,
} as const;

export const HERO_DELAY = {
  eyebrow: 0.08,
  headlineLine1: 0.14,
  headlineLine2: 0.24,
  copy: 0.34,
  ctas: 0.44,
  portrait: 0.2,
} as const;

export const CURSOR_SPRING = {
  stiffness: 420,
  damping: 36,
  mass: 0.42,
} as const;

export const MAGNETIC_SPRING = {
  stiffness: 320,
  damping: 22,
  mass: 0.45,
} as const;

export const TILT_SPRING = {
  stiffness: 260,
  damping: 26,
  mass: 0.55,
} as const;

/** Shared Lenis smooth-scroll curve */
export const LENIS_EASING = (progress: number): number =>
  Math.min(1, 1.001 - Math.pow(2, -10 * progress));

export const LENIS_CONFIG = {
  duration: 1.1,
  anchorDuration: 1.2,
  anchorOffset: -88,
} as const;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: "some" as const,
};
