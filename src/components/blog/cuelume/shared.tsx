'use client';

import React, { useCallback } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Source } from '@/components/blog/figure/figure';
import { audioRunning } from '@/components/blog/cuelume/sound';

/** Cuelume green, cuelume.dev's --grass token. */
export const ACCENT = '#00c978';
/** The figures' grey for marks that are not the accent, as data URIs cannot read a CSS variable. */
export const MUTED = '#a1a1aa';

/** Cuelume green on the published figures' ground. */
export const CUELUME_PALETTE = {
  '--fig-ground': '#0b0d0c',
  '--fig-ink': '#fafafa',
  '--fig-muted': MUTED,
  '--fig-accent': ACCENT,
  '--fig-accent-line': ACCENT,
} as React.CSSProperties;

export const CUELUME_REPO = 'https://github.com/danielwh2/cuelume';
export const CUELUME_SRC = `${CUELUME_REPO}/blob/v0.2.8/src`;

/** The element a mouse is over whose cue already sounded on entering, so a click there does not play it twice. */
let sounded: EventTarget | null = null;

/** Plays on a mouse entering and on a click, tap or key press that the entering did not already sound. */
export function hoverPlay(onPlay: () => void) {
  return {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      onPlay();
      sounded = audioRunning() ? event.currentTarget : null;
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (sounded === event.currentTarget) sounded = null;
    },
    onClick: (event: React.MouseEvent) => {
      if (event.detail !== 0 && sounded === event.currentTarget) return;
      onPlay();
    },
  };
}

/** A line that crosses its row once over `ms`, the cue's real length, then fades; remount it to run again. */
export function Playhead({ ms }: { ms: number }) {
  const run = useCallback(
    (el: HTMLSpanElement | null) => {
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        return;
      const animation = el.animate(
        [
          { left: '0%', opacity: 1 },
          { left: '100%', opacity: 1, offset: 0.9 },
          { left: '100%', opacity: 0 },
        ],
        { duration: ms / 0.9, easing: 'linear', fill: 'forwards' }
      );
      return () => animation.cancel();
    },
    [ms]
  );
  return (
    <span
      ref={run}
      aria-hidden='true'
      className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-(--fig-ink) opacity-0'
    />
  );
}

/** A 4x4 Bayer screen tile with `level` of its 16 cells lit, drawn at 2 px a cell. */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function ditherTile(color: string, level: number) {
  const cells = BAYER4.map((rank, i) =>
    rank < level
      ? `<rect x='${i % 4}' y='${Math.floor(i / 4)}' width='1' height='1' fill='${color}'/>`
      : ''
  ).join('');
  return {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' shape-rendering='crispEdges'>${cells}</svg>`
    )}")`,
    backgroundSize: '8px 8px',
    imageRendering: 'pixelated',
  } satisfies React.CSSProperties;
}

/** The figure's source strip, linking Cuelume's source files. */
export function CuelumeSource({
  files,
  extra = [],
}: {
  files: { path: string; text: string }[];
  extra?: { href: string; text: string }[];
}) {
  const gt = useGT();
  return (
    <Source
      label={gt('Source')}
      links={[
        ...files.map(({ path, text }) => ({
          href: `${CUELUME_SRC}/${path}`,
          text,
        })),
        ...extra,
      ]}
    />
  );
}

/** An outline filled between `top` above a centre line and `bottom` below it, each 0 to 1, in a 100 x 2 box. */
export function bandPath(top: readonly number[], bottom: readonly number[]) {
  const n = top.length;
  const x = (i: number) => ((i / (n - 1)) * 100).toFixed(2);
  const up = top.map(
    (v, i) => `${x(i)},${(1 - Math.max(v, 0.008)).toFixed(3)}`
  );
  const down = bottom
    .map((v, i) => `${x(i)},${(1 + Math.max(v, 0.008)).toFixed(3)}`)
    .reverse();
  return `M${up.join('L')}L${down.join('L')}Z`;
}
