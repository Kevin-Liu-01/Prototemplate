'use client';

import React, { useRef, useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { useMountEffect } from '@/lib/use-mount-effect';

import { Ground } from '@/components/blog/figure/figure';
import { REPEATS } from '@/components/blog/cuelume/data';
import {
  CUELUME_PALETTE,
  CuelumeSource,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import {
  RECIPES,
  playCue,
  playLayers,
  struck,
} from '@/components/blog/cuelume/sound';

type Cue = 'tap' | 'success';

/** Tap's strike moves its level by up to this each play (`vary.level` in its recipe); success has no `vary`. */
const LEVEL = RECIPES.tap.vary?.level ?? 0;
/** The plot's top, as a multiple of the unstruck level. */
const TOP = 1.2;
const SEQUENCE_MS = 260;

const fill = (env: readonly number[], force: number) => {
  const n = env.length;
  const y = (v: number) => (100 * (1 - (v * force) / TOP)).toFixed(2);
  return `M0,100${env.map((v, i) => `L${((i / (n - 1)) * 100).toFixed(2)},${y(v)}`).join('')}L100,100Z`;
};

/** Eight plays of tap, each struck a little harder or softer, over eight of success at one level; a play plays its cue, and a name plays all eight. */
export default function CuelumeRepeats() {
  const gt = useGT();
  const locale = useLocale();
  const [lit, setLit] = useState<{ cue: Cue; play: number } | null>(null);
  const timers = useRef<number[]>([]);
  const playing = useRef<(() => void)[]>([]);
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    playing.current.forEach((cancel) => cancel());
    playing.current = [];
  };
  useMountEffect(() => stop);

  // Tap plays at the strike its column draws, `delay` seconds from now; success has no strike, so Cuelume plays it as it is.
  const sound = (cue: Cue, play: number, delay = 0) => {
    if (cue === 'success') playCue(cue);
    else
      playing.current.push(
        playLayers(
          struck(RECIPES.tap.layers, REPEATS.tap[play]!.force),
          RECIPES.tap.masterGain,
          delay
        )
      );
  };
  const one = (cue: Cue, play: number) => {
    stop();
    sound(cue, play);
    setLit({ cue, play });
  };
  // The first play sounds inside the gesture, which lets the browser start audio; tap's other seven are scheduled on the audio clock with it, and success's play as each column lights.
  const all = (cue: Cue) => {
    stop();
    const plays = REPEATS[cue];
    sound(cue, 0);
    setLit({ cue, play: 0 });
    if (cue === 'tap')
      plays.forEach((_, play) => {
        if (play > 0) sound(cue, play, (play * SEQUENCE_MS) / 1000);
      });
    timers.current = plays.map((_, play) =>
      window.setTimeout(() => {
        if (cue === 'success' && play > 0) playCue(cue);
        setLit({ cue, play });
      }, play * SEQUENCE_MS)
    );
    timers.current.push(
      window.setTimeout(() => setLit(null), plays.length * SEQUENCE_MS + 400)
    );
  };

  const row = (cue: Cue) => {
    const accent = cue === 'tap';
    return (
      <div
        className='grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-6'
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' && timers.current.length === 0)
            setLit(null);
        }}
      >
        <button
          type='button'
          aria-label={gt('Play {cue} eight times', { cue })}
          {...hoverPlay(() => all(cue))}
          className={`cursor-pointer text-right text-[16px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:text-[18px] ${accent ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
          data-testid={`cuelume-repeats-${cue}`}
        >
          {cue}
        </button>
        <div className='relative h-28 border-b-2 border-(--fig-gutter) sm:h-36'>
          {accent
            ? [1 - LEVEL, 1 + LEVEL].map((k) => (
                <span
                  key={k}
                  aria-hidden='true'
                  className='absolute -inset-x-2 border-t-2 border-dashed border-(--fig-gutter)'
                  style={{ top: `${(1 - k / TOP) * 100}%` }}
                />
              ))
            : null}
          <div className='absolute inset-0 grid grid-cols-8 gap-1.5 sm:gap-3'>
            {REPEATS[cue].map(({ force, env }, play) => {
              const dim =
                lit !== null && !(lit.cue === cue && lit.play === play);
              return (
                <button
                  key={play}
                  type='button'
                  aria-label={gt('Play {cue}', { cue })}
                  {...hoverPlay(() => one(cue, play))}
                  className={`relative cursor-pointer transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${dim ? 'opacity-35' : 'opacity-100'}`}
                  data-testid={`cuelume-repeats-${cue}-${play + 1}`}
                >
                  <svg
                    aria-hidden='true'
                    viewBox='0 0 100 100'
                    preserveAspectRatio='none'
                    className='absolute inset-0 size-full'
                  >
                    <path
                      d={fill(env, force)}
                      className={
                        accent ? 'fill-(--fig-accent)' : 'fill-(--fig-muted)'
                      }
                    />
                  </svg>
                  <span
                    aria-hidden='true'
                    className={`absolute inset-x-0 h-1 -translate-y-1/2 ${accent ? 'bg-(--fig-accent)' : 'bg-(--fig-muted)'}`}
                    style={{ top: `${(1 - force / TOP) * 100}%` }}
                  />
                </button>
              );
            })}
          </div>
          {accent ? (
            <span
              className='absolute left-full ml-3 -translate-y-1/2 text-[14px] whitespace-nowrap text-(--fig-ink) tabular-nums sm:ml-4 sm:text-[16px]'
              style={{ top: `${(1 - (1 + LEVEL) / TOP) * 100}%` }}
            >
              ±{percent.format(LEVEL)}
            </span>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/repeats.webp'
      label={gt(
        'Eight plays of tap with varied peaks over eight plays of success at one level'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-repeats'
      source={
        <CuelumeSource
          files={[
            {
              path: 'sounds/recipes.ts',
              text: 'cuelume/src/sounds/recipes.ts',
            },
            { path: 'audio/render.ts', text: 'cuelume/src/audio/render.ts' },
          ]}
        />
      }
    >
      <div className='mr-12 space-y-10 sm:mr-16 sm:space-y-12'>
        {row('tap')}
        {row('success')}
      </div>
    </Ground>
  );
}
