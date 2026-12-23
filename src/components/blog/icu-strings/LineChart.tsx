'use client';

import React, { useState } from 'react';

import { NAMES } from '@/components/blog/icu-strings/claims';

import type { FormatId, Line } from '@/components/blog/icu-strings/claims';

const FULL = 280;
const COMPACT = 200;
const LABEL_GAP = 20;
/** How close, in px, the pointer must be to a line to pick it. */
const REACH = 16;

type Props = {
  lines: readonly Line[];
  sizes: readonly number[];
  /** The catalog size the post's numbers are read at; drawn as a guide with a dot on every line. */
  at: number;
  /** Names a catalog size for the guide, which follows the pointer on hover. */
  atLabel: (n: number) => string;
  /** Names the plot for screen readers, which step through sizes with the arrow keys. */
  plotLabel: string;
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
  plotLabel,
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
  const [scrub, setScrub] = useState<number | null>(null);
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
  /** Sizes the tick column, so the chart starts flush with the text above it. */
  const widestTick = ticks
    .map(showTick)
    .reduce((a, b) => (b.length > a.length ? b : a), '');
  const focus = scrub ?? atIndex;
  const focusX = xOf(sizes[focus]!);
  const clear = () => {
    setScrub(null);
    setHot(null);
  };
  /** Snaps the pointer to the nearest catalog size, and picks the line within reach of it, if any. */
  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - box.left) / box.width;
    const fy = (e.clientY - box.top) / box.height;
    let i = 0;
    sizes.forEach((n, k) => {
      if (Math.abs(xOf(n) - fx) < Math.abs(xOf(sizes[i]!) - fx)) i = k;
    });
    const near = [...lines].sort(
      (a, b) =>
        Math.abs(yRaw(a.values[i]!) - fy) - Math.abs(yRaw(b.values[i]!) - fy)
    )[0];
    setScrub(i);
    setHot(
      near && Math.abs(yRaw(near.values[i]!) - fy) * H < REACH ? near.id : null
    );
  };
  const step = (e: React.KeyboardEvent) => {
    const to =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? focus + 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? focus - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? sizes.length - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    setScrub(Math.min(Math.max(to, 0), sizes.length - 1));
  };
  const labelY = relax(
    lines.map((l) => yOf(l.values.at(-1)!) * H),
    H
  );
  const legend = lines.filter((l) => l.id === OURS || named.includes(l.id));
  const others = lines.length - legend.length;

  const tone = (id: FormatId) => {
    if (hot) return id === hot ? 'var(--fig-accent-line)' : 'var(--fig-hair)';
    if (id === OURS) return 'var(--fig-accent-line)';
    return named.includes(id) ? 'var(--fig-ink)' : 'var(--fig-muted)';
  };
  const weight = (id: FormatId) =>
    id === OURS ? 3 : id === hot || named.includes(id) ? 2 : 1.25;

  return (
    <div
      data-testid={testId}
      className={`grid gap-x-2 ${compact ? '' : 'sm:gap-x-3 sm:[--legend:11rem]'}`}
      style={{
        // Inline so the columns never depend on a generated class.
        gridTemplateColumns: compact
          ? 'auto minmax(0, 1fr)'
          : 'auto minmax(0, 1fr) var(--legend, 8.75rem)',
      }}
    >
      <div aria-hidden='true' className='relative' style={{ height: H }}>
        <span className='invisible block h-0 overflow-hidden font-mono text-[12px] tabular-nums sm:text-[13px]'>
          {widestTick}
        </span>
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

      <div
        role='slider'
        tabIndex={active ? 0 : -1}
        aria-label={plotLabel}
        aria-valuemin={0}
        aria-valuemax={sizes.length - 1}
        aria-valuenow={focus}
        aria-valuetext={`${atLabel(sizes[focus]!)}: ${lines
          .map((l) => `${NAMES[l.id]} ${showTick(l.values[focus]!)}`)
          .join(', ')}`}
        className='relative cursor-crosshair touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--fig-ink)'
        style={{ height: H }}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={(e) => e.pointerType === 'mouse' && clear()}
        onKeyDown={step}
        onBlur={clear}
        data-testid={`${testId}-plot`}
      >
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
            x1={focusX * 1000}
            x2={focusX * 1000}
            y1={0}
            y2={1000}
            stroke='var(--fig-accent-line)'
            strokeWidth={1}
            strokeDasharray={scrub === null ? '4 4' : undefined}
            vectorEffect='non-scaling-stroke'
          />
        </svg>
        <span
          aria-hidden='true'
          className={`pointer-events-none absolute top-0 text-[12px] whitespace-nowrap text-(--fig-accent-line) sm:text-[13px] ${focusX < 0.3 ? 'pl-2' : '-translate-x-full pr-2'}`}
          style={{ left: `${focusX * 100}%` }}
        >
          {atLabel(sizes[focus]!)}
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
                left: `${focusX * 100}%`,
                top: yOf(l.values[focus]!) * H,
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
                className='flex w-full items-baseline gap-2 text-left text-[12px] leading-5 transition-colors duration-200 sm:text-[14px]'
                style={{ color: tone(l.id) }}
              >
                <span className='min-w-0 truncate'>{NAMES[l.id]}</span>
                {scrub === null ? null : (
                  <span className='ml-auto shrink-0 font-mono text-[12px] tabular-nums sm:text-[13px]'>
                    {showTick(l.values[focus]!)}
                  </span>
                )}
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
