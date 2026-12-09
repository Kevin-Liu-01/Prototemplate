'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground, pct, Source } from '@/components/blog/figure/figure';
import { stepSample } from '@/components/blog/fluidvoice/stepSample';
import { useTapSelection } from '@/components/blog/fluidvoice/useTapSelection';
import { DITHER } from '@/components/blog/fluidvoice/dither';
import { githubMark, xMark } from '@/components/blog/fluidvoice/marks';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';

type Props = {
  repo: string;
  samples: [date: string, stars: number][];
  events: [label: string, date: string][];
};

const Y_MAX = 14000;
const Y_TICKS = [5000, 10000];
const X_TICKS = [
  '2025-10-01',
  '2026-01-01',
  '2026-04-01',
  '2026-07-01',
  '2026-10-01',
];

const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

/** The figure's one selection: a scrubbed sample or a release, so a new pick replaces the old one. */
type Pick = { kind: 'point' | 'release'; i: number };

export default function StarHistoryLive({ repo, samples, events }: Props) {
  const gt = useGT();
  const locale = useLocale();
  const [picked, select, tap, pointer] = useTapSelection<Pick>();
  const scrub = picked?.kind === 'point' ? picked.i : null;
  const event = picked?.kind === 'release' ? picked.i : null;
  const clear = (kind: Pick['kind']) => picked?.kind === kind && select(null);

  const t0 = time(samples[0]![0]);
  const t1 = time(samples[samples.length - 1]![0]);
  const x = (date: string) => ((time(date) - t0) / (t1 - t0)) * 100;
  const y = (stars: number) => (1 - stars / Y_MAX) * 100;
  const pts = samples.map(([d, s]) => [x(d), y(s)] as const);
  const line = `M${pts.map(([a, b]) => `${a},${b}`).join('L')}`;
  const area = `polygon(${pts.map(([a, b]) => `${pct(a)} ${pct(b)}`).join(', ')}, 100% 100%, 0% 100%)`;
  // Where the drawn line crosses a date, so a release sits on the curve.
  const onLine = (date: string) => {
    const at = x(date);
    const j = Math.max(
      1,
      pts.findIndex(([a]) => a >= at)
    );
    const [a0, b0] = pts[j - 1]!;
    const [a1, b1] = pts[j]!;
    return b0 + ((b1 - b0) * (at - a0)) / Math.max(1e-9, a1 - a0);
  };

  const whole = new Intl.NumberFormat(locale);
  const axis = new Intl.NumberFormat(locale, { notation: 'compact' });
  const day = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const month = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });

  const nearestAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * 100;
    let nearest = 0;
    pts.forEach(([a], i) => {
      if (Math.abs(a - at) < Math.abs(pts[nearest]![0] - at)) nearest = i;
    });
    return nearest;
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const edge = { Home: 0, End: samples.length - 1 }[e.key];
    if (step === undefined && edge === undefined) return;
    e.preventDefault();
    const next =
      edge ??
      stepSample(
        samples.map(([d]) => d),
        step === 1 ? 1 : -1,
        scrub,
        event === null ? null : events[event]![1]
      );
    select({ kind: 'point', i: next });
  };
  const point = scrub === null ? null : samples[scrub]!;
  const current = point ?? samples[samples.length - 1]!;
  // A release reads the count where its dot sits on the curve.
  const starsAt = (date: string) =>
    Math.round((1 - onLine(date) / 100) * Y_MAX);
  const count =
    point === null && event !== null ? starsAt(events[event]![1]) : current[1];
  // Only a release pick is announced; the slider's value text covers scrubbing.
  const release =
    event === null
      ? ''
      : gt('{release}, {date}: {stars} GitHub stars', {
          release: events[event]![0],
          date: day.format(time(events[event]![1])),
          stars: whole.format(starsAt(events[event]![1])),
        });
  const caption = point
    ? gt('GitHub stars on {date}', { date: day.format(time(point[0])) })
    : event === null
      ? gt('GitHub stars')
      : `${events[event]![0]}, ${day.format(time(events[event]![1]))}`;

  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u40.webp'
      label={gt('FluidVoice GitHub stars over time, with its releases marked')}
      source={
        <Source
          label={gt('Source')}
          links={[
            {
              href: `https://www.star-history.com/?repos=${encodeURIComponent(repo)}`,
              text: 'star-history.com',
            },
            {
              href: `https://github.com/${repo}/releases`,
              text: gt('GitHub releases'),
              icon: githubMark,
            },
            {
              href: 'https://x.com/FluidVoiceApp/status/2121710572152787427',
              text: gt('Fluid Speech Pro launch post'),
              icon: xMark,
            },
          ]}
        />
      }
      palette={FLUIDVOICE_PALETTE}
      testId='star-history'
    >
      <div className='flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6'>
        <div className='min-w-0 sm:flex-1'>
          <div className='text-[44px] leading-none font-medium tracking-[-0.03em] text-(--fig-ink) tabular-nums sm:text-[60px]'>
            {whole.format(count)}
          </div>
          <div className='mt-2 h-6 truncate text-[15px] leading-6 text-(--fig-muted)'>
            {caption}
          </div>
          <span aria-live='polite' className='sr-only'>
            {release}
          </span>
        </div>
        <div className='flex shrink-0 items-center gap-2 font-mono text-[13px] text-(--fig-muted)'>
          {githubMark}
          {repo}
        </div>
      </div>

      <div className='relative mt-8 h-[220px] pb-8 pl-10 sm:h-[300px]'>
        <div
          role='slider'
          tabIndex={0}
          aria-label={gt('GitHub stars by date')}
          aria-valuemin={0}
          aria-valuemax={samples.length - 1}
          aria-valuenow={scrub ?? samples.length - 1}
          aria-valuetext={`${whole.format(current[1])}, ${day.format(time(current[0]))}`}
          className='relative size-full touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--fig-ink)'
          onPointerMove={(e) => select({ kind: 'point', i: nearestAt(e) })}
          onPointerDown={pointer.onPointerDown}
          onPointerUp={(e) => tap({ kind: 'point', i: nearestAt(e) })}
          onPointerCancel={() => {
            pointer.onPointerCancel();
            clear('point');
          }}
          onPointerLeave={(e) => e.pointerType === 'mouse' && clear('point')}
          onKeyDown={onKey}
          onBlur={() => clear('point')}
          data-testid='star-history-plot'
        >
          {Y_TICKS.map((tick) => (
            <div
              key={tick}
              aria-hidden='true'
              className='absolute inset-x-0 border-t border-dashed border-(--fig-hair)/70'
              style={{ top: pct(y(tick)) }}
            >
              <span className='absolute -top-2.5 -left-10 w-8 text-right font-mono text-[12px] text-(--fig-gutter) tabular-nums'>
                {axis.format(tick)}
              </span>
            </div>
          ))}
          <div
            aria-hidden='true'
            className='absolute inset-x-0 bottom-0 border-t border-(--fig-hair)'
          />
          {X_TICKS.map((tick) => (
            <span
              key={tick}
              aria-hidden='true'
              className='absolute top-full mt-3 -translate-x-1/2 font-mono text-[12px] whitespace-nowrap text-(--fig-gutter)'
              style={{ left: pct(x(tick)) }}
            >
              {month.format(time(tick))}
            </span>
          ))}

          <div
            aria-hidden='true'
            className='absolute inset-0 [image-rendering:pixelated]'
            style={{
              clipPath: area,
              backgroundImage: DITHER,
              backgroundSize: '4px 4px',
            }}
          />
          <svg
            aria-hidden='true'
            viewBox='0 0 100 100'
            preserveAspectRatio='none'
            className='absolute inset-0 size-full overflow-visible'
          >
            <path
              d={line}
              fill='none'
              stroke='var(--fig-accent-line)'
              strokeWidth='2.5'
              strokeLinejoin='round'
              vectorEffect='non-scaling-stroke'
            />
          </svg>

          {events.map(([label, date], i) => (
            <span
              key={label}
              aria-hidden='true'
              className='absolute -translate-1/2'
              style={{ left: pct(x(date)), top: pct(onLine(date)) }}
            >
              <span
                className={`block size-[9px] ring-4 ring-(--fig-ground) transition-colors duration-200 motion-reduce:transition-none ${i === event ? 'bg-(--fig-accent-line)' : 'bg-(--fig-ink)'}`}
              />
              <span
                className={`absolute bottom-full left-1/2 mb-2 -translate-x-1/2 font-mono text-[11px] tabular-nums ${i === event ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
              >
                {i + 1}
              </span>
            </span>
          ))}

          {point ? (
            <span
              aria-hidden='true'
              className='absolute size-[9px] -translate-1/2 bg-(--fig-accent-line) ring-4 ring-(--fig-ground)'
              style={{ left: pct(x(point[0])), top: pct(y(point[1])) }}
            />
          ) : null}
        </div>
      </div>

      <ol className='mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-(--fig-hair) pt-4 text-[14px] sm:text-[15px]'>
        {events.map(([label, date], i) => (
          <li key={label}>
            <button
              type='button'
              aria-pressed={i === event}
              onPointerEnter={(e) =>
                e.pointerType === 'mouse' && select({ kind: 'release', i })
              }
              onPointerLeave={(e) =>
                e.pointerType === 'mouse' && clear('release')
              }
              onFocus={(e) =>
                e.currentTarget.matches(':focus-visible') &&
                select({ kind: 'release', i })
              }
              onBlur={() => clear('release')}
              {...pointer}
              onClick={() => tap({ kind: 'release', i })}
              className={`flex cursor-pointer items-baseline gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${
                i === event
                  ? 'text-(--fig-ink)'
                  : 'text-(--fig-muted) hover:text-(--fig-ink)'
              }`}
              data-testid={`star-history-event-${i + 1}`}
            >
              <span className='font-mono text-[12px] text-(--fig-gutter) tabular-nums'>
                {i + 1}
              </span>
              {label}
              <span className='sr-only'>{day.format(time(date))}</span>
            </button>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
