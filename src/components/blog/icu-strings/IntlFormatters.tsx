'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import {
  INTL_LOCALES,
  intlByLocale,
} from '@/components/blog/icu-strings/intl-locales';
import { MDN_INTL } from '@/components/blog/icu-strings/links';

const FADE = 'transition-opacity duration-300 motion-reduce:transition-none';

/** The five Intl formatters a message library calls, each answering one question; the locale steps on its own. */
export default function IntlFormatters() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(INTL_LOCALES.length, 2800);
  const questions: Record<string, string> = {
    'Intl.NumberFormat': gt('How is this number written?'),
    'Intl.PluralRules': gt('Which plural category is this number in?'),
    'Intl.DateTimeFormat': gt('How is this date written?'),
    'Intl.Locale': gt('What does this locale tag leave out?'),
    'Intl.Segmenter': gt('Where does one word end and the next begin?'),
  };
  const rows = intlByLocale();

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u17.webp'
      label={gt(
        'Five Intl formatters, each answering one question in a locale'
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
      <Picker
        items={INTL_LOCALES.map((l) => (
          <span key={l} className='font-mono'>
            {l}
          </span>
        ))}
        index={index}
        onPick={go}
        label={gt('Locale')}
        testId='intl-formatters-locale'
      />
      <ol className='mt-2 grid'>
        {rows.map((f, i) => (
          <li
            key={f.name}
            className={`grid gap-3 py-5 sm:grid-cols-[minmax(0,17rem)_48px_minmax(0,1fr)] sm:gap-0 ${i > 0 ? 'border-t border-(--fig-hair)' : ''} ${i === rows.length - 1 ? 'pb-0' : ''}`}
          >
            <div className='flex flex-col justify-center gap-1'>
              <span className='font-mono text-[15px] text-(--fig-ink)'>
                {f.name}
              </span>
              <span className='font-mono text-[14px] text-(--fig-gutter)'>
                {f.call}
              </span>
              <span className='text-[14px] leading-snug text-(--fig-muted)'>
                {questions[f.name]}
              </span>
            </div>
            <svg
              aria-hidden='true'
              viewBox='0 0 48 10'
              className='hidden w-full self-center overflow-visible sm:block'
            >
              <path
                d='M4,5 H40 M35,1 L40,5 L35,9'
                fill='none'
                stroke='var(--fig-accent-line)'
                strokeWidth='1.5'
                vectorEffect='non-scaling-stroke'
              />
            </svg>
            <div className='grid items-center border-l-2 border-(--fig-accent-line) pl-4 sm:border-0'>
              {INTL_LOCALES.map((locale, j) => {
                const out = f.outputs[locale];
                return (
                  <div
                    key={locale}
                    aria-hidden={j !== index}
                    className={`col-start-1 row-start-1 grid gap-1 ${FADE}`}
                    style={stacked(j === index)}
                  >
                    {out.input ? (
                      <span
                        lang={locale}
                        className='text-[14px] text-(--fig-gutter)'
                      >
                        {out.input}
                      </span>
                    ) : null}
                    <span
                      lang={locale}
                      dir='auto'
                      className='text-left text-[19px] leading-snug text-(--fig-ink) tabular-nums sm:text-[22px]'
                    >
                      {out.output}
                    </span>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
