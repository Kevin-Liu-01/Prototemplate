'use client';

import React, { useRef, useState } from 'react';
import { useGT, useLocale } from 'gt-next';

import { useMountEffect } from '@/lib/use-mount-effect';

import { Github } from '@/components/blog/fluidvoice/social';
import { DITHER_MUTED } from '@/components/blog/figure/dither';
import { FIG_X, Ground, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import Retype from '@/components/blog/figure/Retype';
import useStepper from '@/components/blog/figure/useStepper';
import { AT, CLAIMS, NAMES, SIZES } from '@/components/blog/icu-strings/claims';
import LineChart from '@/components/blog/icu-strings/LineChart';
import { BENCH_CODE, BENCH_DATA } from '@/components/blog/icu-strings/links';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';

import type { Bar, FormatId, Line } from '@/components/blog/icu-strings/claims';

type State = {
  tab: string;
  big: string;
  headline: string;
  unit: string;
  /** What the chart measures, as one sentence under it in the side-by-side layout. */
  foot: string;
  /** Bars at AT messages, drawn in place of the line chart. */
  bars?: readonly Bar[];
  chart?: Chart;
};

type Chart = {
  lines: readonly Line[];
  scale: 'linear' | 'log';
  ticks: readonly number[];
  showTick: (v: number) => string;
  named: readonly FormatId[];
};

const GROW =
  'transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

type Layout = 'tabs' | 'columns';

const LINK =
  'inline-flex items-center gap-1.5 leading-none underline decoration-(--fig-hair) underline-offset-4 hover:text-(--fig-ink) hover:decoration-(--fig-muted)';

/** The benchmark claims: one at a time under tabs, or side by side with `layout='columns'`. */
export default function IcuBenchmarks({
  layout = 'tabs',
}: {
  layout?: Layout;
}) {
  const t = useGT();
  const locale = useLocale();
  const { index, go, rootProps } = useStepper(3, 5000);
  const seenRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [hotBar, setHotBar] = useState<FormatId | null>(null);
  useMountEffect(() => {
    if (layout !== 'columns' || !seenRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -30% 0px' }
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
  const times = (x: number) => t`${{ x: fixed(1).format(x) }}×`;
  const compact = new Intl.NumberFormat(locale, { notation: 'compact' });
  const upTo = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

  const { code, server, client } = CLAIMS;
  const states: State[] = [
    {
      tab: t`Browser`,
      big: times(client.times),
      headline: t`faster formatting in the browser`,
      unit: t`How many nanoseconds the browser takes to format one message once everything is loaded and cached, lower is better.`,
      foot: t`How many nanoseconds the browser takes to format one message once everything is loaded and cached, lower is better.`,
      bars: client.bars,
    },
    {
      tab: t`Server`,
      big: times(server.times),
      headline: t`faster on the server`,
      unit: t`How many nanoseconds a warmed-up Node.js server takes to format one message across the entire catalog, lower is better.`,
      foot: t`How many nanoseconds a warmed-up Node.js server takes to format one message across the entire catalog, lower is better.`,
      bars: server.bars,
    },
    {
      tab: t`Bundle`,
      big: percent.format(code.less),
      headline: t`less formatting code shipped to the client`,
      unit: t`How many gzipped kilobytes it takes to store the same set of translated messages in each format + the JavaScript code shipped to the client, lower is better.`,
      foot: t`How many gzipped kilobytes it takes to store the same set of translated messages in each format + the JavaScript code shipped to the client, lower is better.`,
      chart: {
        lines: code.lines,
        scale: 'log',
        ticks: [2000, 5000, 10000, 25000, 50000, 100000, 250000],
        showTick: (v) => upTo.format(v / 1000),
        named: ['icu'],
      },
    },
  ];

  const chartProps = (s: State, c: Chart, active: boolean, i: number) => ({
    lines: c.lines,
    sizes: SIZES,
    at: AT,
    xLabel: t`Messages in the catalog`,
    plotLabel: s.unit,
    scale: c.scale,
    ticks: c.ticks,
    showTick: c.showTick,
    showSize: (n: number) => compact.format(n),
    named: c.named,
    active,
    testId: `icu-benchmarks-chart-${i}`,
  });
  /** Bar `id` against the message tree, which takes the unit line's place while that bar is hovered. */
  const compare = (s: State, id: string | null) => {
    const tree = s.bars?.find((b) => b.id === 'tree');
    const other = s.bars?.find((b) => b.id === id && b.id !== 'tree');
    if (!tree || !other) return null;
    return t`Message tree: ${{ x: times(other.value / tree.value) }} faster than ${{ name: NAMES[other.id] }}`;
  };
  /** Every line the caption can show, so its slot keeps the tallest one's height. */
  const captions = (s: State) => [
    s.unit,
    ...(s.bars ?? []).flatMap((b) => compare(s, b.id) ?? []),
  ];
  const others = (c: Chart) =>
    t`${{ n: c.lines.length - c.named.length - 1 }} others it beats`;

  return (
    <Ground
      {...(layout === 'tabs' ? rootProps : {})}
      ground='/static/blogs/typescript-native-icu/grounds/u25.webp'
      label={t`Browser formatting, server render, and formatting code size of the message tree against ICU strings and other libraries`}
      palette={ICU_PALETTE}
      testId={layout === 'tabs' ? 'icu-benchmarks' : 'icu-benchmarks-columns'}
      source={
        <div
          className={`relative grid gap-2 bg-(--fig-ground) py-4 text-[12px] leading-relaxed text-(--fig-muted) sm:text-[13px] ${FIG_X}`}
        >
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <a
              href={BENCH_CODE}
              target='_blank'
              rel='noreferrer'
              className={LINK}
            >
              <Github
                aria-hidden='true'
                className='size-3.5 shrink-0 fill-current'
              />
              {t`Benchmark code`}
            </a>
            <span aria-hidden='true' className='text-(--fig-hair)'>
              |
            </span>
            <a
              href={BENCH_DATA}
              target='_blank'
              rel='noreferrer'
              className={LINK}
            >
              {t`Raw results`}
            </a>
          </div>
        </div>
      }
    >
      {layout === 'columns' ? (
        <>
          <div ref={seenRef} className='grid gap-x-6 gap-y-12 sm:grid-cols-2'>
            {states.map((s, i) => {
              const c = s.chart;
              return (
                <section
                  key={s.tab}
                  data-testid={`icu-benchmarks-column-${i}`}
                  className='row-span-3 grid grid-rows-subgrid gap-y-5'
                >
                  <Head state={s} size='column' />
                  {c ? (
                    <LineChart
                      {...chartProps(s, c, seen, i)}
                      atLabel={(n) => whole.format(n)}
                      compact={{ others: others(c) }}
                    />
                  ) : (
                    <Bars
                      bars={s.bars ?? []}
                      active={seen}
                      show={(v) => t`${{ n: whole.format(v) }} ns`}
                      compact
                    />
                  )}
                  <p className='text-[13px] text-(--fig-muted)'>{s.foot}</p>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <Picker
            items={states.map((s) => s.tab)}
            index={index}
            onPick={go}
            label={t`Pick a benchmark`}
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
                  <Retype
                    text={compare(s, active ? hotBar : null) ?? s.unit}
                    sizes={captions(s)}
                    className='mt-8 w-full text-[13px] leading-snug text-(--fig-muted) sm:text-[14px]'
                  />
                  <div className={c ? 'mt-7' : 'mt-4'}>
                    {c ? (
                      <LineChart
                        {...chartProps(s, c, active, i)}
                        atLabel={(n) => t`${{ n: whole.format(n) }} messages`}
                      />
                    ) : (
                      <Bars
                        bars={s.bars ?? []}
                        active={active}
                        show={(v) => t`${{ n: whole.format(v) }} ns`}
                        hot={active ? hotBar : null}
                        onHot={setHotBar}
                      />
                    )}
                  </div>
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
    </div>
  );
}

/** Horizontal bars on one scale: the message tree in the accent, gt's ICU strings in ink, the rest muted; `compact` puts each name above its bar. */
function Bars({
  bars,
  active,
  show,
  compact = false,
  hot = null,
  onHot,
}: {
  bars: readonly Bar[];
  active: boolean;
  show: (v: number) => string;
  compact?: boolean;
  /** The bar under the pointer or focus; the rest fade back. */
  hot?: FormatId | null;
  onHot?: (id: FormatId | null) => void;
}) {
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <ol className='border-t border-(--fig-hair)'>
      {bars.map((b, j) => {
        const ours = b.id === 'tree';
        const lit = !ours && hot === b.id;
        const tone =
          ours || lit
            ? 'text-(--fig-accent-line)'
            : b.id === 'icu'
              ? 'text-(--fig-ink)'
              : 'text-(--fig-muted)';
        return (
          <li
            key={b.id}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onHot?.(b.id)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && onHot?.(null)}
            onPointerUp={(e) => e.pointerType !== 'mouse' && onHot?.(b.id)}
            style={{
              opacity: hot && hot !== b.id && b.id !== 'tree' ? 0.35 : 1,
            }}
            className={`grid items-center border-b border-(--fig-hair)/60 transition-opacity duration-200 ${compact ? 'grid-cols-[minmax(0,1fr)_3.5rem] gap-x-2 gap-y-1 py-2' : 'h-12 grid-cols-[7.5rem_minmax(0,1fr)_4rem] gap-x-3 sm:grid-cols-[11rem_minmax(0,1fr)_4.5rem]'}`}
          >
            <button
              type='button'
              tabIndex={active && onHot ? 0 : -1}
              onFocus={() => onHot?.(b.id)}
              onBlur={() => onHot?.(null)}
              className={`text-left leading-tight ${compact ? 'col-span-2 text-[13px]' : 'text-[14px] sm:text-[15px]'} ${tone}`}
            >
              {NAMES[b.id]}
            </button>
            <span className='h-4'>
              <span
                className={`block h-full [image-rendering:pixelated] ${GROW} ${ours ? 'bg-(--fig-accent)' : lit ? 'bg-(--fig-accent-line)' : b.id === 'icu' ? 'bg-(--fig-ink)' : ''}`}
                style={{
                  width: active ? `${(b.value / max) * 100}%` : '0%',
                  backgroundImage:
                    ours || lit || b.id === 'icu' ? undefined : DITHER_MUTED,
                  backgroundSize: '4px 4px',
                  transitionDelay: `${j * 90}ms`,
                  transitionDuration: active ? undefined : '0ms',
                }}
              />
            </span>
            <span
              className={`text-right font-mono text-[13px] tabular-nums ${compact ? '' : 'sm:text-[14px]'} ${tone}`}
            >
              {show(b.value)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
