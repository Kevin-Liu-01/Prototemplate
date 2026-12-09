'use client';

import React, { useCallback, useState } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import {
  ACCENT,
  CUELUME_PALETTE,
  ditherTile,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { playCue } from '@/components/blog/cuelume/sound';

/** Seth Horowitz to NPR, 2015: "You hear anywhere from 20 to 100 times faster than you see." */
const SIGHT = 1;
const HEARING = [20, 100] as const;

const GROW_MS = 700;

/** Grows its bars from nothing over the same time, so the faster sense runs ahead. */
function Bars({
  grow,
  children,
}: {
  grow: boolean;
  children: React.ReactNode;
}) {
  const run = useCallback(
    (el: HTMLDivElement | null) => {
      if (
        !el ||
        !grow ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      const animation = el.animate([{ scale: '0 1' }, { scale: '1 1' }], {
        duration: GROW_MS,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
      });
      return () => animation.cancel();
    },
    [grow]
  );
  return (
    <div ref={run} className='relative h-full origin-left'>
      {children}
    </div>
  );
}

/** Sight at 1x against hearing at 20x to 100x; pointing at a sense runs both again with a tap. */
export default function CuelumeHearing() {
  const gt = useGT();
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState<'sight' | 'hearing'>('hearing');
  const at = (v: number) => `${v}%`;

  const start = (sense: 'sight' | 'hearing') => {
    playCue('tap');
    setLit(sense);
    setRun((n) => n + 1);
  };

  const row = (
    sense: 'sight' | 'hearing',
    name: string,
    bar: React.ReactNode,
    labels: React.ReactNode
  ) => (
    <button
      type='button'
      aria-label={name}
      {...hoverPlay(() => start(sense))}
      className='grid w-full cursor-pointer grid-cols-[5.5rem_1fr] items-center gap-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:grid-cols-[6.5rem_1fr]'
      data-testid={`cuelume-hearing-${sense}`}
    >
      <span
        className={`text-right text-[17px] transition-colors motion-reduce:transition-none sm:text-[19px] ${lit === sense ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
      >
        {name}
      </span>
      <span className='relative mr-14 block h-9 sm:mr-16'>
        <Bars key={run} grow={run > 0}>
          {bar}
        </Bars>
        {labels}
      </span>
    </button>
  );

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/hearing.webp'
      label={gt('Hearing is 20 to 100 times faster than sight')}
      palette={CUELUME_PALETTE}
      testId='cuelume-hearing'
      source={
        <Source
          label={gt('Source')}
          links={[
            {
              href: 'https://www.npr.org/sections/health-shots/2015/09/10/436342537/how-sound-shaped-the-evolution-of-your-brain',
              text: gt('Seth Horowitz, NPR, 2015'),
            },
          ]}
        />
      }
    >
      <div className='py-4 font-medium sm:py-8'>
        {row(
          'sight',
          gt('Sight'),
          <>
            <span
              className='absolute inset-y-0 left-0 min-w-1 bg-(--fig-ink)'
              style={{ width: at(SIGHT) }}
            />
          </>,
          <>
            <span
              className='absolute top-1/2 ml-3 -translate-y-1/2 text-[15px] text-(--fig-muted) tabular-nums sm:text-[17px]'
              style={{ left: at(SIGHT) }}
            >
              1×
            </span>
          </>
        )}
        {row(
          'hearing',
          gt('Hearing'),
          <>
            <span
              className='absolute inset-y-0 left-0 bg-(--fig-accent)'
              style={{ width: at(HEARING[0]) }}
            />
            <span
              className='absolute inset-y-0 border-r-2 border-(--fig-accent)'
              style={{
                left: at(HEARING[0]),
                width: at(HEARING[1] - HEARING[0]),
                ...ditherTile(ACCENT, 8),
              }}
            />
          </>,
          <>
            <span
              className='absolute top-1/2 -translate-x-full -translate-y-1/2 pr-2 text-[15px] text-(--fig-ground) tabular-nums sm:text-[17px]'
              style={{ left: at(HEARING[0]) }}
            >
              20×
            </span>
            <span className='absolute top-1/2 left-full ml-3 -translate-y-1/2 text-[15px] text-(--fig-muted) tabular-nums sm:text-[17px]'>
              100×
            </span>
          </>
        )}
      </div>
    </Ground>
  );
}
