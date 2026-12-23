type Pace = {
  /** The next beat on the way to `to`. `swiped` means a fast scroll went past the beats between. */
  step: (from: number, to: number, swiped: boolean) => number;
  /** How long `from` stays before the change, and whether a fast scroll postpones it. */
  wait: (from: number, to: number) => { hold: number; settle: boolean };
  apply: (beat: number) => void;
  /** False while the page loads, when a restored scroll shows its beat at once. */
  settled: () => boolean;
};

/** Scrolling faster than this, in px per ms, is travel rather than reading. */
const FAST = 2;
const SETTLE_MS = 140;
/** Long enough to tell the first movement of a swipe from a slow scroll. */
const NOTICE_MS = 80;

/** Turns scroll positions into beats that play one at a time. A fast swipe skips to where it lands. */
export function createPacer({ step, wait, apply, settled }: Pace) {
  let current: number | null = null;
  let target = 0;
  let changedAt = -Infinity;
  let fastAt = -Infinity;
  let leftAt = 0;
  let lastY = 0;
  let lastAt = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const run = () => {
    clearTimeout(timer);
    if (current === null || current === target) return;
    const now = performance.now();
    const next = step(current, target, fastAt >= leftAt);
    const { hold, settle } = wait(current, next);
    const due = Math.max(
      changedAt + hold,
      settle ? Math.max(fastAt + SETTLE_MS, leftAt + NOTICE_MS) : 0
    );
    if (due > now) {
      timer = setTimeout(run, Math.ceil(due - now));
      return;
    }
    current = next;
    changedAt = now;
    apply(next);
    run();
  };

  return {
    update(beat: number, y: number) {
      const now = performance.now();
      if (target === current && beat !== current) leftAt = now;
      target = beat;
      if (current === null || (current !== beat && !settled())) {
        clearTimeout(timer);
        current = beat;
        apply(beat);
      }
      if (y !== lastY) {
        // A pause or a late frame distorts the interval, so it is held between one frame and 150 ms.
        const elapsed = Math.max(16, Math.min(150, now - lastAt));
        if (Math.abs(y - lastY) / elapsed > FAST) fastAt = now;
        lastY = y;
        lastAt = now;
      }
      run();
    },
    stop: () => clearTimeout(timer),
  };
}

/** A reader's own pace shows each nearby figure in turn; a swipe or a long jump goes straight to the last. */
export function figureStep(from: number, to: number, swiped: boolean) {
  return !swiped && to > from && to - from <= 6 ? from + 1 : to;
}

export const COVER_BEAT = 0;
export const EPIGRAPH_BEAT = 1;
export const STORY_BEAT = 2;
/** The score has left the stage and the first figure has not arrived. */
export const CLEAR_BEAT = 3;

/** The slide one turn in `dir` leads to, or null where the story scrolls on instead. */
export function turnFrom(slide: number, dir: number, epigraph: boolean) {
  if (!dir || (dir > 0 && slide >= STORY_BEAT)) return null;
  const next = slide + dir;
  if (next === EPIGRAPH_BEAT && !epigraph) return next + dir;
  return Math.max(COVER_BEAT, next);
}

/** The cover lifts before the text arrives, and the score docks before the first figure. */
export function bookStep(
  from: number,
  to: number,
  swiped: boolean,
  has: { epigraph: boolean; score: boolean }
) {
  if (from === COVER_BEAT && has.epigraph && to > EPIGRAPH_BEAT)
    return EPIGRAPH_BEAT;
  if (from < STORY_BEAT && to > STORY_BEAT) return STORY_BEAT;
  if (from === STORY_BEAT && has.score && to > CLEAR_BEAT) return CLEAR_BEAT;
  if (from < CLEAR_BEAT) return to;
  return figureStep(from, to, swiped);
}

export function bookWait(from: number, to: number) {
  // a turn back to the opening is one deliberate swipe, so only the story's own figures wait for a scroll to slow
  const settle = from >= STORY_BEAT && to >= STORY_BEAT;
  if (to < from) return { hold: from === EPIGRAPH_BEAT ? 600 : 300, settle };
  if (from === COVER_BEAT) return { hold: 600, settle };
  if (from === EPIGRAPH_BEAT) return { hold: 1000, settle };
  if (from === STORY_BEAT)
    return { hold: to === CLEAR_BEAT ? 450 : 750, settle };
  if (from === CLEAR_BEAT) return { hold: 700, settle };
  return { hold: 450, settle };
}
