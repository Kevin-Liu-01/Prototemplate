'use client';

import React, { useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import {
  ACCENT,
  CUELUME_PALETTE,
  CuelumeSource,
  MUTED,
  Playhead,
  ditherTile,
  hoverPlay,
} from '@/components/blog/cuelume/shared';
import { RECIPES, playCue, playLayers } from '@/components/blog/cuelume/sound';

/** A free bar's modes (BAR in Cuelume's sounds/layers.ts); ready strikes its glass note as one. */
const BAR = [1, 2.76, 5.4];
const SECONDS = 0.5;
const LEVELS = 16;

const READY = RECIPES.ready;
const ROOT = READY.layers.find((layer) => layer.kind === 'tone')!;
const ROOT_HZ = ROOT.kind === 'tone' ? ROOT.frequency : 0;
/** Ready's struck note: one sine per mode, highest first. */
const MODES = BAR.map(
  (ratio) =>
    READY.layers.find(
      (layer) =>
        layer.kind === 'tone' &&
        Math.abs(layer.frequency - ROOT_HZ * ratio) < 0.01
    )!
)
  .map((layer) => ({
    layer,
    hz: layer.kind === 'tone' ? layer.frequency : 0,
    ring: layer.decay,
    db: 20 * Math.log10(layer.peak / ROOT.peak),
  }))
  .reverse();

/** A mode's band as runs of one Bayer level: Cuelume's envelope falls 60 dB over its ring, so the band thins in a straight line to nothing. */
function runs(ring: number) {
  return Array.from({ length: LEVELS }, (_, i) => ({
    from: ((ring * i) / LEVELS / SECONDS) * 100,
    to: ((ring * (i + 1)) / LEVELS / SECONDS) * 100,
    level: LEVELS - i,
  }));
}

/** Ready's glass note and its two overtones as bands over half a second; a band plays its tone alone, and ready plays the cue. */
export default function CuelumeOvertones() {
  const gt = useGT();
  const locale = useLocale();
  const [active, setActive] = useState<{ hz: number | 'all'; n: number }>({
    hz: ROOT_HZ,
    n: 0,
  });
  const hz = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const sec = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const start = (target: number | 'all') => {
    if (target === 'all') playCue('ready');
    else {
      const mode = MODES.find((m) => m.hz === target)!;
      playLayers([mode.layer], READY.masterGain);
    }
    setActive((last) => ({ hz: target, n: last.n + 1 }));
  };
  const lit = (mode: number) => active.hz === 'all' || active.hz === mode;

  const cols =
    'grid grid-cols-[6rem_minmax(0,1fr)] gap-x-5 sm:grid-cols-[7.5rem_minmax(0,1fr)]';

  return (
    <Ground
      ground='/static/blogs/daniel-white/grounds/overtones.webp'
      label={gt(
        'The ready cue’s glass note and its two overtones over half a second'
      )}
      palette={CUELUME_PALETTE}
      testId='cuelume-overtones'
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
      {MODES.map((mode) => {
        const on = lit(mode.hz);
        const color = on ? ACCENT : MUTED;
        return (
          <button
            key={mode.hz}
            type='button'
            aria-label={gt('Play the {hz} Hz tone alone', {
              hz: hz.format(mode.hz),
            })}
            {...hoverPlay(() => start(mode.hz))}
            className={`${cols} h-20 w-full cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:h-24`}
            data-testid={`cuelume-overtones-${Math.round(mode.hz)}`}
          >
            <span
              className={`text-right text-[16px] font-medium tabular-nums transition-colors motion-reduce:transition-none sm:text-[18px] ${on ? 'text-(--fig-accent)' : 'text-(--fig-ink)'}`}
            >
              {gt('{hz} Hz', { hz: hz.format(mode.hz) })}
            </span>
            <span
              className='relative mr-16 block'
              style={{ height: `${((60 + mode.db) / 60) * 3.5}rem` }}
            >
              {runs(mode.ring).map((run) => (
                <span
                  key={run.level}
                  aria-hidden='true'
                  className='absolute inset-y-0'
                  style={{
                    left: `${run.from}%`,
                    width: `${run.to - run.from}%`,
                    ...ditherTile(color, run.level),
                  }}
                />
              ))}
              <span
                className='absolute top-1/2 ml-3 -translate-y-1/2 text-[14px] whitespace-nowrap text-(--fig-muted) tabular-nums sm:text-[16px]'
                style={{ left: `${(mode.ring / SECONDS) * 100}%` }}
              >
                {gt('{n} s', { n: sec.format(mode.ring) })}
              </span>
              {on && active.n > 0 ? (
                <span
                  className='absolute inset-y-0 left-0'
                  style={{ width: `${(mode.ring / SECONDS) * 100}%` }}
                >
                  <Playhead key={active.n} ms={mode.ring * 1000} />
                </span>
              ) : null}
            </span>
          </button>
        );
      })}

      <div className={`${cols} mt-4`}>
        <button
          type='button'
          aria-label={gt('Play ready')}
          {...hoverPlay(() => start('all'))}
          className={`cursor-pointer text-right text-[16px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) sm:text-[18px] ${active.hz === 'all' ? 'text-(--fig-accent)' : 'text-(--fig-muted) hover:text-(--fig-ink)'}`}
          data-testid='cuelume-overtones-ready'
        >
          ready
        </button>
        <div className='relative mr-16 h-9 border-t-2 border-(--fig-gutter)'>
          {[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((t) => (
            <span
              key={t}
              aria-hidden='true'
              className='absolute top-0 h-3 w-0.5 -translate-x-1/2 bg-(--fig-gutter)'
              style={{ left: `${(t / SECONDS) * 100}%` }}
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
