'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import {
  CODE,
  Ground,
  Panel,
  Source,
  stacked,
} from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import {
  INTL_LOCALES,
  intlByLocale,
} from '@/components/blog/icu-strings/intl-locales';
import { MDN_INTL } from '@/components/blog/icu-strings/links';
import { Thread } from '@/components/blog/icu-strings/threads';

import type { IntlLocale } from '@/components/blog/icu-strings/intl-locales';

const FADE = 'transition-opacity duration-300 motion-reduce:transition-none';

/** The call with its formatter name in ink and its locale in the accent. */
function Call({
  code,
  name,
  locale,
}: {
  code: string;
  name: string;
  locale: IntlLocale;
}) {
  const [head = '', tail = ''] = code.split(`"${locale}"`);
  const [before = '', rest = ''] = head.split(name);
  return (
    <>
      {before}
      <span className='text-(--fig-ink)'>{name}</span>
      {rest}
      <span className='whitespace-nowrap text-(--fig-accent-line)'>
        &quot;{locale}&quot;
      </span>
      {tail}
    </>
  );
}

/** The five Intl formatters a message library calls, each a plate joined to what it prints; the locale steps on its own. */
export default function IntlFormatters() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(INTL_LOCALES.length, 2800);
  const titles: Record<string, string> = {
    'Intl.NumberFormat': gt('number'),
    'Intl.PluralRules': gt('plural category'),
    'Intl.DateTimeFormat': gt('date'),
    'Intl.Locale': gt('locale tag'),
    'Intl.Segmenter': gt('word breaks'),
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
      <ol className='mt-8 grid gap-5'>
        {rows.map((f) => (
          <li
            key={f.name}
            className='grid sm:grid-cols-[minmax(0,1fr)_48px_minmax(0,11rem)] sm:items-center'
          >
            <Panel title={titles[f.name]}>
              <code
                className={`${CODE} grid px-4 py-3 break-words whitespace-pre-wrap text-(--fig-muted)`}
              >
                {INTL_LOCALES.map((locale, j) => (
                  <span
                    key={locale}
                    aria-hidden={j !== index}
                    className={`col-start-1 row-start-1 ${FADE}`}
                    style={stacked(j === index)}
                  >
                    <Call code={f.code(locale)} name={f.name} locale={locale} />
                  </span>
                ))}
              </code>
            </Panel>
            <div aria-hidden='true' className='relative hidden h-3 sm:block'>
              <span className='absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-(--fig-accent-line)' />
              <span className='absolute top-0 -left-1.5 size-3 bg-(--fig-accent-line)' />
              <span className='absolute top-0 -right-1.5 size-3 bg-(--fig-accent-line)' />
            </div>
            <div className='grid grid-cols-[1.5rem_minmax(0,1fr)] items-end gap-x-3 sm:block sm:pl-4'>
              <Thread on className='sm:hidden' />
              <div className='grid'>
                {INTL_LOCALES.map((locale, j) => (
                  <span
                    key={locale}
                    lang={locale}
                    dir='auto'
                    aria-hidden={j !== index}
                    className={`col-start-1 row-start-1 text-left text-[19px] leading-snug text-(--fig-ink) tabular-nums sm:text-[22px] ${FADE}`}
                    style={stacked(j === index)}
                  >
                    {f.outputs[locale].output}
                  </span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className='mt-8 text-[14px] leading-snug text-(--fig-muted) sm:text-[15px]'>
        {gt(
          'How a number and a date are written, which plural category a number is in, what a locale tag leaves out, and where one word ends and the next begins.'
        )}
      </p>
    </Ground>
  );
}
