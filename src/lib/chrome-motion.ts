// General Translation's chrome motion, taken from the Captions overlay so
// product surfaces share one set of durations and eases. The CSS twins live in
// src/components/motion/motion.css. Ported from gt-cloud
// packages/ui/src/lib/motion.ts (PR 6542, branch k/dashboard-start, acc01213c5).

export const MS = {
  fast: 120,
  leave: 140,
  toast: 160,
  enter: 200,
  move: 220,
} as const;

/** An arrival: fast in, long settle. */
export const EASE_OUT = 'cubic-bezier(0.2, 0, 0, 1)';
/** A move from one place to another (power2.inOut). */
export const EASE_MOVE = 'cubic-bezier(0.45, 0, 0.55, 1)';

const SPRING_SETTLE = 9.23; // omega * t at 0.1 % from rest

/** A critically damped spring that rests in `settleMs`, sampled into a CSS `linear()` easing with no overshoot. */
export function springEasing(settleMs: number, samples = 16): string {
  const omega = SPRING_SETTLE / settleMs;
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    if (i === samples) return 1;
    const t = (i / samples) * settleMs;
    const x = 1 - (1 + omega * t) * Math.exp(-omega * t);
    return Math.round(x * 1000) / 1000;
  });
  return `linear(${points.join(', ')})`;
}

type MediaView = { matchMedia?: (query: string) => { matches: boolean } };

/** A window that cannot answer the query (a test DOM) counts as reduced. */
export function reducedMotion(view: MediaView): boolean {
  return (
    typeof view.matchMedia !== 'function' ||
    view.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

type Animatable = Pick<Element, 'animate'> & {
  ownerDocument: { defaultView: MediaView | null };
};

/** Plays `keyframes`, or nothing under reduced motion, so content always lands in its final state. */
export function play(
  el: Animatable,
  keyframes: Keyframe[],
  timing: KeyframeAnimationOptions
): Animation | null {
  const view = el.ownerDocument.defaultView ?? window;
  if (typeof el.animate !== 'function' || reducedMotion(view)) return null;
  return el.animate(keyframes, timing);
}

/** Finishes running WAAPI animations under `el`, so a press never lands on a moving target. */
export function finishUnder(el: Element): void {
  if (typeof el.getAnimations !== 'function') return;
  for (const animation of el.getAnimations({ subtree: true })) {
    if (animation instanceof CSSAnimation) continue;
    if (animation.playState === 'running') animation.finish();
  }
}

/** The arrival of something the user's action caused: an opacity rise with a small travel. */
export function arrive(
  el: Animatable,
  { rise, ms }: { rise: number; ms: number }
): Animation | null {
  return play(
    el,
    [
      { opacity: 0, transform: `translateY(${rise}px)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: ms, easing: EASE_OUT }
  );
}

/** The hover plate's travel between two places `distance` px apart. */
export function plateTravelMs(distance: number): number {
  return Math.min(MS.move, 180 + Math.abs(distance) * 0.25);
}
