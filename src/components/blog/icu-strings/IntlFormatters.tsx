'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { intlRows } from '@/components/blog/icu-strings/intl';
import { MDN_INTL } from '@/components/blog/icu-strings/links';

/** Three branches from a formatter to its outputs, in the connector's 100 by 100 box. */
const BRANCHES = [16.7, 50, 83.3].map(
  (to) => `M0,50 C45,50 55,${to} 100,${to}`
);

/** The five Intl formatters a message library calls, each answering one question in three locales. */
export default function IntlFormatters() {
  const gt = useGT();
  const questions: Record<string, string> = {
    'Intl.NumberFormat': gt('How is this number written?'),
    'Intl.PluralRules': gt('Which plural category is this number in?'),
    'Intl.DateTimeFormat': gt('How is this date written?'),
    'Intl.Locale': gt('What does this locale tag leave out?'),
    'Intl.Segmenter': gt('Where does one word end and the next begin?'),
  };
  const rows = intlRows();

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u17.webp'
      label={gt(
        'Five Intl formatters, each answering one question in three locales'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: MDN_INTL, text: 'Intl, MDN' }]}
        />
      }
      palette={ICU_PALETTE}
      testId='intl-formatters'
    >
      <ol className='grid'>
        {rows.map((f, i) => (
          <li
            key={f.name}
            className={`grid gap-4 py-6 sm:grid-cols-[minmax(0,15rem)_56px_minmax(0,1fr)] sm:gap-0 ${i > 0 ? 'border-t border-(--fig-hair)' : ''} ${i === 0 ? 'pt-0' : ''} ${i === rows.length - 1 ? 'pb-0' : ''}`}
          >
            <div className='flex flex-col justify-center gap-1.5'>
              <span className='font-mono text-[14px] text-(--fig-ink)'>
                {f.name}
              </span>
              <span className='font-mono text-[12px] text-(--fig-gutter)'>
                {f.call}
              </span>
              <span className='text-[14px] leading-snug text-(--fig-muted)'>
                {questions[f.name]}
              </span>
            </div>
            <svg
              aria-hidden='true'
              viewBox='0 0 100 100'
              preserveAspectRatio='none'
              className='hidden size-full overflow-visible sm:block'
            >
              {BRANCHES.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill='none'
                  stroke='var(--fig-accent-line)'
                  strokeWidth='1.5'
                  vectorEffect='non-scaling-stroke'
                />
              ))}
            </svg>
            <ul className='grid gap-2 border-l border-(--fig-accent-line) pl-4 sm:grid-rows-3 sm:gap-0 sm:border-0 sm:pl-4'>
              {f.branches.map((b) => (
                <li
                  key={b.locale}
                  className='flex min-w-0 items-baseline gap-3'
                >
                  <span className='w-12 shrink-0 font-mono text-[12px] text-(--fig-gutter)'>
                    {b.locale}
                  </span>
                  {b.input ? <span className='sr-only'>{b.input}</span> : null}
                  <span
                    lang={b.locale}
                    className='min-w-0 truncate text-[17px] text-(--fig-ink) sm:text-[19px]'
                  >
                    {b.output}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
