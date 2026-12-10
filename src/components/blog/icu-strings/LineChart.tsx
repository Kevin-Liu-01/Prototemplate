'use client';

import React, { useState } from 'react';

import { NAMES } from '@/components/blog/icu-strings/claims';

import type { FormatId, Line } from '@/components/blog/icu-strings/claims';

const FULL = 280;
const COMPACT = 200;
const LABEL_GAP = 20;

type Props = {
  lines: readonly Line[];
  sizes: readonly number[];
  /** The catalog size the post's numbers are read at; drawn as a guide with a dot on every line. */
  at: number;
  atLabel: string;
  xLabel: string;
  scale: 'linear' | 'log';
  ticks: readonly number[];
  showTick: (v: number) => string;
  showSize: (n: number) => string;
  /** Formats the headline compares against, drawn in ink. */
  named: readonly FormatId[];
  active: boolean;
  testId: string;
  /** A narrow chart for side-by-side layouts: a legend under the plot instead of names at the line ends. */
  compact?: { others: string };
};

const OURS: FormatId = 'tree';
const round = (v: number) => Math.round(v * 10000) / 10000;

/** Spreads label centres at least LABEL_GAP apart inside [0, H], keeping their order. */
function relax(ys: number[], H: number) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < order.length; k++)
    order[k]!.y = Math.max(order[k]!.y, order[k - 1]!.y + LABEL_GAP);
  const over = order.at(-1)!.y - (H - LABEL_GAP / 2);
  if (over > 0) for (const o of order) o.y -= over;
  for (let k = order.length - 2; k >= 0; k--)
    order[k]!.y = Math.min(order[k]!.y, order[k + 1]!.y - LABEL_GAP);
  const out = [...ys];
  for (const o of order) out[o.i] = o.y;
  return out;
}

/** Medians by catalog size on a log x axis, one line per format, labelled at its right end. */
export default function LineChart({
  lines,
  sizes,
  at,
  atLabel,
  xLabel,
  scale,
  ticks,
  showTick,
  showSize,
  named,
  active,
  testId,
  compact,
}: Props) {
  const [hot, setHot] = useState<FormatId | null>(null);
  const H = compact ? COMPACT : FULL;
  const lo = ticks[0]!;
  const hi = ticks.at(-1)!;
  // Rounded so server and browser floating point print the same markup.
  const yOf = (v: number) => round(yRaw(v));
  const yRaw = (v: number) =>
    scale === 'log'
      ? 1 - (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))
      : 1 - (v - lo) / (hi - lo);
  const x0 = Math.log10(sizes[0]!);
  const x1 = Math.log10(sizes.at(-1)!);
  const xOf = (n: number) => round((Math.log10(n) - x0) / (x1 - x0));
  const atIndex = sizes.indexOf(at);
  const labelY = relax(
    lines.map((l) => yOf(l.values.at(-1)!) * H),
    H
  );
  const legend = lines.filter((l) => l.id === OURS || named.includes(l.id));
  const others = lines.length - legend.length;

  const tone = (id: FormatId) => {
    if (hot) return id === hot ? 'var(--fig-ink)' : 'var(--fig-hair)';
    if (id === OURS) return 'var(--fig-accent-line)';
    return named.includes(id) ? 'var(--fig-ink)' : 'var(--fig-muted)';
  };
  const weight = (id: FormatId) =>
    id === OURS ? 3 : id === hot || named.includes(id) ? 2 : 1.25;

  return (
    <div
      data-testid={testId}
      className={
        compact
          ? 'grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2'
          : 'grid grid-cols-[2.5rem_minmax(0,1fr)_8.75rem] gap-x-2 sm:grid-cols-[3.25rem_minmax(0,1fr)_11rem] sm:gap-x-3'
      }
    >
      <div aria-hidden='true' className='relative' style={{ height: H }}>
        {ticks.map((t) => (
          <span
            key={t}
            className='absolute right-0 -translate-y-1/2 font-mono text-[12px] text-(--fig-muted) tabular-nums sm:text-[13px]'
            style={{ top: yOf(t) * H }}
          >
            {showTick(t)}
          </span>
        ))}
      </div>

      <div className='relative' style={{ height: H }}>
        <svg
          aria-hidden='true'
          viewBox='0 0 1000 1000'
          preserveAspectRatio='none'
          className='absolute inset-0 size-full overflow-visible'
        >
          {ticks.map((t) => (
            <line
              key={t}
              x1={0}
              x2={1000}
              y1={yOf(t) * 1000}
              y2={yOf(t) * 1000}
              stroke='var(--fig-hair)'
              strokeWidth={1}
              vectorEffect='non-scaling-stroke'
            />
          ))}
          <line
            x1={xOf(at) * 1000}
            x2={xOf(at) * 1000}
            y1={0}
            y2={1000}
            stroke='var(--fig-accent-line)'
            strokeWidth={1}
            strokeDasharray='4 4'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
        <span
          className='absolute top-0 -translate-x-full pr-2 text-[12px] whitespace-nowrap text-(--fig-accent-line) sm:text-[13px]'
          style={{ left: `${xOf(at) * 100}%` }}
        >
          {atLabel}
        </span>

        <div
          aria-hidden='true'
          className='absolute inset-0 transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
          style={{
            clipPath: active ? 'inset(0 -2% 0 0)' : 'inset(0 100% 0 0)',
            transitionDuration: active ? undefined : '0ms',
          }}
        >
          <svg
            viewBox='0 0 1000 1000'
            preserveAspectRatio='none'
            className='absolute inset-0 size-full overflow-visible'
          >
            {[...lines]
              .sort(
                (a, b) =>
                  Number(a.id === OURS || a.id === hot) -
                  Number(b.id === OURS || b.id === hot)
              )
              .map((l) => (
                <polyline
                  key={l.id}
                  points={l.values
                    .map((v, i) => `${xOf(sizes[i]!) * 1000},${yOf(v) * 1000}`)
                    .join(' ')}
                  fill='none'
                  stroke={tone(l.id)}
                  strokeWidth={weight(l.id)}
                  strokeLinejoin='round'
                  vectorEffect='non-scaling-stroke'
                  className='transition-[stroke] duration-200'
                />
              ))}
          </svg>
          {lines.map((l) => (
            <span
              key={l.id}
              className='absolute size-2 -translate-1/2 rounded-full transition-colors duration-200'
              style={{
                left: `${xOf(at) * 100}%`,
                top: yOf(l.values[atIndex]!) * H,
                background: tone(l.id),
              }}
            />
          ))}
        </div>
      </div>

      {compact ? null : (
        <ul className='relative' style={{ height: H }}>
          {lines.map((l, i) => (
            <li
              key={l.id}
              className='absolute left-0 w-full -translate-y-1/2'
              style={{ top: labelY[i] }}
            >
              <button
                type='button'
                tabIndex={active ? 0 : -1}
                onPointerEnter={() => setHot(l.id)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => setHot(l.id)}
                onBlur={() => setHot(null)}
                className='block w-full truncate text-left text-[12px] leading-5 transition-colors duration-200 sm:text-[14px]'
                style={{ color: tone(l.id) }}
              >
                {NAMES[l.id]}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div />
      <div aria-hidden='true' className='relative mt-2 h-5'>
        {[10, 100, 1000, 10000]
          .filter((n) => n >= sizes[0]! && n <= sizes.at(-1)!)
          .map((n, k, all) => (
            <span
              key={n}
              className={`absolute font-mono text-[12px] text-(--fig-muted) tabular-nums sm:text-[13px] ${k === 0 ? '' : k === all.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
              style={{ left: `${xOf(n) * 100}%` }}
            >
              {showSize(n)}
            </span>
          ))}
      </div>
      {compact ? (
        <>
          <div />
          <ul className='mt-3 grid gap-y-1 text-[12px] leading-5 sm:text-[13px]'>
            {legend.map((l) => (
              <li key={l.id}>
                <button
                  type='button'
                  onPointerEnter={() => setHot(l.id)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(l.id)}
                  onBlur={() => setHot(null)}
                  className='flex items-center gap-2 text-left transition-colors duration-200'
                  style={{ color: tone(l.id) }}
                >
                  <span
                    aria-hidden='true'
                    className='w-3 shrink-0 transition-colors duration-200'
                    style={{ height: weight(l.id), background: tone(l.id) }}
                  />
                  {NAMES[l.id]}
                </button>
              </li>
            ))}
            {others > 0 ? (
              <li className='flex items-center gap-2 text-(--fig-muted)'>
                <span
                  aria-hidden='true'
                  className='h-px w-3 shrink-0 bg-(--fig-muted)'
                />
                {compact.others}
              </li>
            ) : null}
          </ul>
        </>
      ) : (
        <>
          <div />
          <div />
          <div className='mt-1 text-[12px] text-(--fig-muted) sm:text-[13px]'>
            {xLabel}
          </div>
        </>
      )}
    </div>
  );
}
