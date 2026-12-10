'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';

const CODE = 'block font-mono text-[13px] leading-6 break-words';

/** The same price as an ICU string and as a tagged template: what the developer writes, and what the translator gets. */
export default function TranslatorSees() {
  const gt = useGT();
  const locale = useLocale();
  const [icuBefore, icuAfter] = TRANSLATOR_SEES.icu.split('::currency/USD .00');
  const [treeBefore, treeAfter] = TRANSLATOR_SEES.treeIcu.split('currency}');
  const currencies = ['USD', 'EUR', 'GBP'].map((currency) => ({
    currency,
    text: new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(12.5),
  }));
  const label = 'text-[12px] text-(--fig-gutter)';

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u11.webp'
      label={gt(
        'A price as an ICU string and as a tagged template, and what the translator sees in each'
      )}
      palette={ICU_PALETTE}
      testId='translator-sees'
    >
      <div className='grid gap-x-10 gap-y-8 sm:grid-cols-2'>
        <section className='grid content-start gap-3'>
          <h3 className='text-[14px] text-(--fig-muted)'>{gt('ICU string')}</h3>
          <div className={label}>{gt('You write')}</div>
          <code className={`${CODE} text-(--fig-ink)`}>
            {`t("${TRANSLATOR_SEES.icu}", { price })`}
          </code>
          <div className={`${label} mt-2`}>{gt('The translator sees')}</div>
          <code className={`${CODE} text-[15px] text-(--fig-ink)`}>
            {icuBefore}
            <span className='text-(--fig-red) underline decoration-(--fig-red) decoration-wavy underline-offset-4'>
              ::currency/USD .00
            </span>
            {icuAfter}
          </code>
          <p className='text-[14px] leading-snug text-(--fig-muted)'>
            {gt(
              'The currency and the decimals are part of the text. A translation can change them, and every language hard-codes USD.'
            )}
          </p>
        </section>

        <section className='grid content-start gap-3'>
          <h3 className='text-[14px] text-(--fig-accent-line)'>
            {gt('Tagged template')}
          </h3>
          <div className={label}>{gt('You write')}</div>
          <code className={`${CODE} text-(--fig-ink)`}>
            {
              't`Total: ${num({ price }, { style: "currency", currency: user.currency, minimumFractionDigits: 2 })}`'
            }
          </code>
          <div className={`${label} mt-2`}>{gt('The translator sees')}</div>
          <code className={`${CODE} text-[15px] text-(--fig-ink)`}>
            {treeBefore}
            <span className='text-(--fig-accent-line) underline decoration-(--fig-accent-line) underline-offset-4'>
              currency
            </span>
            {'}'}
            {treeAfter}
          </code>
          <p className='text-[14px] leading-snug text-(--fig-muted)'>
            {gt(
              'Only that the value is money. Which currency and how many decimals stay in your code.'
            )}
          </p>
          <div className={`${label} mt-1`}>
            {gt('One translation, any currency')}
          </div>
          <ul className='flex flex-wrap gap-x-6 gap-y-1'>
            {currencies.map((c) => (
              <li key={c.currency} className='flex items-baseline gap-2'>
                <span className='font-mono text-[12px] text-(--fig-gutter)'>
                  {c.currency}
                </span>
                <span className='text-[17px] text-(--fig-ink) tabular-nums'>
                  {c.text}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Ground>
  );
}
