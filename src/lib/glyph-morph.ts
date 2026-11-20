/**
 * The glyph morph: one block of text changes into another character by
 * character. Characters both texts share slide to their new place, and the
 * rest fade out where they stood or fade in where they land. The printed text
 * stays one ordinary text layer; the moving characters are an overlay that
 * exists only while a morph runs, so the settled text is the real text at
 * full ink. React wrapper: src/components/shared/GlyphMorph.tsx.
 */

export type GlyphStyle = {
  color: string;
  fontFamily: string;
  fontSize: string;
  fontStyle: string;
  fontWeight: string;
  fontFeatureSettings: string;
  fontVariationSettings: string;
  letterSpacing: string;
  textTransform: string;
};

export type Glyph = {
  ch: string;
  /** Characters only pair with characters of the same lane (`data-morph-lane` on an ancestor). */
  lane: string;
  x: number;
  y: number;
  h: number;
  style: GlyphStyle;
};

export type GlyphMorph = {
  /** Morphs from the glyphs printed in `fromRoot` (or the overlay in flight) to those printed in `toRoot`. */
  run: (fromRoot: Element, toRoot: Element) => void;
  destroy: () => void;
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MOVE_MS = 500;
const LEAVE_MS = 300;
const RISE_PX = 6;
/** Stagger per pixel of the glyph's target x, so a line settles left to right. */
const STAGGER_PER_PX = 0.75;
const STAGGER_MAX_MS = 180;
/** Above this many LCS cells the morph fades the whole text instead of pairing glyphs. */
const PAIR_LIMIT = 1_500_000;

/**
 * Scripts whose characters join or reorder when shaped. Splitting them into
 * separate glyphs breaks the word (DESIGN.md section 8), so a text that holds
 * one fades whole instead.
 */
const SHAPED =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Mongolian}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Thai}\p{Script=Lao}\p{Script=Tibetan}\p{Script=Myanmar}\p{Script=Khmer}]/u;

export function isShaped(text: string): boolean {
  return SHAPED.test(text);
}

/** The longest common subsequence of two glyph strings, as a map from each `b` index to its `a` index. */
export function commonPairs(a: readonly string[], b: readonly string[]): Map<number, number> {
  const pairs = new Map<number, number>();
  const w = b.length + 1;
  const dp = new Uint16Array((a.length + 1) * w);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i * w + j] =
        a[i] === b[j] ? dp[(i + 1) * w + j + 1]! + 1 : Math.max(dp[(i + 1) * w + j]!, dp[i * w + j + 1]!);
    }
  }
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) pairs.set(j++, i++);
    else if (dp[(i + 1) * w + j]! >= dp[i * w + j + 1]!) i++;
    else j++;
  }
  return pairs;
}

type Lettered = { ch: string; lane: string };

/** Pairs glyphs lane by lane, so no character crosses from one lane into another. */
export function pairByLane(from: readonly Lettered[], to: readonly Lettered[]): Map<number, number> {
  const pairs = new Map<number, number>();
  const lanes = new Set([...from, ...to].map((g) => g.lane));
  for (const lane of lanes) {
    const a = from.flatMap((g, i) => (g.lane === lane ? [i] : []));
    const b = to.flatMap((g, i) => (g.lane === lane ? [i] : []));
    for (const [j, i] of commonPairs(
      a.map((i) => from[i]!.ch),
      b.map((i) => to[i]!.ch),
    )) {
      pairs.set(b[j]!, a[i]!);
    }
  }
  return pairs;
}

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

function graphemes(text: string): { segment: string; index: number }[] {
  if (segmenter) return Array.from(segmenter.segment(text), ({ segment, index }) => ({ segment, index }));
  let index = 0;
  return Array.from(text, (segment) => {
    const at = index;
    index += segment.length;
    return { segment, index: at };
  });
}

function styleOf(el: Element): GlyphStyle {
  const s = getComputedStyle(el);
  return {
    color: s.color,
    fontFamily: s.fontFamily,
    fontSize: s.fontSize,
    fontStyle: s.fontStyle,
    fontWeight: s.fontWeight,
    fontFeatureSettings: s.fontFeatureSettings,
    fontVariationSettings: s.fontVariationSettings,
    letterSpacing: s.letterSpacing,
    textTransform: s.textTransform,
  };
}

/** The box that clips `el` inside `root`: a glyph scrolled out of view there is left out. */
function clipOf(el: Element, root: Element): DOMRect {
  let clip = root.getBoundingClientRect();
  for (let node: Element | null = el; node && node !== root; node = node.parentElement) {
    const s = getComputedStyle(node);
    if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
    const r = node.getBoundingClientRect();
    const left = Math.max(clip.left, r.left);
    const top = Math.max(clip.top, r.top);
    clip = new DOMRect(left, top, Math.min(clip.right, r.right) - left, Math.min(clip.bottom, r.bottom) - top);
  }
  return clip;
}

/** Every visible character printed under `root`, placed relative to `origin`. Spaces are left out. */
export function readGlyphs(root: Element, origin: DOMRect): Glyph[] {
  const out: Glyph[] = [];
  const parents = new Map<Element, { style: GlyphStyle; lane: string; clip: DOMRect }>();
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    const parent = text.parentElement;
    if (!parent || !text.data.trim()) continue;
    let info = parents.get(parent);
    if (!info) {
      info = {
        style: styleOf(parent),
        lane: parent.closest('[data-morph-lane]')?.getAttribute('data-morph-lane') ?? '',
        clip: clipOf(parent, root),
      };
      parents.set(parent, info);
    }
    for (const { segment, index } of graphemes(text.data)) {
      if (!segment.trim()) continue;
      range.setStart(text, index);
      range.setEnd(text, index + segment.length);
      const r = range.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (r.width <= 1 && r.height <= 1) continue;
      if (cx < info.clip.left || cx > info.clip.right || cy < info.clip.top || cy > info.clip.bottom) continue;
      out.push({ ch: segment, lane: info.lane, x: r.left - origin.left, y: r.top - origin.top, h: r.height, style: info.style });
    }
  }
  return out;
}

function place(span: HTMLSpanElement, g: Glyph, rise: number) {
  span.style.transform = `translate(${g.x}px, ${g.y + rise}px)`;
  span.style.lineHeight = `${g.h}px`;
  span.style.height = `${g.h}px`;
  Object.assign(span.style, g.style);
}

/**
 * Binds a morph to `host`, which holds the printed text, and `layer`, an empty
 * positioned overlay over it. While a morph runs, `host` carries
 * `data-morphing`, and its stylesheet hides the printed glyphs (and only the
 * glyphs) under the overlay.
 */
export function createGlyphMorph(host: HTMLElement, layer: HTMLElement): GlyphMorph {
  let timer = 0;
  let frame = 0;

  const clear = () => {
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    layer.replaceChildren();
    host.removeAttribute('data-morphing');
  };

  /** The glyphs of a morph in flight, where they are drawn this frame. */
  const inFlight = (origin: DOMRect): Glyph[] =>
    Array.from(layer.querySelectorAll<HTMLSpanElement>('span[data-glyph]'), (span) => {
      const r = span.getBoundingClientRect();
      return {
        ch: span.textContent ?? '',
        lane: span.dataset.lane ?? '',
        x: r.left - origin.left,
        y: r.top - origin.top,
        h: r.height,
        style: styleOf(span),
      };
    });

  const finishIn = (ms: number) => {
    timer = window.setTimeout(clear, ms);
  };

  /* Fades the whole text: for shaped scripts and for texts too long to pair. */
  const fadeWhole = (fromRoot: Element, toRoot: Element, origin: DOMRect) => {
    const ghost = fromRoot.cloneNode(true) as HTMLElement;
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { position: 'absolute', left: '0', top: '0', width: `${origin.width}px`, visibility: 'visible' });
    layer.append(ghost);
    ghost.animate([{ opacity: 1 }, { opacity: 0, transform: `translateY(${-RISE_PX}px)` }], {
      duration: LEAVE_MS,
      easing: 'ease-out',
      fill: 'forwards',
    });
    toRoot.animate([{ opacity: 0, transform: `translateY(${RISE_PX}px)` }, { opacity: 1, transform: 'none' }], {
      duration: MOVE_MS,
      easing: EASE,
    });
    finishIn(LEAVE_MS);
  };

  const run = (fromRoot: Element, toRoot: Element) => {
    const origin = host.getBoundingClientRect();
    const flying = layer.querySelector('span[data-glyph]') !== null;
    const from = flying ? inFlight(origin) : readGlyphs(fromRoot, origin);
    clear();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!flying && fromRoot.textContent === toRoot.textContent) return;
    const to = readGlyphs(toRoot, origin);
    const text = (fromRoot.textContent ?? '') + (toRoot.textContent ?? '');
    if (isShaped(text) || from.length * to.length > PAIR_LIMIT) {
      fadeWhole(fromRoot, toRoot, origin);
      return;
    }

    const pairs = pairByLane(from, to);
    const kept = new Set(pairs.values());
    const settle: (() => void)[] = [];
    const spans: HTMLSpanElement[] = [];

    const make = (g: Glyph) => {
      const span = document.createElement('span');
      span.textContent = g.ch;
      spans.push(span);
      return span;
    };

    from.forEach((g, i) => {
      if (kept.has(i)) return;
      const span = make(g);
      place(span, g, 0);
      settle.push(() => {
        span.style.transition = `opacity ${LEAVE_MS}ms ease-out, transform ${LEAVE_MS}ms ease-out`;
        span.style.opacity = '0';
        span.style.transform = `translate(${g.x}px, ${g.y - RISE_PX}px)`;
      });
    });

    to.forEach((g, j) => {
      const i = pairs.get(j);
      const span = make(g);
      span.dataset.glyph = '';
      span.dataset.lane = g.lane;
      const delay = Math.min(Math.round(g.x * STAGGER_PER_PX), STAGGER_MAX_MS);
      if (i === undefined) {
        place(span, g, RISE_PX);
        span.style.opacity = '0';
        settle.push(() => {
          span.style.transition = `opacity ${MOVE_MS}ms ${EASE}, transform ${MOVE_MS}ms ${EASE}`;
          span.style.opacity = '1';
          span.style.transform = `translate(${g.x}px, ${g.y}px)`;
        });
        return;
      }
      place(span, from[i]!, 0);
      settle.push(() => {
        span.style.transition = ['transform', 'color'].map((p) => `${p} ${MOVE_MS}ms ${EASE} ${delay}ms`).join(', ');
        place(span, g, 0);
      });
    });

    layer.append(...spans);
    host.setAttribute('data-morphing', '');
    /* Two frames, so every glyph paints at its start before it transitions. */
    frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => settle.forEach((go) => go()));
    });
    finishIn(STAGGER_MAX_MS + MOVE_MS + 100);
  };

  return { run, destroy: clear };
}
