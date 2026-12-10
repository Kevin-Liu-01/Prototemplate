'use client';

/**
 * PRODUCTION · the code deck's client half, ported from
 * apps/landing/src/components/blog/CodeDeckMorph.tsx (gt-cloud origin/main
 * 27e2f03e16, 2026-12-09; added for the Paraglide JS context post in #6174).
 * One code fence shows at a time, and stepping to the next morphs the glyphs
 * the two share into place. The port transform: gt-next is stripped and its
 * strings are plain English, useMountEffect is the hub's, the code reads the
 * hub's --pt-mono in place of Katagami Mono (as src/components/blog/figure
 * does), and commonPairs and CodeToken come from that figure module, which
 * already carries them.
 */

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { commonPairs, type CodeToken } from '@/components/blog/figure/figure';
import { useMountEffect } from '@/lib/use-mount-effect';

export type MorphCard = {
  lines: CodeToken[][];
  body: React.ReactNode;
};

type CodeDeckMorphProps = {
  cards: MorphCard[];
  label?: string;
  background?: string;
};

type Glyph = { ch: string; color?: string; line: number; col: number };
type Live = Glyph & { key: number };
type Gone = { key: number; ch: string; color?: string; x: number; y: number };
type View = { index: number; live: Live[] };

const LINE_PX = 22;
const PAD_X = 16;
const PAD_Y = 14;
const INTERVAL_MS = 3200;
const LEAVE_MS = 450;
const PROBE = 'xxxxxxxxxxxxxxxxxxxx';

const pad = (n: number) => String(n).padStart(2, '0');

const lineText = (line: CodeToken[]) => line.map((t) => t.text).join('');

// Spaces are left out: only visible characters move, so the morph never animates air.
function glyphs(lines: CodeToken[][]): Glyph[] {
  const out: Glyph[] = [];
  lines.forEach((line, l) => {
    let col = 0;
    for (const token of line) {
      for (const ch of token.text) {
        if (ch.trim()) out.push({ ch, color: token.color, line: l, col });
        col++;
      }
    }
  });
  return out;
}

// Each source line breaks at its last space before the column limit, as an editor's soft wrap does.
function rowStarts(text: string, cols: number): number[] {
  const starts = [0];
  let start = 0;
  while (text.length - start > cols) {
    const space = text.lastIndexOf(' ', start + cols);
    start = space > start ? space + 1 : start + cols;
    starts.push(start);
  }
  return starts;
}

function layout(lines: CodeToken[][], cols: number) {
  let row = 0;
  const wraps = lines.map((line) => {
    const starts = rowStarts(lineText(line), cols);
    const first = row;
    row += starts.length;
    return { first, starts };
  });
  const place = (line: number, col: number) => {
    const { first, starts } = wraps[line] ?? { first: 0, starts: [0] };
    let r = 0;
    while (r + 1 < starts.length && starts[r + 1]! <= col) r++;
    return { x: col - starts[r]!, y: first + r };
  };
  return { rows: row, place };
}

// The comment line only trades glyphs with the comment line, and code with code, so no letter crosses between them.
function pairByLine(from: Glyph[], to: Glyph[]): Map<number, number> {
  const pairs = new Map<number, number>();
  for (const isComment of [true, false]) {
    const a = from.flatMap((g, i) => ((g.line === 0) === isComment ? [i] : []));
    const b = to.flatMap((g, i) => ((g.line === 0) === isComment ? [i] : []));
    const sub = commonPairs(
      a.map((i) => from[i]!.ch),
      b.map((i) => to[i]!.ch)
    );
    for (const [j, i] of sub) pairs.set(b[j]!, a[i]!);
  }
  return pairs;
}

const CONTROL =
  'grid size-8 place-items-center rounded-md text-(--tc-ink-2) transition-colors hover:bg-(--tc-ink)/6 hover:text-(--tc-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tc-ink) motion-reduce:transition-none';

const BODY =
  '[&_pre]:w-full [&_code]:break-words [&_code]:whitespace-pre-wrap [&_figure]:my-0 [&_figure]:w-full [&_figure]:rounded-md';

export default function CodeDeckMorph({
  cards,
  label,
  background,
}: CodeDeckMorphProps) {
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const keyRef = useRef(0);
  const viewRef = useRef<View>({
    index: 0,
    live: glyphs(cards[0]?.lines ?? []).map((g) => ({
      ...g,
      key: keyRef.current++,
    })),
  });
  const holdRef = useRef({
    hover: false,
    focus: false,
    visible: false,
    all: false,
    last: 0,
  });
  const [view, setView] = useState<View>(viewRef.current);
  const [gone, setGone] = useState<Gone[]>([]);
  const [fresh, setFresh] = useState<ReadonlySet<number>>(new Set());
  const [cols, setCols] = useState(200);
  const [charPx, setCharPx] = useState(7.8);
  const [all, setAll] = useState(false);
  const count = cards.length;

  const morph = (next: number, byUser: boolean) => {
    if (byUser) holdRef.current.last = Date.now();
    const from = viewRef.current;
    const index = (next + count) % count;
    if (index === from.index) return;
    const fromCard = cards[from.index];
    const toCard = cards[index];
    if (!fromCard || !toCard) return;
    const target = glyphs(toCard.lines);
    const pairs = pairByLine(from.live, target);
    const kept = new Set(pairs.values());
    const entering = new Set<number>();
    const live = target.map((g, t) => {
      const was = pairs.get(t);
      if (was !== undefined) return { ...g, key: from.live[was]!.key };
      const key = keyRef.current++;
      entering.add(key);
      return { ...g, key };
    });
    const { place } = layout(fromCard.lines, cols);
    const leaving = from.live
      .filter((_, i) => !kept.has(i))
      .map((g) => ({
        key: g.key,
        ch: g.ch,
        color: g.color,
        ...place(g.line, g.col),
      }));

    viewRef.current = { index, live };
    setView(viewRef.current);
    setFresh(entering);
    setGone((current) => [...current, ...leaving]);
    // Two frames let the entering glyphs paint hidden before they transition in.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setFresh(new Set()))
    );
    const done = new Set(leaving.map((g) => g.key));
    window.setTimeout(
      () => setGone((current) => current.filter((g) => !done.has(g.key))),
      LEAVE_MS
    );
  };

  const morphRef = useRef(morph);
  morphRef.current = morph;

  useMountEffect(() => {
    const frame = frameRef.current;
    const probe = probeRef.current;
    if (!frame || !probe) return;
    const measure = () => {
      // "Show all" hides the frame; a zero width would wrap every line at the minimum.
      if (frame.clientWidth === 0) return;
      const px = probe.getBoundingClientRect().width / PROBE.length || 7.8;
      setCharPx(px);
      setCols(Math.max(16, Math.floor((frame.clientWidth - PAD_X * 2) / px)));
    };
    measure();
    void document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  });

  useMountEffect(() => {
    if (count < 2) return;
    const hold = holdRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        hold.visible = !!entry?.isIntersecting;
      },
      { threshold: 0.6 }
    );
    if (rootRef.current) observer.observe(rootRef.current);
    const timer = window.setInterval(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.hidden || !hold.visible || hold.hover || hold.focus) return;
      if (hold.all) return;
      if (Date.now() - hold.last < INTERVAL_MS * 2) return;
      morphRef.current(viewRef.current.index + 1, false);
    }, INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  });

  if (count === 0) return null;

  const card = cards[view.index]!;
  const { place } = layout(card.lines, cols);
  const rows = Math.max(...cards.map((c) => layout(c.lines, cols).rows));

  return (
    <figure
      ref={rootRef}
      className='not-prose my-8'
      style={
        {
          '--font-mono': 'var(--pt-mono)',
        } as React.CSSProperties
      }
      aria-label={label}
      aria-roledescription={all ? undefined : 'carousel'}
      data-testid='code-deck'
      data-mode={all ? 'all' : 'one'}
      onPointerEnter={() => {
        holdRef.current.hover = true;
      }}
      onPointerLeave={() => {
        holdRef.current.hover = false;
      }}
      onFocus={() => {
        holdRef.current.focus = true;
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        holdRef.current.focus = false;
      }}
    >
      <div className='mb-3 flex min-h-8 items-center gap-3'>
        {all ? null : (
          <span
            className='font-mono text-[13px] text-(--tc-ink-3) tabular-nums'
            aria-live='polite'
          >
            {pad(view.index + 1)}/{pad(count)}
          </span>
        )}
        <div className='ml-auto flex items-center gap-1'>
          {all ? null : (
            <>
              <button
                type='button'
                className={CONTROL}
                onClick={() => morph(view.index - 1, true)}
                aria-label='Previous example'
                data-testid='code-deck-prev'
              >
                <ChevronLeft aria-hidden='true' className='size-4' />
              </button>
              <button
                type='button'
                className={CONTROL}
                onClick={() => morph(view.index + 1, true)}
                aria-label='Next example'
                data-testid='code-deck-next'
              >
                <ChevronRight aria-hidden='true' className='size-4' />
              </button>
            </>
          )}
          <button
            type='button'
            className='ml-1 h-8 rounded-md border border-(--tc-hair) px-3 text-[13px] font-medium text-(--tc-ink) transition-colors hover:bg-(--tc-ink)/6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tc-ink) motion-reduce:transition-none'
            onClick={() => {
              holdRef.current.all = !all;
              setAll(!all);
            }}
            aria-pressed={all}
            data-testid='code-deck-toggle'
          >
            {all ? 'Show one' : 'Show all'}
          </button>
        </div>
      </div>

      {all ? (
        <ol className='grid gap-4'>
          {cards.map((c, i) => (
            <li key={i} className={`flex min-w-0 ${BODY}`}>
              {c.body}
            </li>
          ))}
        </ol>
      ) : null}

      <div
        ref={frameRef}
        className={`relative overflow-hidden rounded-md border border-(--tc-hair) font-mono text-[13px] ${all ? 'hidden' : ''}`}
        style={{
          backgroundColor: background,
          height: rows * LINE_PX + PAD_Y * 2,
        }}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            morph(view.index + 1, true);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            morph(view.index - 1, true);
          }
        }}
        data-testid='code-deck-frame'
      >
        <span ref={probeRef} aria-hidden='true' className='invisible absolute'>
          {PROBE}
        </span>
        {/* One list in key order: nodes never move, so a glyph that leaves fades where it stood. */}
        <div aria-hidden='true'>
          {[
            ...view.live.map((g) => {
              const { x, y } = place(g.line, g.col);
              const entering = fresh.has(g.key);
              return (
                <span
                  key={g.key}
                  className='absolute transition-[left,top,color,opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
                  style={{
                    left: PAD_X + x * charPx,
                    top: PAD_Y + y * LINE_PX,
                    lineHeight: `${LINE_PX}px`,
                    color: g.color,
                    opacity: entering ? 0 : 1,
                    translate: entering ? '0 6px' : '0 0',
                    transitionDelay: entering
                      ? '0ms'
                      : `${Math.min(x * 6, 180)}ms`,
                  }}
                >
                  {g.ch}
                </span>
              );
            }),
            ...gone.map((g) => (
              <span
                key={g.key}
                className='absolute opacity-0 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none'
                style={{
                  left: PAD_X + g.x * charPx,
                  top: PAD_Y + g.y * LINE_PX,
                  lineHeight: `${LINE_PX}px`,
                  color: g.color,
                  translate: '0 -6px',
                }}
              >
                {g.ch}
              </span>
            )),
          ].sort((p, q) => Number(p.key) - Number(q.key))}
        </div>
        <pre className='sr-only'>{card.lines.map(lineText).join('\n')}</pre>
      </div>

      {all ? null : (
        <div className='mt-2 flex gap-1'>
          {cards.map((_, i) => (
            <button
              key={i}
              type='button'
              className='group flex h-5 flex-1 items-center'
              onClick={() => morph(i, true)}
              aria-label={`Show example ${i + 1}`}
              aria-current={i === view.index ? 'true' : undefined}
            >
              <span
                className={`h-0.5 w-full transition-colors motion-reduce:transition-none ${
                  i === view.index
                    ? 'bg-(--tc-ink)'
                    : 'bg-(--tc-hair) group-hover:bg-(--tc-ink-3)'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
