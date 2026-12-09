'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground, pct, Source } from '@/components/blog/figure/figure';
import { useTapSelection } from '@/components/blog/fluidvoice/useTapSelection';
import { DITHER } from '@/components/blog/fluidvoice/dither';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';
import { MODEL_CARD_LINK } from '@/components/blog/fluidvoice/marks';

import type {
  LanguageScores,
  LanguageTable,
} from '@/components/blog/fluidvoice/benchmarks';

type Props = { table: LanguageTable; average: LanguageScores };

const ROW = 26;
const X_MAX = 24;
const X_TICKS = [0, 5, 10, 15, 20];

const x = (wer: number) => (wer / X_MAX) * 100;

export default function FleursLanguagesLive({ table, average }: Props) {
  const rows = Object.entries(table);
  const gt = useGT();
  const locale = useLocale();
  const [picked, setPicked, tapPicked, pickedPointer] =
    useTapSelection<number>();
  const languages = new Intl.DisplayNames([locale], { type: 'language' });
  const name = (code: string) => languages.of(code) ?? code;
  const wer = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' });

  const shown = picked === null ? null : rows[picked]!;
  const readout = shown
    ? { label: name(shown[0]), values: shown[1] }
    : { label: gt('Average of all 24'), values: average };

  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u33.webp'
      label={gt(
        'Word error rate on FLEURS in 24 languages for Parakeet TDT 0.6B v3 and Fluid Speech Pro'
      )}
      source={<Source label={gt('Source')} links={[MODEL_CARD_LINK]} />}
      palette={FLUIDVOICE_PALETTE}
      testId='fleurs-languages'
    >
      {/* Every readout box has a fixed size, so changing the selection only changes text. */}
      <div aria-live='polite'>
        <div className='h-6 truncate text-[15px] leading-6 text-(--fig-muted)'>
          {readout.label}
        </div>
        <div className='mt-1 flex h-10 items-baseline gap-3 whitespace-nowrap tabular-nums sm:h-12'>
          <span className='w-[5ch] shrink-0 text-[22px] leading-none text-(--fig-muted) line-through decoration-(--fig-hair) sm:text-[26px]'>
            {wer.format(readout.values[0])}
          </span>
          <span className='w-[5ch] shrink-0 text-[36px] leading-none font-medium tracking-[-0.03em] text-(--fig-ink) sm:text-[48px]'>
            {wer.format(readout.values[1])}
          </span>
          <span className='min-w-0 flex-1 truncate text-[15px] leading-6 text-(--fig-accent-line)'>
            {gt('{n} fewer errors', {
              n: percent.format(readout.values[2] / 100),
            })}
          </span>
        </div>
      </div>
      <div className='mt-3'>
        <div className='flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-(--fig-muted)'>
          <span className='flex items-center gap-2'>
            <span aria-hidden='true' className='size-[9px] bg-(--fig-muted)' />
            Parakeet TDT 0.6B v3
          </span>
          <span className='flex items-center gap-2 text-(--fig-ink)'>
            <span aria-hidden='true' className='size-[9px] bg-(--fig-accent)' />
            Fluid Speech Pro
          </span>
        </div>
      </div>
      <div className='relative mt-6 grid grid-cols-[7rem_minmax(0,1fr)_2.75rem] gap-x-3 pb-8 sm:grid-cols-[9rem_minmax(0,1fr)_3rem]'>
        <div
          aria-hidden='true'
          className='pointer-events-none relative col-start-2 row-start-1'
        >
          {X_TICKS.map((tick) => (
            <div
              key={tick}
              className='absolute inset-y-0 border-l border-dashed border-(--fig-hair)'
              style={{ left: pct(x(tick)) }}
            >
              <span className='absolute top-full mt-2 -translate-x-1/2 font-mono text-[12px] text-(--fig-gutter)'>
                {tick}
              </span>
            </div>
          ))}
        </div>
        <ol
          onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(null)}
          className='relative col-[1/-1] row-start-1'
        >
          {rows.map(([code, [parakeet, fluid, fewer]], i) => (
            <li key={code} style={{ height: ROW }}>
              <button
                type='button'
                aria-pressed={picked === i}
                {...pickedPointer}
                onClick={() => tapPicked(i)}
                onPointerEnter={(e) =>
                  e.pointerType === 'mouse' && setPicked(i)
                }
                onFocus={(e) =>
                  e.currentTarget.matches(':focus-visible') && setPicked(i)
                }
                onBlur={() => setPicked(null)}
                className={`grid size-full cursor-pointer grid-cols-[7rem_minmax(0,1fr)_2.75rem] items-center gap-x-3 text-left focus-visible:outline-2 focus-visible:outline-(--fig-ink) sm:grid-cols-[9rem_minmax(0,1fr)_3rem] ${
                  picked === i
                    ? 'bg-(--fig-accent-band)'
                    : 'hover:bg-(--fig-hover)'
                }`}
                data-testid={`fleurs-row-${code}`}
              >
                <span
                  lang={locale}
                  className={`truncate pl-1 text-[14px] ${picked === i ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
                >
                  {name(code)}
                </span>
                <span className='relative h-full'>
                  <span
                    className='absolute top-1/2 h-[6px] -translate-y-1/2 [image-rendering:pixelated]'
                    style={{
                      left: pct(x(fluid)),
                      width: pct(x(parakeet) - x(fluid)),
                      backgroundImage: DITHER,
                      backgroundSize: '4px 4px',
                    }}
                  />
                  <span
                    className='absolute top-1/2 size-[9px] -translate-1/2 bg-(--fig-muted)'
                    style={{ left: pct(x(parakeet)) }}
                  />
                  <span
                    className='absolute top-1/2 size-[9px] -translate-1/2 bg-(--fig-accent)'
                    style={{ left: pct(x(fluid)) }}
                  />
                </span>
                <span className='pr-1 text-right font-mono text-[12px] text-(--fig-muted) tabular-nums'>
                  {percent.format(fewer / 100)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Ground>
  );
}
