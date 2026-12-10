'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';

const CODE = 'block font-mono text-[14px] leading-6 break-words';
const FADE =
  'transition-[opacity,color] duration-300 motion-reduce:transition-none';
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'BRL'];

/** The same price as an ICU string and as a tagged template: what the translator gets, and what each renders as the reader's currency steps. */
export default function TranslatorSees() {
  const gt = useGT();
  const locale = useLocale();
  const { index, go, rootProps } = useStepper(CURRENCIES.length, 2800);
  const [icuBefore, icuAfter] = TRANSLATOR_SEES.icu.split('::currency/USD .00');
  const [treeBefore, treeAfter] = TRANSLATOR_SEES.treeIcu.split('currency}');
  const price = (currency: string) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(12.5);
  const stuck = index !== 0;
  const label = 'text-[14px] text-(--fig-gutter)';

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u11.webp'
      label={gt(
        'A price as an ICU string and as a tagged template, and what the translator sees in each'
      )}
      palette={ICU_PALETTE}
      testId='translator-sees'
    >
      <div className='flex flex-wrap items-end gap-x-4'>
        <span className='pb-2 font-mono text-[14px] text-(--fig-gutter)'>
          user.currency
        </span>
        <div className='min-w-0 flex-1'>
          <Picker
            items={CURRENCIES.map((c) => (
              <span key={c} className='font-mono'>
                {c}
              </span>
            ))}
            index={index}
            onPick={go}
            label={gt("The reader's currency")}
            testId='translator-sees-currency'
          />
        </div>
      </div>

      <div className='mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2'>
        <section className='flex flex-col gap-3'>
          <h3 className='text-[15px] text-(--fig-muted)'>{gt('ICU string')}</h3>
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
          <p className='mb-3 text-[14px] leading-snug text-(--fig-muted)'>
            {gt(
              'The currency and the decimals are part of the text. A translation can change them, and every language hard-codes USD.'
            )}
          </p>
          <div className='mt-auto border-t border-(--fig-hair) pt-4'>
            <div className={label}>{gt('Renders')}</div>
            <div className='mt-1 flex flex-wrap items-baseline gap-x-3'>
              <span
                className={`text-[24px] leading-8 tabular-nums ${FADE} ${stuck ? 'text-(--fig-red)' : 'text-(--fig-ink)'}`}
              >
                {price('USD')}
              </span>
              <span
                aria-hidden={!stuck}
                className={`text-[14px] leading-8 text-(--fig-red) ${FADE}`}
                style={{ opacity: stuck ? 1 : 0 }}
              >
                {gt('still USD')}
              </span>
            </div>
          </div>
        </section>

        <section className='flex flex-col gap-3'>
          <h3 className='text-[15px] text-(--fig-accent-line)'>
            {gt('Tagged template')}
          </h3>
          <div className={label}>{gt('You write')}</div>
          <code className={`${CODE} text-(--fig-ink)`}>
            {'t`Total: ${num({ price }, { style: "currency", currency: '}
            <span className='text-(--fig-accent-line)'>user.currency</span>
            {', minimumFractionDigits: 2 })}`'}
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
          <p className='mb-3 text-[14px] leading-snug text-(--fig-muted)'>
            {gt(
              'Only that the value is money. Which currency and how many decimals stay in your code.'
            )}
          </p>
          <div className='mt-auto border-t border-(--fig-hair) pt-4'>
            <div className={label}>{gt('Renders')}</div>
            <div className='mt-1 grid'>
              {CURRENCIES.map((c, i) => (
                <span
                  key={c}
                  aria-hidden={i !== index}
                  className={`col-start-1 row-start-1 text-[24px] leading-8 text-(--fig-accent-line) tabular-nums ${FADE}`}
                  style={stacked(i === index)}
                >
                  {price(c)}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Ground>
  );
}
