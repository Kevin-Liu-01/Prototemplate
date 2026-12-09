'use client';

import { useRef } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

import { GIMBAL_ASCII as A } from './GimbalAscii.frames';
import { subscribeLogoClock, whileVisible } from './logo-clock';

import './GimbalAscii.css';

/**
 * The gimbal in 20 lines of text: the live mark's rings parted, lit from the upper left and set in a monospace grid of 44 characters by
 * 20 lines, from - to @ by how much of each cell the rings cover and how much light reaches them. The frames are written ahead of time by
 * pnpm build:gimbal-ascii (GimbalAscii.frames.ts), the same rows the terminal prints from public/ascii/gimbal.mjs.
 *
 * The grid is one text node in a `pre`, its letters spaced to one cell of the grid, so any monospace face keeps it, and a reader can select
 * and copy it. The still is what a server render, a page without script and reduced motion show. While `turning`, the G and the meridian
 * each turn once in a six-second lap at 12 frames a second on the shared clock (logo-clock.ts), and it stops out of view.
 */
export type GimbalAsciiProps = {
  /** the grid's width in CSS pixels; the height is 40 / 44 of it */
  width?: number;
  /** false holds the still */
  turning?: boolean;
  /** draws this frame of the lap and does not animate; 0 is the still */
  at?: number;
  /** the text for assistive technology */
  label?: string;
  className?: string;
};

const N = A.frames.length;

/** Frame i's text, its rows joined by newlines. */
export function gimbalAsciiText(i = 0): string {
  return A.frames[((i % N) + N) % N].map((id) => A.table[id]).join('\n');
}

export default function GimbalAscii({ width = 440, turning = true, at, label = 'The General Translation gimbal in text', className }: GimbalAsciiProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  useMountEffect(() => {
    const root = rootRef.current;
    if (at !== undefined || !turning || !root) return;
    let start = -1;
    let shown = 0;
    return whileVisible(root, () => {
      start = -1;
      const stop = subscribeLogoClock((now) => {
        if (start < 0) start = now - shown / A.fps;
        const i = Math.floor((now - start) * A.fps) % N;
        if (i === shown || !preRef.current) return;
        shown = i;
        preRef.current.textContent = gimbalAsciiText(i);
      });
      return () => {
        stop();
        shown = 0;
        if (preRef.current) preRef.current.textContent = gimbalAsciiText(0);
      };
    });
  });

  return (
    <span ref={rootRef} className={className ? `gimbal-ascii ${className}` : 'gimbal-ascii'} role='img' aria-label={label} style={{ width }}>
      <pre ref={preRef} className='gimbal-ascii-grid' aria-hidden='true'>
        {gimbalAsciiText(at ?? 0)}
      </pre>
    </span>
  );
}
