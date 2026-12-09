'use client';

import React, { useState } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import type { SoundName } from 'cuelume';

import { Ground } from '@/components/blog/figure/figure';
import { CUE_ENVELOPES } from '@/components/blog/cuelume/data';
import {
  CUELUME_PALETTE,
  CuelumeSource,
  Playhead,
  bandPath,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { playCue } from '@/components/blog/cuelume/sound';

const INTERACTIONS: SoundName[] = [
  'tap',
  'type',
  'select',
  'toggle',
  'open',
  'close',
  'navigate',
];
const STATES: SoundName[] = [
  'success',
  'error',
  'warning',
  'loading',
  'ready',
  'attention',
  'count',
];

// The published figure's 0.7-power scale, so a quiet tail stays visible.
const GLYPHS = Object.fromEntries(
  Object.entries(CUE_ENVELOPES).map(([cue, { env }]) => {
    const h = env.map((v) => v ** 0.7);
    return [cue, bandPath(h, h)];
  })
) as Record<SoundName, string>;

/** Cuelume's fourteen cues in its two groups, each beside its loudness over its own length; a row plays its cue. */
export default function CuelumeCues() {
  const gt = useGT();
  const [active, setActive] = useState<{ cue: SoundName; n: number } | null>(
    null
  );
  const lit = active?.cue ?? 'tap';

  const start = (cue: SoundName) => {
    playCue(cue);
    setActive((last) => ({ cue, n: (last?.n ?? 0) + 1 }));
  };

  const column = (title: string, cues: SoundName[]) => (
    <div>
      <div className='border-b border-(--fig-hair) pb-3 text-[16px] font-medium sm:text-[17px]'>
        {title}
      </div>
      <ul className='mt-2'>
        {cues.map((cue) => (
          <li key={cue}>
            <button
              type='button'
              aria-label={gt('Play {cue}', { cue })}
              {...hoverPlay(() => start(cue))}
              className='grid h-11 w-full cursor-pointer grid-cols-[5.5rem_1fr] items-center gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink)'
              data-testid={`cuelume-cue-${cue}`}
            >
              <span
                className={`text-right text-[16px] transition-colors motion-reduce:transition-none sm:text-[17px] ${cue === lit ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
              >
                {cue}
              </span>
              <span className='relative h-7'>
                <svg
                  aria-hidden='true'
                  viewBox='0 0 100 2'
                  preserveAspectRatio='none'
                  className='absolute inset-0 size-full'
                >
                  <path
                    d={GLYPHS[cue]}
                    className={`transition-colors motion-reduce:transition-none ${cue === lit ? 'fill-(--fig-accent)' : 'fill-(--fig-muted)'}`}
                  />
                </svg>
                {active?.cue === cue ? (
                  <Playhead
                    key={active.n}
                    ms={CUE_ENVELOPES[cue].seconds * 1000}
                  />
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/cues.webp'
      label={gt(
        'Cuelume’s fourteen cues, each beside its loudness over its own length'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-cues'
      source={
        <CuelumeSource
          files={[
            {
              path: 'sounds/recipes.ts',
              text: 'cuelume/src/sounds/recipes.ts',
            },
          ]}
        />
      }
    >
      <div className='grid gap-x-12 gap-y-8 sm:grid-cols-2'>
        {column(gt('Interactions'), INTERACTIONS)}
        {column(gt('States'), STATES)}
      </div>
    </Ground>
  );
}
