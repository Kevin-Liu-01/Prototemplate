'use client';

import React, { useState } from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { CODE, Ground, Panel, Source } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { MDN_INTL } from '@/components/blog/icu-strings/links';
import { LOCALES, MESSAGES } from '@/components/blog/icu-strings/plural';
import {
  CodeBody,
  lineY,
  boxStyle,
  Threaded,
} from '@/components/blog/icu-strings/threads';

import type { CodeLine } from '@/components/blog/icu-strings/threads';
import type { Locale } from '@/components/blog/icu-strings/plural';

const COUNTS = [1, 2, 5, 21, 1.5];
const TOTALS = [12.5, 1234.5];
const CURRENCIES = ['EUR', 'USD'];
/** The most lines the message takes in any locale: Russian's four branches, the opening and the closing line. */
const MESSAGE_ROWS = 6;
const FADE = 'transition-colors duration-300 motion-reduce:transition-none';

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

/** One line of the values plate: the variable's name, then its options as buttons, the picked one in ink. */
function Choice<T extends string | number>({
  name,
  options,
  value,
  boxed,
  onPick,
  testId,
}: {
  name: string;
  options: readonly T[];
  value: T;
  boxed?: boolean;
  onPick: (v: T) => void;
  testId: string;
}) {
  return (
    <div role='group' aria-label={name} className='flex gap-x-3 whitespace-pre'>
      <span className='w-[9ch] shrink-0 text-(--fig-muted)'>{name}</span>
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type='button'
            aria-pressed={on}
            onClick={() => onPick(o)}
            className={`cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) ${FADE} ${on ? 'text-(--fig-ink)' : 'text-(--fig-gutter) hover:text-(--fig-ink)'}`}
            style={boxed ? boxStyle(on) : undefined}
            data-testid={`${testId}-${o}`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** One plural message rendered by hand: the values, the branch they pick, the three Intl calls, and the sentence, joined by one thread. */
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
  const keys = Object.keys(branches) as (keyof typeof branches)[];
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

  const message: CodeLine[] = [
    { segs: [{ text: '{count, plural,' }] },
    ...keys.map((k) => {
      const text = `${k} {${branches[k]}}`;
      return {
        band: k === chosen,
        segs: [
          { text: '  ' },
          k === chosen ? { text, box: true } : { text, tone: 'muted' as const },
        ],
      };
    }),
    { segs: [{ text: `}${rest}{total, number, currency}` }] },
  ];
  const result = (text: string, boxed = false) => (
    <span
      lang={locale}
      className='shrink-0 rounded-md text-(--fig-accent-line)'
      style={boxed ? boxStyle(true) : undefined}
    >
      {text}
    </span>
  );
  const calls: CodeLine[] = [
    { segs: [{ text: `new Intl.PluralRules("${locale}")` }] },
    { segs: [{ text: `  .select(${count})` }], aside: result(category, true) },
    { segs: [{ text: `new Intl.NumberFormat("${locale}")` }] },
    { segs: [{ text: `  .format(${count})` }], aside: result(countText) },
    { segs: [{ text: `new Intl.NumberFormat("${locale}", {` }] },
    { segs: [{ text: '  style: "currency",' }] },
    { segs: [{ text: `  currency: "${currency}",` }] },
    { segs: [{ text: `}).format(${total})` }], aside: result(totalText) },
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
      <Threaded
        on
        rows={[
          {
            key: 'values',
            marks: [lineY(1)],
            lit: 0,
            children: (
              <Panel title={gt('values')}>
                <div className={`overflow-x-auto px-4 py-3 ${CODE}`}>
                  <Choice
                    name='locale'
                    options={LOCALES}
                    value={locale}
                    onPick={(v) => pick({ locale: v })}
                    testId='plural-trace-locale'
                  />
                  <Choice
                    name='count'
                    options={COUNTS}
                    value={count}
                    boxed
                    onPick={(v) => pick({ count: v })}
                    testId='plural-trace-count'
                  />
                  <Choice
                    name='total'
                    options={TOTALS}
                    value={total}
                    onPick={(v) => pick({ total: v })}
                    testId='plural-trace-total'
                  />
                  <Choice
                    name='currency'
                    options={CURRENCIES}
                    value={currency}
                    onPick={(v) => pick({ currency: v })}
                    testId='plural-trace-currency'
                  />
                </div>
              </Panel>
            ),
          },
          {
            key: 'message',
            marks: keys.map((_, i) => lineY(i + 1)),
            lit: keys.indexOf(chosen),
            children: (
              <Panel title={gt('message, {locale}', { locale })}>
                <CodeBody
                  lines={message}
                  lit
                  rows={MESSAGE_ROWS}
                  lang={locale}
                />
              </Panel>
            ),
          },
          {
            key: 'intl',
            marks: [lineY(1)],
            lit: 0,
            children: (
              <Panel title='Intl'>
                <CodeBody lines={calls} lit />
              </Panel>
            ),
          },
          {
            key: 'sentence',
            marks: ['18px'],
            lit: 0,
            children: (
              <div
                lang={locale}
                aria-live='polite'
                className='min-h-[4.5rem] text-[22px] leading-9 text-(--fig-ink) sm:text-[26px]'
              >
                {before}
                <span className='rounded-md' style={boxStyle(true)}>
                  {countText}
                </span>
                {after}
                {rest}
                {totalText}
              </div>
            ),
          },
        ]}
      />
      <p className='mt-6 text-[14px] text-(--fig-muted) sm:text-[15px]'>
        {gt(
          'Intl.PluralRules picks the {category} branch, Intl.NumberFormat writes the count, and Intl.NumberFormat with a currency writes the total.',
          { category: chosen }
        )}
      </p>
    </Ground>
  );
}
