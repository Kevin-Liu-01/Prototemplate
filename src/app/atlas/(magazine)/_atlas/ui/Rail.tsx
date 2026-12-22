'use client';

import Link from 'gt-next/link';
import { useGT } from 'gt-next';
import { useRef, type CSSProperties, type Ref } from 'react';

import { ATLAS } from '../links';
import { pad } from '../riffle/print';
import PressMark from './PressMark';

export type RailMark = { key: string; label: string; at: number };

type Props = {
  marks: readonly RailMark[];
  current: number;
  /** Moves the reader to a fraction of the whole, 0 to 1. */
  onSeek: (fraction: number) => void;
  onJump: (index: number) => void;
  /** Receives the rail, whose --p (0 to 1) the owner sets as the reader moves. */
  railRef?: Ref<HTMLElement>;
  label: string;
};

/* The press's one navigation surface, down the left edge: the logo
   home at the top, then a column of short progress lines, lit above the
   reader's place and faint below it, with a longer numbered line at each
   section, numbered from the opening's 00, and a line in the signal ink at
   the place itself. Press anywhere on the lines and drag to scrub; the
   numbered lines are buttons. */
export default function Rail({
  marks,
  current,
  onSeek,
  onJump,
  railRef,
  label,
}: Props) {
  const t = useGT();
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const seek = (clientY: number) => {
    const el = track.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    onSeek(Math.max(0, Math.min(1, (clientY - box.top) / box.height)));
  };

  return (
    <nav ref={railRef} className='gtp-rail' aria-label={label}>
      <Link
        href={ATLAS}
        data-home
        className='gtp-rail-home'
        aria-label={t`Atlas, all stories`}
      >
        <PressMark size={30} />
      </Link>
      <div
        ref={track}
        className='gtp-rail-track'
        onPointerDown={(e) => {
          if (e.target instanceof Element && e.target.closest('button')) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientY);
        }}
        onPointerMove={(e) => dragging.current && seek(e.clientY)}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        <span className='gtp-rail-lines' aria-hidden='true' />
        <span className='gtp-rail-lines gtp-rail-lit' aria-hidden='true' />
        {marks.map((mark, i) => (
          <span
            key={mark.key}
            className='gtp-rail-major'
            data-on={i === current}
            data-past={i < current}
            style={{ top: `${mark.at * 100}%` } as CSSProperties}
          >
            <button
              type='button'
              onClick={() => onJump(i)}
              data-testid={`atlas-rail-${mark.key}`}
              aria-current={i === current ? 'true' : undefined}
              aria-label={mark.label}
            >
              {pad(i)}
              <span className='gtp-rail-tip'>{mark.label}</span>
            </button>
          </span>
        ))}
        <span className='gtp-rail-now' aria-hidden='true' />
      </div>
    </nav>
  );
}
