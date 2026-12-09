'use client';

import React, { useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import { STRIKE } from '@/components/blog/cuelume/data';
import {
  CUELUME_PALETTE,
  CuelumeSource,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { RECIPES, playLayers } from '@/components/blog/cuelume/sound';

const PEAK = Math.max(...STRIKE.tones.map(Math.abs));
const trace = (values: readonly number[]) =>
  `M${values
    .map(
      (v, i) =>
        `${((i / (values.length - 1)) * 100).toFixed(2)},${(1 - v / PEAK).toFixed(3)}`
    )
    .join('L')}`;
const TICKS = [0, 3, 6, 9, 12];

type Part = 'noise' | 'tone';

/** The first 12 ms of success on one scale; each lane plays its part of the cue alone. */
export default function CuelumeStrike() {
  const gt = useGT();
  const locale = useLocale();
  const [lit, setLit] = useState<Part>('noise');
  const [scrub, setScrub] = useState<number | null>(null);
  const ms = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const start = (part: Part) => {
    const { layers, masterGain } = RECIPES.success;
    playLayers(
      layers.filter((layer) => layer.kind === part),
      masterGain
    );
    setLit(part);
  };

  const lane = (part: Part, name: string, values: readonly number[]) => (
    <button
      type='button'
      aria-label={gt('Play the {part} alone', { part: name })}
      {...hoverPlay(() => start(part))}
      className='grid h-28 w-full cursor-pointer grid-cols-[6.5rem_1fr] items-center gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:h-36 sm:grid-cols-[8rem_1fr]'
      data-testid={`cuelume-strike-${part}`}
    >
      <span
        className={`text-right text-[16px] font-medium transition-colors motion-reduce:transition-none sm:text-[18px] ${lit === part ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
      >
        {name}
      </span>
      <span className='relative size-full'>
        <span
          aria-hidden='true'
          className='absolute inset-x-0 top-1/2 border-t border-(--fig-hair)'
        />
        <svg
          aria-hidden='true'
          viewBox='0 0 100 2'
          preserveAspectRatio='none'
          className='absolute inset-0 size-full overflow-visible'
        >
          <path
            d={trace(values)}
            fill='none'
            strokeWidth='2'
            strokeLinejoin='round'
            vectorEffect='non-scaling-stroke'
            className={`transition-colors motion-reduce:transition-none ${lit === part ? 'stroke-(--fig-accent)' : 'stroke-(--fig-ink)'}`}
          />
        </svg>
      </span>
    </button>
  );

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/strike.webp'
      label={gt(
        'The first 12 ms of the success cue: the noise burst and the pitch'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-strike'
      source={
        <CuelumeSource
          files={[
            { path: 'sounds/layers.ts', text: 'cuelume/src/sounds/layers.ts' },
            {
              path: 'sounds/recipes.ts',
              text: 'cuelume/src/sounds/recipes.ts',
            },
          ]}
        />
      }
    >
      <div
        className='relative pr-6 sm:pr-0'
        onPointerMove={(event) => {
          const plot = event.currentTarget.querySelector('[data-plot]');
          const box = plot?.getBoundingClientRect();
          if (!box) return;
          const at = (event.clientX - box.left) / box.width;
          setScrub(at >= 0 && at <= 1 ? at : null);
        }}
        onPointerLeave={() => setScrub(null)}
      >
        {lane('noise', gt('Noise burst'), STRIKE.noise)}
        {lane('tone', gt('Pitch'), STRIKE.tones)}

        <div className='grid grid-cols-[6.5rem_1fr] gap-5 sm:grid-cols-[8rem_1fr]'>
          <div
            data-plot
            className='relative col-start-2 mt-3 h-8 border-t-2 border-(--fig-gutter)'
          >
            {TICKS.map((t) => (
              <span
                key={t}
                aria-hidden='true'
                className='absolute top-0 h-3 w-0.5 -translate-x-1/2 bg-(--fig-gutter)'
                style={{ left: `${(t / STRIKE.ms) * 100}%` }}
              />
            ))}
            <span className='absolute top-4 left-0 -translate-x-1/2 text-[14px] text-(--fig-muted) tabular-nums sm:text-[15px]'>
              0
            </span>
            <span className='absolute top-4 left-full -translate-x-1/2 text-[14px] whitespace-nowrap text-(--fig-muted) tabular-nums sm:text-[15px]'>
              {gt('{n} ms', { n: STRIKE.ms })}
            </span>
          </div>
        </div>

        {scrub === null ? null : (
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-y-0 right-6 left-[calc(6.5rem+1.25rem)] sm:right-0 sm:left-[calc(8rem+1.25rem)]'
          >
            <span
              className='absolute top-0 bottom-11 w-px bg-(--fig-ink)/60'
              style={{ left: `${scrub * 100}%` }}
            />
            <span
              className='absolute -top-6 font-mono text-[13px] whitespace-nowrap text-(--fig-ink) tabular-nums'
              style={{
                left: `${scrub * 100}%`,
                translate: scrub > 0.7 ? 'calc(-100% - 8px) 0' : '8px 0',
              }}
            >
              {gt('{n} ms', { n: ms.format(scrub * STRIKE.ms) })}
            </span>
          </div>
        )}
      </div>
    </Ground>
  );
}
