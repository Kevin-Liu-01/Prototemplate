'use client';

import React, { useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import type { ThemeName } from 'cuelume';

import { Ground } from '@/components/blog/figure/figure';
import { THEME_ENVELOPES } from '@/components/blog/cuelume/data';
import {
  CUELUME_PALETTE,
  CuelumeSource,
  Playhead,
  bandPath,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { playCue } from '@/components/blog/cuelume/sound';

const SECONDS = 0.2;
/** The band's floor, in dB under the louder part's peak. */
const FLOOR = 40;
const THEMES: ThemeName[] = ['default', 'mech', 'bubble', 'press'];
const height = (db: readonly number[]) =>
  db.map((v) => Math.max(0, 1 + v / FLOOR));
const BANDS = Object.fromEntries(
  THEMES.map((theme) => {
    const { noise, tone } = THEME_ENVELOPES[theme];
    return [theme, bandPath(height(noise), height(tone))];
  })
) as Record<ThemeName, string>;

/** Tap in Cuelume's four themes over the same 0.2 s, its clicks above the line and its pitch below; a row plays tap in that theme. */
export default function CuelumeThemes() {
  const gt = useGT();
  const locale = useLocale();
  const [active, setActive] = useState<{ theme: ThemeName; n: number }>({
    theme: 'default',
    n: 0,
  });

  const start = (theme: ThemeName) => {
    playCue('tap', theme);
    setActive((last) => ({ theme, n: last.n + 1 }));
  };

  const cols =
    'grid grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] gap-x-4 sm:grid-cols-[6rem_minmax(0,1fr)_4rem] sm:gap-x-6';

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/themes.webp'
      label={gt(
        'The tap cue in Cuelume’s four themes over the same 0.2 seconds'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-themes'
      source={
        <CuelumeSource
          files={[
            { path: 'sounds/themes.ts', text: 'cuelume/src/sounds/themes.ts' },
            { path: 'sounds/press.ts', text: 'cuelume/src/sounds/press.ts' },
          ]}
        />
      }
    >
      {THEMES.map((theme, i) => {
        const on = active.theme === theme;
        return (
          <button
            key={theme}
            type='button'
            aria-label={gt('Play tap in the {theme} theme', { theme })}
            {...hoverPlay(() => start(theme))}
            className={`${cols} h-20 w-full cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:h-24`}
            data-testid={`cuelume-themes-${theme}`}
          >
            <span
              className={`text-right text-[16px] font-medium transition-colors motion-reduce:transition-none sm:text-[18px] ${on ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
            >
              {theme}
            </span>
            <span className='relative h-16 sm:h-[4.5rem]'>
              <span
                aria-hidden='true'
                className='absolute inset-x-0 top-1/2 border-t border-(--fig-hair)'
              />
              <svg
                aria-hidden='true'
                viewBox='0 0 100 2'
                preserveAspectRatio='none'
                className='absolute inset-0 size-full'
              >
                <path
                  d={BANDS[theme]}
                  className={`transition-colors motion-reduce:transition-none ${on ? 'fill-(--fig-accent)' : 'fill-(--fig-ink)'}`}
                />
              </svg>
              {on && active.n > 0 ? (
                <Playhead key={active.n} ms={SECONDS * 1000} />
              ) : null}
            </span>
            {i === 0 ? (
              <span className='flex flex-col items-start gap-2 text-[14px] text-(--fig-muted) sm:text-[15px]'>
                <span>{gt('Noise')}</span>
                <span>{gt('Pitch')}</span>
              </span>
            ) : (
              <span />
            )}
          </button>
        );
      })}

      <div className={`${cols} mt-4`}>
        <div className='relative col-start-2 h-9 border-t-2 border-(--fig-gutter)'>
          {[0, 1].map((k) => (
            <span
              key={k}
              aria-hidden='true'
              className='absolute top-0 h-3 w-0.5 -translate-x-1/2 bg-(--fig-gutter)'
              style={{ left: `${k * 100}%` }}
            />
          ))}
          <span className='absolute top-4 left-0 -translate-x-1/2 text-[14px] text-(--fig-muted) tabular-nums sm:text-[15px]'>
            0
          </span>
          <span className='absolute top-4 left-full -translate-x-1/2 text-[14px] whitespace-nowrap text-(--fig-muted) tabular-nums sm:text-[15px]'>
            {gt('{n} s', { n: SECONDS.toLocaleString(locale) })}
          </span>
        </div>
      </div>
    </Ground>
  );
}
