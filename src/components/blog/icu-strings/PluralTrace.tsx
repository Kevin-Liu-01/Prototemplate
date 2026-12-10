'use client';

import React, { useState } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { MDN_INTL } from '@/components/blog/icu-strings/links';
import { LOCALES, MESSAGES } from '@/components/blog/icu-strings/plural';

import type { Locale } from '@/components/blog/icu-strings/plural';

const COUNTS = [1, 2, 5, 21, 1.5];
const TOTALS = [12.5, 1234.5];
const CURRENCIES = ['EUR', 'USD'];

type Pick = { locale: Locale; count: number; total: number; currency: string };

/** What the figure plays on its own: every Russian plural category, then English. */
const SCRIPT: Pick[] = [
  { locale: 'ru', count: 21, total: 12.5, currency: 'EUR' },
  { locale: 'ru', count: 2, total: 1234.5, currency: 'EUR' },
  { locale: 'ru', count: 5, total: 12.5, currency: 'USD' },
  { locale: 'ru', count: 1.5, total: 1234.5, currency: 'USD' },
  { locale: 'en', count: 1, total: 12.5, currency: 'USD' },
  { locale: 'en', count: 5, total: 1234.5, currency: 'EUR' },
];

function Choice<T extends string | number>({
  label,
  options,
  value,
  onPick,
  testId,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
  testId: string;
}) {
  return (
    <div role='group' aria-label={label} className='flex items-baseline gap-3'>
      <span className='w-16 shrink-0 text-[13px] text-(--fig-gutter)'>
        {label}
      </span>
      <div className='flex flex-wrap gap-x-3 gap-y-1'>
        {options.map((o) => (
          <button
            key={o}
            type='button'
            aria-pressed={o === value}
            onClick={() => onPick(o)}
            className={`-mb-px cursor-pointer border-b-2 pb-0.5 font-mono text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${o === value ? 'border-(--fig-accent-line) text-(--fig-ink)' : 'border-transparent text-(--fig-muted) hover:text-(--fig-ink)'}`}
            data-testid={`${testId}-${o}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One plural message rendered by hand: the three Intl calls a library makes, and the sentence they build. */
export default function PluralTrace() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(SCRIPT.length, 3200);
  // A reader's pick holds for the step it was made in; the next step of the script replaces it.
  const [picked, setPicked] = useState<{ at: number; pick: Pick } | null>(null);
  const current = picked?.at === index ? picked.pick : SCRIPT[index]!;
  const { locale, count, total, currency } = current;
  const pick = (change: Partial<Pick>) => {
    setPicked({ at: index, pick: { ...current, ...change } });
    go(index);
  };

  const { branches, rest } = MESSAGES[locale];
  const category = new Intl.PluralRules(locale).select(count);
  const chosen = (
    category in branches ? category : 'other'
  ) as keyof typeof branches;
  const [before, after] = branches[chosen].split('#');
  const countText = new Intl.NumberFormat(locale).format(count);
  const totalText = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(total);

  const steps = [
    {
      n: 1,
      question: gt('Which plural category is {count}?', {
        count: String(count),
      }),
      call: `new Intl.PluralRules("${locale}").select(${count})`,
      result: category,
    },
    {
      n: 2,
      question: gt('How is the count written?'),
      call: `new Intl.NumberFormat("${locale}").format(${count})`,
      result: countText,
    },
    {
      n: 3,
      question: gt('How is the total written?'),
      call: `new Intl.NumberFormat("${locale}", { style: "currency", currency: "${currency}" }).format(${total})`,
      result: totalText,
    },
  ];

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u27.webp'
      label={gt(
        'One plural message traced through the three Intl calls that render it'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: MDN_INTL, text: 'Intl, MDN' }]}
        />
      }
      palette={ICU_PALETTE}
      testId='plural-trace'
    >
      <div className='grid gap-2'>
        <Choice
          label={gt('Locale')}
          options={LOCALES}
          value={locale}
          onPick={(v) => pick({ locale: v })}
          testId='plural-trace-locale'
        />
        <Choice
          label={gt('Count')}
          options={COUNTS}
          value={count}
          onPick={(v) => pick({ count: v })}
          testId='plural-trace-count'
        />
        <Choice
          label={gt('Total')}
          options={TOTALS}
          value={total}
          onPick={(v) => pick({ total: v })}
          testId='plural-trace-total'
        />
        <Choice
          label={gt('Currency')}
          options={CURRENCIES}
          value={currency}
          onPick={(v) => pick({ currency: v })}
          testId='plural-trace-currency'
        />
      </div>

      <div className='mt-6 border-t border-(--fig-hair) pt-4'>
        <div className='text-[12px] text-(--fig-gutter)'>
          {gt('The message')}
        </div>
        <code className='mt-1 block min-h-28 font-mono text-[13px] leading-6 break-words text-(--fig-muted) sm:min-h-[4.5rem]'>
          {'{count, plural, '}
          {Object.entries(branches).map(([key, text], i) => (
            <React.Fragment key={key}>
              {i ? ' ' : ''}
              <span
                className={`transition-colors duration-300 motion-reduce:transition-none ${key === chosen ? 'bg-(--fig-accent-band-strong) text-(--fig-ink)' : ''}`}
              >{`${key} {${text}}`}</span>
            </React.Fragment>
          ))}
          {`}${rest}{total, number, currency}`}
        </code>
      </div>

      <ol className='mt-4 grid'>
        {steps.map((s) => (
          <li
            key={s.n}
            className='grid grid-cols-[1.25rem_minmax(0,1fr)_minmax(0,9rem)] items-start gap-x-3 border-t border-(--fig-hair) py-3 sm:grid-cols-[1.5rem_minmax(0,1fr)_12rem]'
          >
            <span className='font-mono text-[12px] text-(--fig-gutter) tabular-nums'>
              {s.n}
            </span>
            <div className='grid min-w-0 gap-1'>
              <span className='text-[14px] text-(--fig-ink)'>{s.question}</span>
              <code className='font-mono text-[12px] leading-5 break-words text-(--fig-gutter)'>
                {s.call}
              </code>
            </div>
            <span
              lang={locale}
              className='truncate text-right font-mono text-[15px] text-(--fig-accent-line)'
            >
              {s.result}
            </span>
          </li>
        ))}
      </ol>

      <div className='mt-2 border-t border-(--fig-hair) pt-4'>
        <div className='text-[12px] text-(--fig-gutter)'>
          {gt('Picks the {category} branch and fills it in', {
            category: chosen,
          })}
        </div>
        <div
          lang={locale}
          aria-live='polite'
          className='mt-1 min-h-[4.5rem] text-[22px] leading-9 text-(--fig-ink) sm:text-[26px]'
        >
          {before}
          <span className='underline decoration-(--fig-accent-line) underline-offset-[6px]'>
            {countText}
          </span>
          {after}
          {rest}
          <span className='underline decoration-(--fig-muted) decoration-dotted underline-offset-[6px]'>
            {totalText}
          </span>
        </div>
      </div>
    </Ground>
  );
}
