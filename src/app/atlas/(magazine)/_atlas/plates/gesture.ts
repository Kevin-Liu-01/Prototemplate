/** `hold` drops an event that belongs to a gesture which already turned a slide. */
export type WheelAction = 'scroll' | 'turn' | 'hold';

/** The travel, in pixels, that turns a slide, past a resting finger's tremble. */
const TRAVEL = 12;
/** A wheel still for this long has ended its gesture. */
const QUIET_MS = 150;
/** A busy browser drops events, so weaker scrolling within this long is still the same swipe's momentum. */
const MOMENTUM_QUIET_MS = 400;
/** Scrolling kept up for this long turns again without a pause. */
const SUSTAINED_MS = 700;

/** One swipe turns one slide however fast it is; `now` must be the event's own time, which a busy page does not delay. */
export function createWheelGesture() {
  let state: 'open' | 'turned' | 'free' = 'open';
  let direction = 0;
  let travel = 0;
  let pace = 0;
  let peak = 0;
  let lastAt = -Infinity;
  let turnedAt = 0;

  return (delta: number, now: number, canTurn: boolean): WheelAction => {
    const size = Math.abs(delta);
    const fading = pace < peak * 0.6;
    const quiet = size < pace * 0.8 ? MOMENTUM_QUIET_MS : QUIET_MS;
    // momentum only fades, so scrolling that grows again is a new swipe
    const pushed = fading && size > pace * 2 + 10;
    const sustained =
      state === 'turned' && !fading && now - turnedAt > SUSTAINED_MS;
    if (
      now - lastAt > quiet ||
      Math.sign(delta) !== direction ||
      pushed ||
      sustained
    ) {
      state = canTurn ? 'open' : 'free';
      direction = Math.sign(delta);
      travel = 0;
      pace = size;
      peak = size;
    }
    lastAt = now;
    pace = pace * 0.7 + size * 0.3;
    peak = Math.max(peak, pace);
    if (state === 'free') return 'scroll';
    if (state === 'turned') return 'hold';
    travel += size;
    if (travel < TRAVEL) return 'hold';
    state = 'turned';
    turnedAt = now;
    return 'turn';
  };
}
