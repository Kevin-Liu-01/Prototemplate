'use client';

import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { CODE, Ground, Panel, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';
import {
  Thread,
  codeClass,
  marked,
} from '@/components/blog/icu-strings/threads';

const FADE =
  'transition-[opacity,color] duration-300 motion-reduce:transition-none';
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'BRL'];
const BAKED = '::currency/USD .00';
const ICU_CALL = `t("${TRANSLATOR_SEES.icu}", { price })`;
const TEMPLATE_HEAD = 't`Total: ${num({ price }, {\n  style: "currency",\n  ';
const TEMPLATE_TAIL = '\n  minimumFractionDigits: 2,\n})}`';

/** The same price as an ICU string and as a tagged template: each plate threaded to what the translator sees, then to what it renders as the reader's currency steps. */
export default function TranslatorSees() {
  const gt = useGT();
  const locale = useLocale();
  const { index, go, rootProps } = useStepper(CURRENCIES.length, 2800);
  const price = (currency: string) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(12.5);
  const stuck = index !== 0;
  const value = 'text-[24px] leading-8 tabular-nums sm:text-[28px]';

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

      <div
        className={`mt-8 grid gap-x-10 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[auto_auto_auto_auto_auto] ${CODE}`}
      >
        <Panel title={gt('ICU string')}>
          <code className={codeClass('text-(--fig-ink)')}>
            {marked(ICU_CALL, BAKED, { tone: 'red' })}
          </code>
        </Panel>
        <Thread on tone='red' />
        <Panel title={gt('for the translator')}>
          <code className={codeClass('text-(--fig-ink)')}>
            {marked(TRANSLATOR_SEES.icu, BAKED, { tone: 'red' })}
          </code>
        </Panel>
        <Thread on={stuck} tone='red' />
        <div className='flex flex-wrap items-baseline gap-x-3 font-sans max-sm:mb-10'>
          <span
            className={`${value} ${FADE} ${stuck ? 'text-(--fig-red)' : 'text-(--fig-ink)'}`}
          >
            {price('USD')}
          </span>
          <span
            aria-hidden={!stuck}
            className={`text-[14px] leading-8 text-(--fig-red) sm:text-[15px] ${FADE}`}
            style={{ opacity: stuck ? 1 : 0 }}
          >
            {gt('still USD')}
          </span>
        </div>

        <Panel title={gt('tagged template')}>
          <code className={codeClass('text-(--fig-ink)')}>
            {TEMPLATE_HEAD}
            {marked('currency: user.currency', 'currency: user.currency')}
            {','}
            {TEMPLATE_TAIL}
          </code>
        </Panel>
        <Thread on />
        <Panel title={gt('for the translator')}>
          <code className={codeClass('text-(--fig-ink)')}>
            {marked(TRANSLATOR_SEES.treeIcu, 'currency')}
          </code>
        </Panel>
        <Thread on />
        <div className='grid font-sans'>
          {CURRENCIES.map((c, i) => (
            <span
              key={c}
              aria-hidden={i !== index}
              className={`col-start-1 row-start-1 text-(--fig-accent-line) ${value} ${FADE}`}
              style={stacked(i === index)}
            >
              {price(c)}
            </span>
          ))}
        </div>
      </div>

      <p className='mt-8 text-[14px] leading-snug text-(--fig-muted) sm:text-[15px]'>
        {gt(
          'The ICU string puts USD and its decimals in the text a translator edits; the template sends only that the value is money, and the currency comes from user.currency.'
        )}
      </p>
    </Ground>
  );
}
