'use client';

import { getImageProps } from 'next/image';
import { T, useGT, useLocale, Var } from 'gt-next';
import {
  Fragment,
  memo,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import type { MarkdownInline as InlineNode } from '@generaltranslation/ui/lib/markdown-inline-text';

import type { PlateFigure, Story } from './content';
import type { Block, Frame } from './parse';
import { isSettled, useMountEffect } from './hooks';
import {
  bookStep,
  bookWait,
  CLEAR_BEAT,
  COVER_BEAT,
  createPacer,
  STORY_BEAT,
  turnFrom,
} from './plates/pacing';
import { createWheelGesture } from './plates/gesture';
import { stageAt, stageStops } from './plates/positions';
import { LIVE_CAPTION } from './plates/Plate';
import Listen, { isOnStage, type ScorePosition } from './plates/Listen';
import { VersionsDemo } from './plates/Live';
import { isShort, leadOf, Mark } from './ui/Decor';
import AuthorNames from './ui/AuthorNames';
import DesignCredit from './ui/DesignCredit';
import Inline from './ui/Inline';
import ArticleImage from './ui/ArticleImage';
import { bylineDate } from './riffle/print';
import { prefersReducedMotion } from './motion';
import { useImageLoaded } from './ui/useImageLoaded';

type Props = { story: Story };

/** From this width the text keeps to the left half and the pictures show on a stage across the right half; below it each picture follows its paragraph. */
const WIDE = '(min-width: 900px)';

/** How long the score's words take to fade before its panel moves (plates.css). */
const SCORE_FADE_MS = 150;

function scorePlace(
  placed: ScorePosition | null,
  before: boolean,
  past: boolean,
  wide: boolean
): ScorePosition | null {
  if (before) return placed && 'hidden';
  if (past) return 'dock';
  return wide ? 'stage' : 'inline';
}

/** Where the opening lies flat, the score waits this far down the page for the cover to pass. */
const OPENING_NUDGE = 80;
/** The least finger travel that turns a slide. */
const TOUCH_TRAVEL = 24;
/** Where the opening runs as slides (reader.css, the opening). */
const OPENING =
  '(min-width: 900px) and (prefers-reduced-motion: no-preference)';
/** The keys that scroll the page, each with its direction. */
const OPENING_KEYS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  ' ': 1,
  ArrowUp: -1,
  PageUp: -1,
};

/** How tall a picture may stand on the stage, leaving room for its caption. */
const STAGE_TALLEST = 'calc((100dvh - var(--gtp-stage-room, 220px)) * 0.94)';

/** Each figure follows its introducing paragraph. The live globe opens with the introduction. */
function bookStops(page: HTMLElement, maxScroll: number) {
  const offset = docTop(page) - innerHeight * 0.5;
  const places: number[] = [];
  for (const mark of page.querySelectorAll<HTMLElement>('.gtp-print-at')) {
    if (mark.dataset.live) {
      places.push(places.at(-1) ?? offset + innerHeight * 0.15);
      continue;
    }
    let above = mark.previousElementSibling;
    while (above?.matches('.gtp-print-at, .gtp-print-m, .gtp-print-fig'))
      above = above.previousElementSibling;
    places.push(
      offset + (above instanceof HTMLElement ? above.offsetTop : mark.offsetTop)
    );
  }
  // An extra stop clears the stage at the sources.
  const sources = page.querySelector<HTMLElement>('h2#sources');
  if (sources) places.push(offset + sources.offsetTop);
  return stageStops(places, innerHeight, maxScroll - 40);
}

/** Where an element sits in the page, by the layout alone: a scroll animation's translate does not move it. */
function docTop(el: HTMLElement): number {
  let y = 0;
  for (
    let node: HTMLElement | null = el;
    node;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  )
    y += node.offsetTop;
  return y;
}

/** A section's tick on the rail: its heading's id and words, and where it starts as a share of the scroll. */
type Tick = { id: string; label: string; at: number };

/** A picture's box from its known size, so the page holds its place before it loads: as wide as the room allows, no taller than `tallest`; an upright picture smaller by the page's --gtp-upright (85%, less on a phone). */
function sized(
  frame: { width?: number; height?: number },
  tallest: string
): CSSProperties | undefined {
  if (!frame.width || !frame.height) return undefined;
  const scale = frame.height > frame.width ? 'var(--gtp-upright, 0.85)' : '1';
  return {
    width: `min(${scale} * 100%, ${tallest} * ${scale} * ${frame.width / frame.height})`,
    aspectRatio: `${frame.width} / ${frame.height}`,
  };
}

/** A quotation the story sets apart: the epigraph at its head, or a quotation in its text. */
const Quote = memo(function Quote({
  block,
}: {
  block: Extract<Block, { kind: 'note' }>;
}) {
  return (
    <blockquote
      className={
        block.name === 'Epigraph' ? 'gtp-print-epigraph' : 'gtp-print-quote'
      }
    >
      {block.paras.map((p, k) => (
        <p key={k}>
          <Inline nodes={p} />
        </p>
      ))}
    </blockquote>
  );
});

/** A small picture as a one-frame figure, so it shows as every picture does: on the stage beside the text, or centred in the text on a narrow screen. */
function sideFigure(b: Extract<Block, { kind: 'side' }>): PlateFigure {
  return {
    id: b.frame.src,
    label: null,
    frames: [b.frame],
    caption: b.caption,
    credit: b.credit,
    n: 0,
    live: null,
    light: null,
  };
}

/** Where a picture's (Source) leads: the first link its credit carries, else the list of sources. */
function sourceOf(credit: InlineNode[] | undefined): string | null {
  if (!credit?.length) return null;
  const find = (nodes: InlineNode[]): string | null => {
    for (const node of nodes) {
      if (node.t === 'link') return node.href;
      if (node.t === 'strong' || node.t === 'em') {
        const href = find(node.c);
        if (href) return href;
      }
    }
    return null;
  };
  return find(credit) ?? '#sources';
}

/** A picture's caption ending in a link to its source, as one sentence: … (Source). The full citation stays in the list of sources. */
function Captioned({
  caption,
  credit,
}: {
  caption?: InlineNode[];
  credit?: InlineNode[];
}) {
  const href = sourceOf(credit);
  const away =
    href && !href.startsWith('#')
      ? { target: '_blank', rel: 'noreferrer' }
      : {};
  return (
    <>
      {caption?.length ? <Inline nodes={caption} /> : null}
      {href ? (
        <>
          {caption?.length ? ' ' : null}
          <T>
            (
            <a className='gtp-print-source' href={href} {...away}>
              Source
            </a>
            )
          </T>
        </>
      ) : null}
    </>
  );
}

/** The glide under way, so a second press of the rail takes over from the first. */
let gliding: (() => void) | null = null;

/** Scrolls to `to` slowly, eased at both ends; a wheel, touch or key from the reader stops it, and it jumps when the reader asked for less motion. */
function glide(to: number) {
  gliding?.();
  const from = scrollY;
  const distance = to - from;
  if (prefersReducedMotion() || Math.abs(distance) < 2) {
    scrollTo({ top: to, behavior: 'instant' });
    return;
  }
  const duration = Math.min(1800, 800 + Math.abs(distance) * 0.06);
  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  let start = 0;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    removeEventListener('wheel', stop);
    removeEventListener('touchstart', stop);
    removeEventListener('keydown', stop);
    gliding = null;
  };
  const step = (now: number) => {
    start ||= now;
    const t = Math.min(1, (now - start) / duration);
    scrollTo({ top: from + distance * ease(t), behavior: 'instant' });
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  addEventListener('wheel', stop, { passive: true });
  addEventListener('touchstart', stop, { passive: true });
  addEventListener('keydown', stop);
  gliding = stop;
  frame = requestAnimationFrame(step);
}

/** The note numbers in a run of text, in order. */
function notesIn(nodes: InlineNode[]): string[] {
  return nodes.flatMap((node) =>
    node.t === 'fn'
      ? [node.n]
      : node.t === 'strong' || node.t === 'em' || node.t === 'link'
        ? notesIn(node.c)
        : []
  );
}

/** The baseline of each node's line, from a zero-size box set just before it; all are set, then read, so the page lays out once. */
function baselines(nodes: Element[]): number[] {
  const marks = nodes.map((node) => {
    const mark = document.createElement('span');
    mark.style.cssText =
      'display:inline-block;width:0;height:0;vertical-align:baseline';
    node.before(mark);
    return mark;
  });
  const tops = marks.map((mark) => mark.getBoundingClientRect().top);
  for (const mark of marks) mark.remove();
  return tops;
}

/* Sets the margin's notes by hand on a wide screen: each with its first line
   on its number's line, in order, each pushed down only as far as the one
   above it needs and below any wide picture in its way, with room to spare. */
function placeMargin(page: HTMLElement) {
  const items = [...page.querySelectorAll<HTMLElement>('.gtp-print-note')];
  if (!matchMedia(WIDE).matches) {
    for (const el of items) el.style.top = '';
    return;
  }
  const box = page.getBoundingClientRect();
  const edge = box.right + 24;
  const blocked = [
    ...page.querySelectorAll(
      '.gtp-print-media, .gtp-print-multiples, .gtp-versions'
    ),
  ]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.right > edge)
    .map((r) => ({ top: r.top - box.top, bottom: r.bottom - box.top }));

  const notes = items.flatMap((el) => {
    const ref = el.dataset.ref ? document.getElementById(el.dataset.ref) : null;
    return ref ? [{ el, ref }] : [];
  });
  const refs = baselines(notes.map(({ ref }) => ref));
  const firsts = baselines(
    notes.map(({ el }) => el.querySelector('.gtp-print-n') ?? el)
  );
  const boxes = notes.map(({ el }) => el.getBoundingClientRect());

  let floor = -Infinity;
  notes.forEach(({ el }, i) => {
    const { top, height: h } = boxes[i]!;
    const want = refs[i]! - box.top - (firsts[i]! - top);
    let y = Math.max(want, floor);
    for (const r of blocked)
      if (y < r.bottom + 24 && y + h > r.top - 24) y = r.bottom + 24;
    el.style.top = `${Math.round(y)}px`;
    floor = y + h + 16;
  });
}

/* The book look's body, inside the shared reader (Reader.tsx), which keeps
   the theme switch, the logo home and the page transition. On a wide screen
   the title page and then the text keep to the left 61.8%, and a stage
   across the rest shows the cover and then each picture with its caption as
   the reader reaches it. On a narrow screen the cover heads the page and
   each picture follows its paragraph. One face throughout, in sentence case;
   paragraphs part by a blank line, not an indent. The opening runs as
   slides, and the text takes the magazine's drop cap and section marks. */
export default function BookBody({ story }: Props) {
  const t = useGT();
  const { blocks, figures } = story;
  const [ticks, setTicks] = useState<Tick[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLElement>(null);
  const scoreSlot = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState<ScorePosition | null>(null);
  /** The layout the score shows, which changes a moment after `score`, once its content has faded. */
  const [scoreLook, setScoreLook] = useState<ScorePosition | null>(null);
  // the stage's pictures in the order of the page, after the cover: each figure, and each small picture as a one-frame figure
  const { pictures, pictureOf } = useMemo(() => {
    let n = 0;
    const pictureOf = blocks.map((b) => {
      if (b.kind === 'figure') return figures[n++];
      return b.kind === 'side' ? sideFigure(b) : undefined;
    });
    return {
      pictureOf,
      pictures: pictureOf.filter((figure) => figure !== undefined),
    };
  }, [blocks, figures]);
  const [stage, setStage] = useState(0);
  const [slide, setSlide] = useState(COVER_BEAT);
  // the furthest picture the scroll has reached: it and the two after it stay mounted, so each is loaded before it is shown
  const [reached, setReached] = useState(0);
  const notes = useMemo(
    () =>
      new Map(
        blocks.flatMap((b) =>
          b.kind === 'footnote' ? [[b.n, b.inline] as const] : []
        )
      ),
    [blocks]
  );
  // the paragraph that opens on the magazine's drop cap
  const lead = leadOf(blocks);
  // each section head's place among the story's sections, which picks its mark
  const sections = useMemo(
    () =>
      new Map(
        blocks
          .flatMap((b, i) => (b.kind === 'heading' ? [i] : []))
          .map((at, n) => [at, n])
      ),
    [blocks]
  );
  // the epigraph that heads the story, which the magazine's opening shows as its second slide
  const epigraph =
    blocks[0]?.kind === 'note' && blocks[0].name === 'Epigraph'
      ? blocks[0]
      : null;

  useMountEffect(() => {
    let frame = 0;
    let settling = 0;
    /** The opening's slide the reader has turned to, which no scroll position holds: the page starts at the story. */
    let turned = COVER_BEAT;
    /** The beat the page shows, which follows `turned` at the pacer's own time. */
    let beat = COVER_BEAT;
    let maxScroll = 0;
    let pictureStops: number[] = [];
    let coverHeight = 0;
    let scoreEnd = 0;
    let placed: ScorePosition | null = null;
    let looking = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const margin = matchMedia(WIDE);
    const slides = matchMedia(OPENING);
    const measureStage = () => {
      maxScroll = document.documentElement.scrollHeight - innerHeight;
      pictureStops =
        margin.matches && page.current
          ? bookStops(page.current, maxScroll)
          : [];
      const slot = scoreSlot.current;
      // the first picture comes with the story's first line, so the score docks there and never covers it
      if (slot && page.current && pictureStops[0] !== undefined)
        pictureStops[0] = Math.min(
          pictureStops[0],
          docTop(page.current) - innerHeight * 0.5
        );
      if (slot) {
        scoreEnd = docTop(slot) + slot.offsetHeight;
        const stageWidth =
          slot.firstElementChild?.getBoundingClientRect().width ?? 0;
        slot.style.setProperty('--stage-w', `${stageWidth}px`);
      }
      coverHeight =
        root.current?.querySelector<HTMLElement>('.gtp-head-pic')
          ?.offsetHeight ?? 0;
    };
    const openingOn = () =>
      opening.current?.dataset.armed !== undefined && slides.matches;
    const atTop = () => openingOn() && scrollY <= 1;
    /** The slide a scroll in `dir` turns to, or null where the page scrolls as usual, which it does only once the story shows. */
    const slideFor = (dir: number) =>
      atTop()
        ? (turnFrom(turned, dir, Boolean(epigraph)) ??
          (beat < STORY_BEAT ? turned : null))
        : null;
    const turnTo = (next: number) => {
      gliding?.();
      turned = next;
      updateStage();
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = OPENING_KEYS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      // keys that a field or a slider takes, and a space that presses a button or a link, are theirs
      const own =
        e.key === ' '
          ? 'input, textarea, select, [contenteditable], [role="slider"], button, a'
          : 'input, textarea, select, [contenteditable], [role="slider"]';
      if (e.target instanceof Element && e.target.closest(own)) return;
      const to = slideFor(e.key === ' ' && e.shiftKey ? -1 : dir);
      if (to === null) return;
      e.preventDefault();
      if (!e.repeat) turnTo(to);
    };
    const gesture = createWheelGesture();
    const onWheel = (e: WheelEvent) => {
      // Ctrl or Cmd with the wheel, or a pinch, zooms the page
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const dy =
        e.deltaY *
        (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (!dy) return;
      const to = slideFor(Math.sign(dy));
      const action = gesture(dy, e.timeStamp, to !== null);
      if (action === 'scroll') return;
      if (e.cancelable) e.preventDefault();
      if (action === 'turn' && to !== null) turnTo(to);
    };
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches.length === 1 ? (e.touches[0]?.clientY ?? null) : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (touchY === null || y === undefined || !e.cancelable) return;
      if (slideFor(Math.sign(touchY - y)) !== null) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      const y = e.changedTouches[0]?.clientY;
      if (touchY === null || y === undefined) return;
      const to =
        Math.abs(touchY - y) > TOUCH_TRAVEL
          ? slideFor(Math.sign(touchY - y))
          : null;
      touchY = null;
      if (to !== null) turnTo(to);
    };
    // only at the top may these cancel a scroll, as a listener that may makes every scroll wait for it; below it the wheel is
    // still watched, so a swipe that began in the story is known at the top and stops there
    let turning = false;
    const listenForTurns = (on: boolean) => {
      if (on === turning) return;
      turning = on;
      removeEventListener('wheel', onWheel);
      addEventListener('wheel', onWheel, { passive: !on });
      if (on) {
        touchY = null;
        addEventListener('touchstart', onTouchStart, { passive: true });
        addEventListener('touchmove', onTouchMove, { passive: false });
        addEventListener('touchend', onTouchEnd, { passive: true });
      } else {
        removeEventListener('touchstart', onTouchStart);
        removeEventListener('touchmove', onTouchMove);
        removeEventListener('touchend', onTouchEnd);
      }
    };
    const updateScore = () => {
      if (!scoreSlot.current) return;
      const wide = margin.matches;
      const before =
        wide && (openingOn() ? beat === COVER_BEAT : scrollY < OPENING_NUDGE);
      const past = wide ? beat >= CLEAR_BEAT : scrollY >= scoreEnd;
      const next = scorePlace(placed, before, past, wide);
      if (next === placed) return;
      const folds = placed && isOnStage(placed) !== isOnStage(next);
      placed = next;
      setScore(next);
      clearTimeout(looking);
      if (folds && wide && !still.matches)
        looking = window.setTimeout(() => setScoreLook(next), SCORE_FADE_MS);
      else setScoreLook(next);
    };
    const pacer = createPacer({
      step: (from, to, swiped) =>
        bookStep(from, to, swiped, {
          epigraph: Boolean(epigraph) && atTop(),
          score: Boolean(scoreSlot.current),
        }),
      wait: bookWait,
      apply: (next) => {
        beat = next;
        setSlide(Math.min(next, STORY_BEAT));
        setStage(Math.max(0, next - CLEAR_BEAT));
        updateScore();
      },
      settled: () => isSettled(root.current),
    });
    /** The beat the page calls for; the pacer decides when it plays. */
    const beatAt = () => {
      if (openingOn() && turned < STORY_BEAT) return turned;
      const picture = stageAt(pictureStops, scrollY);
      setReached((furthest) => Math.max(furthest, picture));
      return picture ? CLEAR_BEAT + picture : STORY_BEAT;
    };
    const updateStage = () => {
      pacer.update(beatAt(), scrollY);
      updateScore();
    };
    const onScroll = () => {
      // a scroll no slide turned (a section's tick, a link, a restored place) is already in the story
      if (scrollY > 1) turned = STORY_BEAT;
      updateStage();
      listenForTurns(atTop());
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        rail.current?.style.setProperty(
          '--p',
          String(maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0)
        );
        // where the cover heads the page (a narrow screen), the rail waits until it has scrolled mostly away
        if (root.current)
          root.current.dataset.read = String(
            !coverHeight || scrollY > coverHeight * 0.6
          );
      });
    };
    // where each section starts, as a share of the scroll, for the rail's ticks; the pictures hold their size, so these stay put
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      const marks = [
        ...document.querySelectorAll<HTMLElement>('.gtp-print-page h2'),
      ].map((h) => ({
        id: h.id,
        label: h.textContent ?? '',
        at:
          Math.round(Math.min(1, Math.max(0, (docTop(h) - 120) / max)) * 1000) /
          1000,
      }));
      setTicks((old) =>
        old.length === marks.length &&
        old.every((t, k) => t.at === marks[k]?.at)
          ? old
          : marks
      );
    };
    // the margin, set again whenever the page reflows: a font arriving, a picture loading, the window resizing
    const place = () => {
      if (page.current) placeMargin(page.current);
    };
    const reflow = () => {
      measure();
      place();
      measureStage();
      onScroll();
    };
    // fonts and pictures arrive in bursts, which one reflow in the next frame covers
    const settle = () => {
      cancelAnimationFrame(settling);
      settling = requestAnimationFrame(reflow);
    };
    // a note's number and the note light up together
    const lit = (on: boolean) => (e: MouseEvent) => {
      const hit =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('.gtp-fn, .gtp-print-note')
          : null;
      if (!hit) return;
      const n = hit.id.replace(/^fn(ref)?-/, '');
      for (const id of [`fn-${n}`, `fnref-${n}`])
        document.getElementById(id)?.classList.toggle('is-lit', on);
    };
    const over = lit(true);
    const out = lit(false);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    addEventListener('wheel', onWheel, { passive: true });
    const resize = new ResizeObserver(reflow);
    if (root.current) resize.observe(root.current);
    margin.addEventListener('change', reflow);
    addEventListener('resize', reflow);
    addEventListener('load', settle);
    void document.fonts?.ready.then(settle);
    reflow();
    // the elements as they are now: the cleanup runs after React has let go of the refs
    const rootEl = root.current;
    const pageEl = page.current;
    rootEl?.addEventListener('mouseover', over);
    rootEl?.addEventListener('mouseout', out);
    // a picture loading anywhere in the page moves what follows it (load does not bubble, so it is caught on the way down)
    pageEl?.addEventListener('load', settle, true);
    return () => {
      pageEl?.removeEventListener('load', settle, true);
      margin.removeEventListener('change', reflow);
      removeEventListener('resize', reflow);
      removeEventListener('load', settle);
      removeEventListener('scroll', onScroll);
      removeEventListener('keydown', onKey);
      listenForTurns(false);
      removeEventListener('wheel', onWheel);
      pacer.stop();
      clearTimeout(looking);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(settling);
      // a glide under way stops with the page, so it never scrolls the next one
      gliding?.();
      resize.disconnect();
      rootEl?.removeEventListener('mouseover', over);
      rootEl?.removeEventListener('mouseout', out);
    };
  });

  // the rail moves the reader: anywhere on the line to that share of the story (its top to the start), a tick to its section
  const seek = (e: ReactMouseEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const max = document.documentElement.scrollHeight - innerHeight;
    glide(Math.max(0, Math.min(1, (e.clientY - box.top) / box.height)) * max);
  };
  const toSection = (id: string) => {
    const heading = document.getElementById(id);
    if (heading) glide(docTop(heading) - 80);
  };

  // the notes a block's numbers call for, set after it
  const marginNotes = (nodes: InlineNode[]) =>
    notesIn(nodes).map((n) => {
      const note = notes.get(n);
      return note ? (
        <aside
          key={`fn-${n}`}
          id={`fn-${n}`}
          data-ref={`fnref-${n}`}
          className='gtp-print-m gtp-print-note'
        >
          <span className='gtp-print-n'>{n}.</span> <Inline nodes={note} />
        </aside>
      ) : null;
    });

  const hasScore = story.slug === 'the-nutcracker';
  const cover = (
    <div
      className='gtp-print-stage-item gtp-print-stage-cover'
      data-shown={stage === 0 && (!score || score === 'hidden')}
    >
      <ArticleImage story={story} />
    </div>
  );

  return (
    <div ref={root} className='gtp-print'>
      <nav ref={rail} className='gtp-print-rail' aria-label={t`Sections`}>
        <button
          type='button'
          className='gtp-print-track'
          tabIndex={-1}
          aria-hidden='true'
          onClick={seek}
        />
        {ticks.map((t) => (
          <button
            key={t.id}
            type='button'
            className='gtp-print-tick'
            data-testid={`atlas-tick-${t.id}`}
            style={{ '--at': t.at } as CSSProperties}
            data-label={t.label}
            aria-label={t.label}
            onClick={() => toSection(t.id)}
          />
        ))}
      </nav>

      <div className='gtp-print-body'>
        <div className='gtp-print-text'>
          {/* the opening as slides on a wide screen: the title page, then the epigraph where it stood, then the story (reader.css, the opening) */}
          <div
            ref={opening}
            className='gtp-print-opening'
            data-slide={slide}
            data-armed=''
          >
            <div className='gtp-print-opening-frame'>
              <Opener story={story} />
              {epigraph ? (
                <div className='gtp-print-opening-next'>
                  <Quote block={epigraph} />
                </div>
              ) : null}
            </div>
          </div>

          {hasScore ? (
            <div ref={scoreSlot} className='gtp-score-slot'>
              {cover}
              {score && scoreLook && (
                <Listen position={score} look={scoreLook} />
              )}
            </div>
          ) : null}

          <article ref={page} className='gtp-print-page'>
            {blocks.map((block, i) => {
              switch (block.kind) {
                case 'heading':
                  return block.id !== 'sources' ? (
                    <h2 key={i} id={block.id} className='gtm-h2'>
                      <Mark slug={story.slug} n={sections.get(i)} />
                      <span>{block.text}</span>
                    </h2>
                  ) : (
                    <h2 key={i} id={block.id}>
                      {block.text}
                    </h2>
                  );
                case 'para':
                  return (
                    <Fragment key={i}>
                      <p
                        className={i === lead ? 'gtm-lead' : undefined}
                        data-short={
                          i === lead && isShort(block) ? '' : undefined
                        }
                      >
                        <Inline nodes={block.inline} />
                      </p>
                      {marginNotes(block.inline)}
                    </Fragment>
                  );
                case 'list': {
                  const Tag = block.ordered ? 'ol' : 'ul';
                  return (
                    <Fragment key={i}>
                      <Tag>
                        {block.items.map((item, k) => (
                          <li key={k}>
                            <Inline nodes={item} />
                          </li>
                        ))}
                      </Tag>
                      {marginNotes(block.items.flat())}
                    </Fragment>
                  );
                }
                case 'rules':
                  return (
                    <ul key={i}>
                      {block.items.map((rule, k) => (
                        <li key={k}>
                          <Inline nodes={rule.inline} />
                        </li>
                      ))}
                    </ul>
                  );
                case 'note':
                  if (block.name === 'Sources')
                    return (
                      <div
                        key={i}
                        id='gtp-sources'
                        className='gtp-print-sources'
                      >
                        {block.paras.map((p, k) => (
                          <p key={k}>
                            <Inline nodes={p} />
                          </p>
                        ))}
                      </div>
                    );
                  return <Quote key={i} block={block} />;
                case 'figure': {
                  const figure = pictureOf[i];
                  if (!figure) return null;
                  // the mark holds the picture's place for the stage; the picture itself shows here only on a narrow screen
                  return (
                    <Fragment key={i}>
                      <span
                        className='gtp-print-at'
                        data-live={figure.live === 'stops' ? true : undefined}
                        aria-hidden='true'
                      />
                      <PrintFigure figure={figure} />
                    </Fragment>
                  );
                }
                case 'side': {
                  const figure = pictureOf[i];
                  if (!figure) return null;
                  return (
                    <Fragment key={i}>
                      <span className='gtp-print-at' aria-hidden='true' />
                      <PrintFigure figure={figure} />
                    </Fragment>
                  );
                }
                default:
                  return null;
              }
            })}
            <DesignCredit />
          </article>
        </div>

        {/* the stage across the right half on a wide screen: the cover, then each picture in turn; only the pictures beside the one shown are mounted, so the next is ready to fade in */}
        <aside className='gtp-print-stage' aria-label={t`Pictures`}>
          {!hasScore && cover}
          {pictures.map((figure, k) => (
            <div
              key={figure.id}
              className='gtp-print-stage-item'
              data-shown={stage === k + 1}
              aria-hidden={stage !== k + 1}
              inert={stage !== k + 1}
            >
              {k + 1 <= reached + 2 ? (
                <PrintFigure figure={figure} tallest={STAGE_TALLEST} />
              ) : null}
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}

/** Each possessive held to the word after it, so a title never breaks between "Euclid’s" and "Elements". */
function holdPossessives(nodes: InlineNode[]): InlineNode[] {
  return nodes.map((node, i) => {
    if (node.t !== 'text') return node;
    const v = node.v.replace(/(['’]s) (?=\S)/g, '$1\u00a0');
    return {
      ...node,
      v: nodes[i + 1] && /['’]s $/.test(v) ? v.replace(/ $/, '\u00a0') : v,
    };
  });
}

/* The story's opening, as an open book: the title page, with the title, a
   short rule, the author and the date at its foot, on the left half, and
   the cover edge to edge across the right half at the screen's full height
   (on a wide screen the cover is the stage's first picture instead). */
const Opener = memo(function Opener({ story }: { story: Story }) {
  const locale = useLocale();
  return (
    <header className='gtp-print-opener gtp-head-spread'>
      <div className='gtp-head-leaf gtp-head-pic'>
        <ArticleImage story={story} />
      </div>
      <div className='gtp-head-leaf gtp-head-title'>
        <h1>
          <Inline nodes={holdPossessives(story.titleInline)} />
        </h1>
        <span className='gtp-head-mark' aria-hidden='true' />
        <p className='gtp-head-by'>
          <T>
            By{' '}
            <Var>
              <AuthorNames names={story.authors} />
            </Var>
          </T>
        </p>
        <p className='gtp-head-date'>{bylineDate(story.date, locale)}</p>
      </div>
    </header>
  );
});

/** The stage is the right 38% of a wide window, the column's width on a narrow one. */
const PRINT_SIZES =
  '(min-width: 900px) 40vw, (min-width: 720px) 680px, calc(100vw - 40px)';

/* A scan from the image optimizer at the width it is shown, holding its
   place from its known size and showing once decoded, so it never paints
   in halves or pushes the text. */
function PrintPicture({ frame, tallest }: { frame: Frame; tallest: string }) {
  const { img, loaded, onLoad, onError } = useImageLoaded();
  const known =
    frame.width && frame.height
      ? { width: frame.width, height: frame.height }
      : { fill: true as const };
  const { props } = getImageProps({
    src: frame.src,
    alt: frame.alt,
    sizes: PRINT_SIZES,
    // the scans are photographs, which hold up at 85; the plates' dithered captures keep 95 (FrameView)
    quality: 85,
    ...known,
  });
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the optimizer's sources on a plain img, sized by the column
    <img
      ref={img}
      className='gtp-print-media'
      src={props.src}
      srcSet={props.srcSet}
      sizes={props.sizes}
      alt={frame.alt}
      width={frame.width}
      height={frame.height}
      style={sized(frame, tallest)}
      loading='lazy'
      fetchPriority='low'
      decoding='async'
      data-loaded={loaded}
      onLoad={onLoad}
      onError={onError}
    />
  );
}

/** One figure in the flow of the text, its caption under it; a carousel shows the frame chosen above a row of all of them. */
const PrintFigure = memo(function PrintFigure({
  figure,
  tallest = '78vh',
}: {
  figure: PlateFigure;
  tallest?: string;
}) {
  const t = useGT();
  const [shown, setShown] = useState(0);
  const frames = figure.frames;
  const frame = frames[shown];
  const many = frames.length > 1;
  const said = Boolean(figure.caption?.length || figure.credit?.length);
  // a live figure without a caption of its own shows none
  const plain =
    figure.live && !frame ? LIVE_CAPTION[figure.live] : (frame?.alt ?? '');
  return (
    <figure
      className='gtp-print-fig'
      data-live={figure.live ? true : undefined}
    >
      {figure.live === 'stops' ? <VersionsDemo /> : null}
      {frame ? (
        <PrintPicture key={frame.src} frame={frame} tallest={tallest} />
      ) : null}
      {many ? (
        <ol
          className='gtp-print-multiples'
          aria-label={t`Every view of this figure`}
        >
          {frames.map((f, k) => (
            <li key={f.src}>
              <button
                type='button'
                aria-pressed={k === shown}
                aria-label={f.alt}
                onClick={() => setShown(k)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the story's own scans, as small multiples */}
                <img src={f.src} alt='' loading='lazy' decoding='async' />
              </button>
            </li>
          ))}
        </ol>
      ) : null}
      {said || plain || many ? (
        <figcaption className='gtp-print-caption'>
          {/* one span, so the caption's italics stay in its line rather than becoming rows of the caption's grid */}
          <span>
            {said ? (
              <Captioned caption={figure.caption} credit={figure.credit} />
            ) : (
              plain
            )}
          </span>
          {many ? (
            <span className='gtp-print-count'>
              {t`${{ shown: shown + 1 }} of ${{ count: frames.length }}`}
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
});
