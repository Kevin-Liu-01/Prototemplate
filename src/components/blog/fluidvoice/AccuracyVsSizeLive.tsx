'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground, pct, Source } from '@/components/blog/figure/figure';
import { useTapSelection } from '@/components/blog/fluidvoice/useTapSelection';
import {
  MAKER_MARKS,
  MODEL_CARD_LINK,
} from '@/components/blog/fluidvoice/marks';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';

import type { AsrModel } from '@/components/blog/fluidvoice/benchmarks';

type Props = { models: readonly AsrModel[]; highlight: string };

const X_DOMAIN = [Math.log10(0.45), Math.log10(45)] as const;
const Y_DOMAIN = [5.5, 8.25] as const;
const X_TICKS = [0.6, 1, 2, 5, 10, 30];
const Y_TICKS = [6, 7, 8];

/** Where each label sits against its point, so neighbours at one size never collide. */
const PLACE: Record<string, { side: 'left' | 'right' | 'below'; dy?: number }> =
  {
    'Fluid Speech Pro': { side: 'below' },
    'NVIDIA Nemotron 3.5 Transcribe': { side: 'left' },
    'IBM Granite Speech 5.0': { side: 'right', dy: 9 },
    'Cohere Transcribe': { side: 'right', dy: -9 },
    'NVIDIA Parakeet TDT 0.6B v2': { side: 'right', dy: 7 },
    'NVIDIA Parakeet TDT 0.6B v3': { side: 'right', dy: -7 },
  };

const x = (params: number) =>
  ((Math.log10(params) - X_DOMAIN[0]) / (X_DOMAIN[1] - X_DOMAIN[0])) * 100;
const y = (wer: number) =>
  (1 - (wer - Y_DOMAIN[0]) / (Y_DOMAIN[1] - Y_DOMAIN[0])) * 100;

/** How far from a point, in CSS px, the pointer still picks it. */
const REACH = 32;

const TRANSLATE = {
  right: (dy = 0) => `14px calc(-50% ${dy < 0 ? '-' : '+'} ${Math.abs(dy)}px)`,
  left: (dy = 0) => `calc(-100% - 14px) calc(-50% ${dy < 0 ? '-' : '+'} ${Math.abs(dy)}px)`,
  below: (dy = 0) => `-24px ${14 + dy}px`,
};

export default function AccuracyVsSizeLive({ models, highlight }: Props) {
  const gt = useGT();
  const locale = useLocale();
  const [active, setActive, tapActive, activePointer] =
    useTapSelection<number>();
  const wer = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const size = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumSignificantDigits: 2,
  });
  // Points at one size sit a few pixels apart, so the pointer picks the nearest instead of whichever button is on top.
  const nearestAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const distance = (m: AsrModel) =>
      Math.hypot(
        (x(m.params) / 100) * box.width - (e.clientX - box.left),
        (y(m.average) / 100) * box.height - (e.clientY - box.top)
      );
    let nearest = 0;
    models.forEach((m, i) => {
      if (distance(m) < distance(models[nearest]!)) nearest = i;
    });
    return distance(models[nearest]!) <= REACH ? nearest : null;
  };
  const shown = models[active ?? models.findIndex((m) => m.name === highlight)];

  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u45.webp'
      label={gt(
        'Average word error rate against model size for open speech models'
      )}
      source={<Source label={gt('Source')} links={[MODEL_CARD_LINK]} />}
      palette={FLUIDVOICE_PALETTE}
      testId='accuracy-vs-size'
    >
      <div className='text-[22px] leading-tight font-medium tracking-[-0.02em] text-(--fig-ink) sm:text-[26px]'>
        {gt('Average word error rate, %')}
      </div>
      <div className='mt-1 text-[14px] text-(--fig-muted)'>
        {gt('Lower is better.')}
      </div>

      <div className='relative mt-8 h-[300px] pb-12 pl-10 sm:h-[380px]'>
        <div
          className='relative size-full'
          onPointerMove={(e) =>
            e.pointerType === 'mouse' && setActive(nearestAt(e))
          }
          onPointerDown={activePointer.onPointerDown}
          onPointerUp={(e) => tapActive(nearestAt(e))}
          onPointerCancel={() => {
            activePointer.onPointerCancel();
            setActive(null);
          }}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
        >
          {Y_TICKS.map((tick) => (
            <div
              key={tick}
              aria-hidden='true'
              className='absolute inset-x-0 border-t border-dashed border-(--fig-hair)/70'
              style={{ top: pct(y(tick)) }}
            >
              <span className='absolute -top-2.5 -left-10 w-8 text-right font-mono text-[12px] text-(--fig-gutter) tabular-nums'>
                {tick}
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
              className='absolute top-full mt-3 -translate-x-1/2 font-mono text-[12px] text-(--fig-gutter)'
              style={{ left: pct(x(tick)) }}
            >
              {size.format(tick * 1e9)}
            </span>
          ))}
          <span className='absolute top-full right-0 mt-9 text-[13px] text-(--fig-gutter)'>
            {gt('Parameters, log scale')}
          </span>

          {models.map((m, i) => {
            const ours = m.name === highlight;
            const on = i === active;
            const place = PLACE[m.name] ?? { side: 'right' as const };
            const Mark = m.maker ? MAKER_MARKS[m.maker] : null;
            return (
              <React.Fragment key={m.name}>
                <button
                  type='button'
                  aria-label={`${m.name}, ${size.format(m.params * 1e9)}, ${wer.format(m.average)}`}
                  onFocus={(e) =>
                    e.currentTarget.matches(':focus-visible') && setActive(i)
                  }
                  onBlur={() => setActive(null)}
                  className='pointer-events-none absolute grid size-7 -translate-1/2 place-items-center focus-visible:outline-2 focus-visible:outline-(--fig-ink)'
                  style={{ left: pct(x(m.params)), top: pct(y(m.average)) }}
                  data-testid={`accuracy-point-${i + 1}`}
                >
                  <span
                    className={`transition-colors duration-200 motion-reduce:transition-none ${
                      ours
                        ? 'size-[13px] bg-(--fig-accent)'
                        : `size-[9px] ${on ? 'bg-(--fig-accent-line)' : 'bg-(--fig-ink)'}`
                    }`}
                  />
                </button>
                <span
                  aria-hidden='true'
                  className={`pointer-events-none absolute flex w-max items-center gap-1.5 text-[13px] whitespace-nowrap transition-colors sm:text-[14px] ${ours || on ? '' : 'max-sm:hidden'} ${
                    ours
                      ? 'text-(--fig-accent-line)'
                      : on
                        ? 'text-(--fig-ink)'
                        : 'text-(--fig-muted)'
                  }`}
                  style={{
                    left: pct(x(m.params)),
                    top: pct(y(m.average)),
                    translate: TRANSLATE[place.side](place.dy),
                  }}
                >
                  {Mark ? <Mark variant='monochrome' size={12} /> : null}
                  {m.short}
                  {on || ours ? (
                    <span className='font-mono text-[12px] text-(--fig-muted) tabular-nums max-sm:hidden'>
                      {size.format(m.params * 1e9)} · {wer.format(m.average)}
                    </span>
                  ) : null}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      {shown ? (
        <div
          aria-hidden='true'
          className='mt-3 grid h-6 grid-cols-[minmax(0,1fr)_9rem] items-baseline gap-x-2 text-[14px] leading-6 text-(--fig-ink) sm:hidden'
        >
          <span className='truncate'>{shown.name}</span>
          <span className='text-right font-mono text-[12px] text-(--fig-muted) tabular-nums'>
            {size.format(shown.params * 1e9)} · {wer.format(shown.average)}
          </span>
        </div>
      ) : null}
    </Ground>
  );
}
