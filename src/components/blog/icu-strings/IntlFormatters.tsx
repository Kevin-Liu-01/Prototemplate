'use client';

import React from 'react';
import { useGT } from 'gt-next';

import { CODE, Ground } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import Retype from '@/components/blog/figure/Retype';
import useStepper from '@/components/blog/figure/useStepper';
import { Guides } from '@/components/blog/icu-strings/BranchTree';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import {
  INTL_LOCALES,
  intlByLocale,
} from '@/components/blog/icu-strings/intl-locales';

import type { IntlLocale } from '@/components/blog/icu-strings/intl-locales';

/** What each formatter is asked, in the shortest form that still names the method and its argument. */
const ASK: Record<string, (input?: string) => string> = {
  'Intl.NumberFormat': () => '.format(1234567.891)',
  'Intl.PluralRules': () => '.select(21)',
  'Intl.DateTimeFormat': () => '.format(2026-03-05)',
  'Intl.Locale': () => '.maximize()',
  'Intl.Segmenter': (input) => `.segment("${input ?? ''}")`,
};

/** One `Intl` forking into five formatters, each ending in what it prints in the current locale; the locale steps on its own. */
export default function IntlFormatters() {
  const t = useGT();
  const { index, go, rootProps } = useStepper(INTL_LOCALES.length, 2800);
  const rows = intlByLocale();
  const locale = INTL_LOCALES[index]!;

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u17.webp'
      label={t`Five Intl formatters, each answering one question in a locale`}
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
        label={t`Locale`}
        testId='intl-formatters-locale'
      />
      <div className={`mt-8 ${CODE}`}>
        <div className='text-(--fig-ink)'>
          Intl<span className='text-(--fig-muted)'>(</span>
          <Retype
            text={`"${locale}"`}
            sizes={INTL_LOCALES.map((l) => `"${l}"`)}
            className='text-(--fig-accent-line)'
          />
          <span className='text-(--fig-muted)'>)</span>
        </div>
        <ol>
          {rows.map((f, i) => {
            const ask = (l: IntlLocale) => ASK[f.name]!(f.outputs[l].input);
            const delay = 0.12 + i * 0.07;
            return (
              <li key={f.name} className='flex items-stretch'>
                <Guides lasts={[i === rows.length - 1]} lit />
                <div className='grid min-w-0 flex-1 gap-x-6 pb-4 sm:grid-cols-[30ch_minmax(0,1fr)]'>
                  <div className='grid min-w-0'>
                    <span className='text-(--fig-ink)'>
                      {f.name.replace('Intl.', '')}
                    </span>
                    <Retype
                      text={ask(locale)}
                      sizes={INTL_LOCALES.map(ask)}
                      delay={delay}
                      lang={locale}
                      className='[overflow-wrap:anywhere] text-(--fig-muted)'
                    />
                  </div>
                  <Retype
                    text={f.outputs[locale].output}
                    sizes={INTL_LOCALES.map((l) => f.outputs[l].output)}
                    delay={delay}
                    lang={locale}
                    className='mt-1 font-sans text-[19px] leading-snug text-(--fig-ink) tabular-nums sm:mt-0 sm:text-[22px] sm:leading-[26px]'
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Ground>
  );
}
