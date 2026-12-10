'use client';

import React, { useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { DITHER_MUTED } from '@/components/blog/figure/dither';
import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import Picker from '@/components/blog/figure/Picker';
import { BENCH } from '@/components/blog/icu-strings/bench';
import { BENCH_LINK } from '@/components/blog/icu-strings/links';

type Row = (typeof BENCH)['app'][number];
type FormatId = Row['id'];
type Metric = 'runtimeGzip' | 'firstLoadMs' | 'serverPerMs';

const OURS: FormatId = 'tree';
const ROW = 30;
const MOVE =
  'transition-[translate,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

/** Each format by the library that ships it; gt is General Translation's open-source library. */
const NAMES: Record<FormatId, string> = {
  tree: 'gt, message tree',
  icu: 'gt, ICU string',
  'icu-fjs': 'FormatJS',
  'fjs-ast': 'FormatJS, precompiled',
  lingui: 'Lingui',
  minify: 'next-intl',
  paraglide: 'Paraglide JS',
  intlayer: 'Intlayer',
};

export default function IcuBenchmarks() {
  const gt = useGT();
  const locale = useLocale();
  const mixes = [gt('App-like messages'), gt('Rich messages')];
  const [mix, setMix] = useState(0);
  const rows = BENCH[mix === 0 ? 'app' : 'rich'];
  const value = (id: FormatId, metric: Metric) =>
    rows.find((r) => r.id === id)![metric];

  const kb = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const ms = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const ratio = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });

  const panels: {
    metric: Metric;
    title: string;
    note: string;
    claim: string;
    show: (v: number) => string;
  }[] = [
    {
      metric: 'runtimeGzip',
      title: gt('Formatting code, kB after gzip'),
      note: gt('The library code that turns a message into text.'),
      claim: gt("{pct} less than gt's ICU string, {kb} kB saved", {
        pct: percent.format(
          1 - value(OURS, 'runtimeGzip') / value('icu', 'runtimeGzip')
        ),
        kb: kb.format(
          (value('icu', 'runtimeGzip') - value(OURS, 'runtimeGzip')) / 1000
        ),
      }),
      show: (v) => kb.format(v / 1000),
    },
    {
      metric: 'firstLoadMs',
      title: gt('First page load, ms'),
      note: gt(
        'Chromium with the CPU slowed 4 times: load the messages and format the 100 a page shows.'
      ),
      claim: gt(
        "{pct} faster than gt's ICU string, {x}× faster than FormatJS",
        {
          pct: percent.format(
            1 - value(OURS, 'firstLoadMs') / value('icu', 'firstLoadMs')
          ),
          x: ratio.format(
            value('icu-fjs', 'firstLoadMs') / value(OURS, 'firstLoadMs')
          ),
        }
      ),
      show: (v) => ms.format(v),
    },
    {
      metric: 'serverPerMs',
      title: gt('Server render, messages per ms'),
      note: gt(
        'How many messages a warm Node server formats each millisecond.'
      ),
      claim: gt("{x}× gt's ICU string, {y}× Intlayer", {
        x: ratio.format(
          value(OURS, 'serverPerMs') / value('icu', 'serverPerMs')
        ),
        y: ratio.format(
          value(OURS, 'serverPerMs') / value('intlayer', 'serverPerMs')
        ),
      }),
      show: (v) => whole.format(v),
    },
  ];

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u25.webp'
      label={gt(
        'Formatting code size, first page load and server render for eight message formats, ranked'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: BENCH_LINK, text: gt('message format benchmark') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='icu-benchmarks'
    >
      <Picker
        items={mixes}
        index={mix}
        onPick={setMix}
        label={gt('Pick a message mix')}
        testId='icu-benchmarks-mix'
      />
      <div className='mt-2 h-10 text-[13px] leading-5 text-(--fig-muted)'>
        {mix === 0
          ? gt(
              'Like a real app: 91% of messages are plain text. 1,000 messages, one locale.'
            )
          : gt(
              'Every message has a variable, a plural, a select, a number or a date. 1,000 messages, one locale.'
            )}
      </div>

      <div className='mt-6 grid gap-10'>
        {panels.map(({ metric, title, note, claim, show }) => {
          const order = [...rows].sort((a, b) => b[metric] - a[metric]);
          const rank = new Map(order.map((r, i) => [r.id, i]));
          const max = order[0]![metric];
          return (
            <section key={metric} data-testid={`icu-benchmarks-${metric}`}>
              <h3 className='text-[18px] leading-tight font-medium tracking-[-0.01em] text-(--fig-ink) sm:text-[20px]'>
                {title}
              </h3>
              <div className='mt-1 truncate text-[13px] text-(--fig-muted)'>
                {note}
              </div>
              <div className='mt-1 h-5 truncate text-[14px] leading-5 text-(--fig-accent-line)'>
                {claim}
              </div>
              <ol className='sr-only'>
                {order.map((r) => (
                  <li key={r.id}>
                    {NAMES[r.id]}: {show(r[metric])}
                  </li>
                ))}
              </ol>
              <ol
                aria-hidden='true'
                className='relative mt-3'
                style={{ height: rows.length * ROW }}
              >
                {rows.map((r) => {
                  const ours = r.id === OURS;
                  return (
                    <li
                      key={r.id}
                      className={`absolute inset-x-0 top-0 grid grid-cols-[8.5rem_minmax(0,1fr)_4rem] items-center gap-x-3 sm:grid-cols-[11rem_minmax(0,1fr)_4.5rem] ${MOVE}`}
                      style={{
                        height: ROW,
                        translate: `0 ${rank.get(r.id)! * ROW}px`,
                      }}
                    >
                      <span
                        className={`truncate text-[13px] sm:text-[14px] ${ours ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
                      >
                        {NAMES[r.id]}
                      </span>
                      <span className='h-2'>
                        <span
                          className={`block h-full [image-rendering:pixelated] ${MOVE} ${ours ? 'bg-(--fig-accent)' : ''}`}
                          style={{
                            width: `${(r[metric] / max) * 100}%`,
                            backgroundImage: ours ? undefined : DITHER_MUTED,
                            backgroundSize: '4px 4px',
                          }}
                        />
                      </span>
                      <span
                        className={`text-right font-mono text-[12px] tabular-nums sm:text-[13px] ${ours ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
                      >
                        {show(r[metric])}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </Ground>
  );
}
