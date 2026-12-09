'use client';

import React, { useState } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import {
  CUELUME_PALETTE,
  CuelumeSource,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { RECIPES, playLayers } from '@/components/blog/cuelume/sound';

/** Tap's ringing tone, the first tone layer of its recipe (1,174.66 Hz). */
const TONE = RECIPES.tap.layers.find((layer) => layer.kind === 'tone')!;
const HZ = TONE.kind === 'tone' ? TONE.frequency : 0;
/** Cuelume's register ceiling: no mode is struck above it (MODE_CEILING in sounds/layers.ts). */
const CEILING = 5000;
const SPAN = 10000;

type Shape = 'sine' | 'square' | 'sawtooth';

const TAU = 2 * Math.PI;
const SHAPES: {
  shape: Shape;
  wave: (phase: number) => number;
  harmonic: (n: number) => number;
}[] = [
  { shape: 'sine', wave: Math.sin, harmonic: (n) => (n === 1 ? 1 : 0) },
  {
    shape: 'square',
    wave: (p) => (Math.sin(p) >= 0 ? 0.82 : -0.82),
    harmonic: (n) => (n % 2 ? 1 / n : 0),
  },
  {
    shape: 'sawtooth',
    wave: (p) => (((p / TAU) % 1) * 2 - 1) * 0.86,
    harmonic: (n) => 1 / n,
  },
];

const wavePath = (wave: (phase: number) => number) => {
  const points = Array.from({ length: 801 }, (_, k) => {
    const phase = (k / 800) * 2 * TAU - 1e-9;
    return `${(k / 8).toFixed(3)},${(1 - wave(Math.max(phase, 0))).toFixed(3)}`;
  });
  return `M${points.join('L')}`;
};
const PATHS = SHAPES.map(({ wave }) => wavePath(wave));
const HARMONICS = Array.from(
  { length: Math.floor(SPAN / HZ) },
  (_, i) => i + 1
);

/** A sine, a square and a sawtooth at tap's pitch beside their frequencies to 10 kHz; a row plays its wave with tap's envelope. */
export default function CuelumeSine() {
  const gt = useGT();
  const [lit, setLit] = useState<Shape>('sine');
  const names: Record<Shape, string> = {
    sine: gt('Sine'),
    square: gt('Square'),
    sawtooth: gt('Sawtooth'),
  };

  const start = (shape: Shape) => {
    if (TONE.kind === 'tone')
      playLayers([{ ...TONE, waveform: shape }], RECIPES.tap.masterGain);
    setLit(shape);
  };

  const cols =
    'grid grid-cols-[4.75rem_minmax(0,1fr)_minmax(0,1.5fr)] gap-x-4 sm:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-x-8';

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/sine.webp'
      label={gt(
        'A sine, a square and a sawtooth wave at tap’s pitch, with their frequencies'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-sine'
      source={
        <CuelumeSource
          files={[
            {
              path: 'sounds/recipes.ts',
              text: 'cuelume/src/sounds/recipes.ts',
            },
            { path: 'sounds/layers.ts', text: 'cuelume/src/sounds/layers.ts' },
          ]}
        />
      }
    >
      <div className='relative pr-7 sm:pr-0'>
        <div className={cols}>
          <div className='relative col-start-3 h-8'>
            <span className='absolute bottom-2 left-1/2 -translate-x-1/2 text-[14px] text-(--fig-ink) tabular-nums sm:text-[15px]'>
              {gt('{n} kHz', { n: CEILING / 1000 })}
            </span>
          </div>
        </div>

        {SHAPES.map(({ shape, harmonic }, i) => (
          <button
            key={shape}
            type='button'
            aria-label={gt('Play a {shape} wave at tap’s pitch', {
              shape: names[shape],
            })}
            {...hoverPlay(() => start(shape))}
            className={`${cols} h-24 w-full cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:h-28`}
            data-testid={`cuelume-sine-${shape}`}
          >
            <span
              className={`text-right text-[16px] font-medium transition-colors motion-reduce:transition-none sm:text-[18px] ${lit === shape ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
            >
              {names[shape]}
            </span>
            <svg
              aria-hidden='true'
              viewBox='0 -0.1 100 2.2'
              preserveAspectRatio='none'
              className='h-14 w-full overflow-visible sm:h-16'
            >
              <path
                d={PATHS[i]}
                fill='none'
                strokeWidth='2'
                vectorEffect='non-scaling-stroke'
                className={`transition-colors motion-reduce:transition-none ${lit === shape ? 'stroke-(--fig-accent)' : 'stroke-(--fig-ink)'}`}
              />
            </svg>
            <span className='relative h-full border-b-2 border-(--fig-gutter)'>
              <span
                aria-hidden='true'
                className='absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-(--fig-muted)'
              />
              {HARMONICS.map((n) => {
                const level = harmonic(n);
                if (!level) return null;
                const past = n * HZ > CEILING;
                return (
                  <span
                    key={n}
                    aria-hidden='true'
                    className={`absolute bottom-0 w-1 -translate-x-1/2 transition-colors motion-reduce:transition-none sm:w-1.5 ${past ? 'bg-(--fig-gutter)' : lit === shape ? 'bg-(--fig-accent)' : 'bg-(--fig-ink)'}`}
                    style={{
                      left: `${((n * HZ) / SPAN) * 100}%`,
                      height: `${level * 80}%`,
                    }}
                  />
                );
              })}
            </span>
          </button>
        ))}

        <div className={cols}>
          <div className='relative col-start-3 h-9 text-[14px] text-(--fig-muted) tabular-nums sm:text-[15px]'>
            <span className='absolute top-2 left-0 -translate-x-1/2'>0</span>
            <span className='absolute top-2 left-full -translate-x-1/2 whitespace-nowrap'>
              {gt('{n} kHz', { n: SPAN / 1000 })}
            </span>
          </div>
        </div>
      </div>
    </Ground>
  );
}
