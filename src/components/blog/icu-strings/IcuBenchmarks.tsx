'use client';

import React, { useRef, useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { useMountEffect } from '@/lib/use-mount-effect';

import { DITHER_MUTED } from '@/components/blog/figure/dither';
import { Ground, Source, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { AT, CLAIMS, NAMES, SIZES } from '@/components/blog/icu-strings/claims';
import LineChart from '@/components/blog/icu-strings/LineChart';
import { BENCH_LINK } from '@/components/blog/icu-strings/links';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';

import type { FormatId, Line } from '@/components/blog/icu-strings/claims';

const OURS: FormatId = 'tree';

type State = {
  tab: string;
  big: string;
  headline: string;
  sub: string;
  unit: string;
  caption: string;
  /** What the chart measures, as one sentence under it in the side-by-side layout. */
  foot: string;
  chart:
    | {
        kind: 'bars';
        rows: readonly { id: FormatId; value: number }[];
        show: (v: number) => string;
        /** The share of a row's bar that the message tree no longer ships. */
        saved: { id: FormatId; from: number };
      }
    | {
        kind: 'lines';
        lines: readonly Line[];
        scale: 'linear' | 'log';
        ticks: readonly number[];
        showTick: (v: number) => string;
        named: readonly FormatId[];
      };
};

type Layout = 'tabs' | 'columns';

/** The three benchmark claims: one at a time under tabs, or side by side with `layout='columns'`. */
export default function IcuBenchmarks({
  layout = 'tabs',
}: {
  layout?: Layout;
}) {
  const gt = useGT();
  const locale = useLocale();
  const { index, go, rootProps } = useStepper(3, 5000);
  const seenRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useMountEffect(() => {
    if (layout !== 'columns' || !seenRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.4 }
    );
    observer.observe(seenRef.current);
    return () => observer.disconnect();
  });

  const fixed = (digits: number) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });
  const times = (x: number) => gt('{x}×', { x: fixed(1).format(x) });
  const compact = new Intl.NumberFormat(locale, { notation: 'compact' });
  const upTo = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const linesCaption = gt(
    'Every library the message tree beats at every catalog size. The numbers above are at 1,000 messages. App-like mix, 91% plain text, one locale, medians.'
  );

  const { code, server, firstLoad } = CLAIMS;
  const states: State[] = [
    {
      tab: gt('Formatting code'),
      big: percent.format(code.less),
      headline: gt('less formatting code'),
      sub: gt('We drop the ICU parser: {kb} kB saved after gzip.', {
        kb: fixed(1).format(code.savedKb),
      }),
      unit: gt('Formatting code after gzip, kB'),
      caption: gt(
        'Every library that ships more formatting code than the message tree. The code is the same size for any catalog.'
      ),
      foot: gt(
        'Formatting code after gzip, kB. The same size for any catalog.'
      ),
      chart: {
        kind: 'bars',
        rows: code.rows,
        show: (v) => fixed(1).format(v / 1000),
        saved: {
          id: 'icu',
          from: code.rows.find((r) => r.id === OURS)!.value,
        },
      },
    },
    {
      tab: gt('Server render'),
      big: times(server.times),
      headline: gt('faster on the server'),
      sub: gt('{x} faster than Intlayer.', {
        x: times(server.timesIntlayer),
      }),
      unit: gt('Messages a warm Node server renders per ms, higher is better'),
      caption: linesCaption,
      foot: gt(
        'Messages a warm Node server renders per ms, by catalog size. Higher is better.'
      ),
      chart: {
        kind: 'lines',
        lines: server.lines,
        scale: 'linear',
        ticks: [0, 25000, 50000, 75000, 100000],
        showTick: (v) => compact.format(v),
        named: ['icu', 'intlayer'],
      },
    },
    {
      tab: gt('First page load'),
      big: percent.format(firstLoad.less),
      headline: gt('less time to first page load'),
      sub: gt('{x} faster than FormatJS.', {
        x: times(firstLoad.timesFormatJs),
      }),
      unit: gt(
        'Load and format 100 messages, CPU slowed 4 times, ms, lower is better'
      ),
      caption: linesCaption,
      foot: gt(
        'Load and format 100 messages with the CPU slowed 4 times, ms, by catalog size. Lower is better.'
      ),
      chart: {
        kind: 'lines',
        lines: firstLoad.lines,
        scale: 'log',
        ticks: [0.5, 1, 2, 5, 10, 20, 50, 100],
        showTick: (v) => upTo.format(v),
        named: ['icu', 'icu-fjs'],
      },
    },
  ];

  const chartProps = (
    c: Extract<State['chart'], { kind: 'lines' }>,
    active: boolean,
    i: number
  ) => ({
    lines: c.lines,
    sizes: SIZES,
    at: AT,
    xLabel: gt('Messages in the catalog'),
    scale: c.scale,
    ticks: c.ticks,
    showTick: c.showTick,
    showSize: (n: number) => compact.format(n),
    named: c.named,
    active,
    testId: `icu-benchmarks-chart-${i}`,
  });
  const others = (c: Extract<State['chart'], { kind: 'lines' }>) =>
    gt('{n} others it beats', {
      n: c.lines.length - c.named.length - 1,
    });

  return (
    <Ground
      {...(layout === 'tabs' ? rootProps : {})}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u25.webp'
      label={gt(
        'Formatting code size, server render and first page load of the message tree against ICU strings, FormatJS and Intlayer'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: BENCH_LINK, text: gt('message format benchmark') }]}
        />
      }
      palette={ICU_PALETTE}
      testId={layout === 'tabs' ? 'icu-benchmarks' : 'icu-benchmarks-columns'}
    >
      {layout === 'columns' ? (
        <>
          <div ref={seenRef} className='grid gap-x-6 gap-y-12 sm:grid-cols-3'>
            {states.map((s, i) => {
              const c = s.chart;
              return (
                <section
                  key={s.tab}
                  data-testid={`icu-benchmarks-column-${i}`}
                  className='row-span-3 grid grid-rows-subgrid gap-y-5'
                >
                  <Head state={s} size='column' />
                  {c.kind === 'bars' ? (
                    <ColumnBars chart={c} active={seen} />
                  ) : (
                    <LineChart
                      {...chartProps(c, seen, i)}
                      atLabel={whole.format(AT)}
                      compact={{ others: others(c) }}
                    />
                  )}
                  <p className='text-[13px] text-(--fig-muted)'>{s.foot}</p>
                </section>
              );
            })}
          </div>
          <p className='mt-8 text-[13px] text-(--fig-muted) sm:text-[14px]'>
            {gt(
              'Each chart shows every library the message tree beats. Lines run from 10 to 10,000 messages; the numbers above are at 1,000. App-like mix, 91% plain text, one locale, medians.'
            )}
          </p>
        </>
      ) : (
        <>
          <Picker
            items={states.map((s) => s.tab)}
            index={index}
            onPick={go}
            label={gt('Pick a benchmark')}
            testId='icu-benchmarks-claim'
          />
          <div className='mt-8 grid'>
            {states.map((s, i) => {
              const active = i === index;
              const c = s.chart;
              return (
                <section
                  key={s.tab}
                  aria-hidden={!active}
                  data-testid={`icu-benchmarks-state-${i}`}
                  className='col-start-1 row-start-1 transition-[opacity,translate] duration-300 motion-reduce:transition-none'
                  style={stacked(active, true)}
                >
                  <Head state={s} size='tab' />
                  <div className='mt-8 text-[13px] text-(--fig-muted) sm:text-[14px]'>
                    {s.unit}
                  </div>
                  {c.kind === 'bars' ? (
                    <RowBars chart={c} active={active} />
                  ) : (
                    <div className='mt-4'>
                      <LineChart
                        {...chartProps(c, active, i)}
                        atLabel={gt('{n} messages', { n: whole.format(AT) })}
                      />
                    </div>
                  )}
                  <p className='mt-6 text-[13px] text-(--fig-muted) sm:text-[14px]'>
                    {s.caption}
                  </p>
                </section>
              );
            })}
          </div>
        </>
      )}
    </Ground>
  );
}

function Head({ state, size }: { state: State; size: 'tab' | 'column' }) {
  const tab = size === 'tab';
  return (
    <div>
      <p
        className={
          tab ? 'flex flex-wrap items-baseline gap-x-4 gap-y-1' : 'grid gap-y-2'
        }
      >
        <span
          className={`leading-none font-medium tracking-[-0.03em] text-(--fig-accent-line) tabular-nums ${tab ? 'text-[48px] sm:text-[64px]' : 'text-[44px] sm:text-[40px]'}`}
        >
          {state.big}
        </span>
        <span
          className={`leading-tight font-medium tracking-[-0.01em] text-(--fig-ink) ${tab ? 'text-[22px] sm:text-[28px]' : 'text-[18px] sm:text-[17px]'}`}
        >
          {state.headline}
        </span>
      </p>
      <p
        className={`text-(--fig-muted) ${tab ? 'mt-3 text-[16px] sm:text-[17px]' : 'mt-2 text-[14px]'}`}
      >
        {state.sub}
      </p>
    </div>
  );
}

type Bars = Extract<State['chart'], { kind: 'bars' }>;

const GROW =
  'transition-[width,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

/** The share of a bar the message tree still ships, as a percentage. */
const keptOf = (c: Bars, r: Bars['rows'][number]) =>
  c.saved.id === r.id ? (c.saved.from / r.value) * 100 : 100;

function RowBars({ chart: c, active }: { chart: Bars; active: boolean }) {
  const max = Math.max(...c.rows.map((r) => r.value));
  return (
    <ol className='mt-2 border-t border-(--fig-hair)'>
      {c.rows.map((r, j) => {
        const ours = r.id === OURS;
        const width = (r.value / max) * 100;
        const kept = keptOf(c, r);
        return (
          <li
            key={r.id}
            className='grid h-12 grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] items-center gap-x-3 border-b border-(--fig-hair)/60 sm:h-14 sm:grid-cols-[11rem_minmax(0,1fr)_5rem]'
          >
            <span
              className={`truncate text-[14px] sm:text-[15px] ${ours ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
            >
              {NAMES[r.id]}
            </span>
            <span className='h-3'>
              <span
                className={`flex h-full ${GROW}`}
                style={{
                  width: active ? `${width}%` : '0%',
                  transitionDelay: `${j * 90}ms`,
                  transitionDuration: active ? undefined : '0ms',
                }}
              >
                <span
                  className={`block h-full [image-rendering:pixelated] ${ours ? 'bg-(--fig-accent)' : ''}`}
                  style={{
                    width: `${kept}%`,
                    backgroundImage: ours ? undefined : DITHER_MUTED,
                    backgroundSize: '4px 4px',
                  }}
                />
                {kept < 100 ? (
                  <span className='block h-full flex-1 border border-dashed border-(--fig-accent-line) bg-(--fig-accent-band)' />
                ) : null}
              </span>
            </span>
            <span
              className={`text-right font-mono text-[13px] tabular-nums sm:text-[14px] ${ours ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
            >
              {c.show(r.value)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The bars for a narrow column: name and value on one line, the bar under them. */
function ColumnBars({ chart: c, active }: { chart: Bars; active: boolean }) {
  const max = Math.max(...c.rows.map((r) => r.value));
  return (
    <ol className='grid content-start gap-y-4 self-start'>
      {c.rows.map((r, j) => {
        const ours = r.id === OURS;
        const kept = keptOf(c, r);
        return (
          <li key={r.id} className='grid gap-y-1.5'>
            <span className='flex items-baseline justify-between gap-x-3'>
              <span
                className={`truncate text-[14px] ${ours ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
              >
                {NAMES[r.id]}
              </span>
              <span
                className={`font-mono text-[13px] tabular-nums ${ours ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
              >
                {c.show(r.value)}
              </span>
            </span>
            <span className='h-3'>
              <span
                className={`flex h-full ${GROW}`}
                style={{
                  width: active ? `${(r.value / max) * 100}%` : '0%',
                  transitionDelay: `${j * 90}ms`,
                  transitionDuration: active ? undefined : '0ms',
                }}
              >
                <span
                  className={`block h-full [image-rendering:pixelated] ${ours ? 'bg-(--fig-accent)' : ''}`}
                  style={{
                    width: `${kept}%`,
                    backgroundImage: ours ? undefined : DITHER_MUTED,
                    backgroundSize: '4px 4px',
                  }}
                />
                {kept < 100 ? (
                  <span className='block h-full flex-1 border border-dashed border-(--fig-accent-line) bg-(--fig-accent-band)' />
                ) : null}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
