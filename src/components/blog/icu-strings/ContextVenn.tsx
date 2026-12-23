'use client';

import React from 'react';
import { useGT } from 'gt-next';

import { CODE, Ground, Panel } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { Fork, codeClass, marks } from '@/components/blog/icu-strings/threads';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

const TEMPLATE = `t\`Total: \${num({ price }, {
  style: "currency",
  currency: user.currency,
  minimumFractionDigits: 2,
})}\``;
const [text, value] = TRANSLATOR_SEES.tree;
const TREE = `[\n  ${JSON.stringify(text)},\n  [\n${value.map((v) => `    ${JSON.stringify(v)}`).join(',\n')}\n  ]\n]`;
const FORMATS = `{
  price: {
    currency: user.currency,
    minimumFractionDigits: 2,
  },
}`;

/** What a translator needs to know about a value, and what only the app knows, around one price; it steps region by region. */
export default function ContextVenn() {
  const t = useGT();
  const { index, go, rootProps } = useStepper(3, 3200);
  const regions: VennRegion[] = [
    {
      at: [22, 50],
      width: 26,
      area: 'left',
      title: t`The translator sees`,
      items: [
        t`the value is money`,
        t`a long or short date`,
        t`plural branches`,
        t`select keys`,
      ],
    },
    {
      at: [50, 50],
      width: 17,
      area: 'lens',
      title: t`Both`,
      items: [t`the variable price`],
    },
    {
      at: [78, 50],
      width: 26,
      area: 'right',
      title: t`Only the app knows`,
      items: [t`which currency`, t`decimal places`, t`time zone`],
    },
  ];

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u42.webp'
      label={t`What a translator needs to know about a price, against what only the app knows`}
      palette={ICU_PALETTE}
      testId='context-venn'
    >
      <Venn
        id='context-venn'
        regions={regions}
        pick={{ active: index, onPick: go }}
        label={t`Pick a region`}
        left={{ label: t`Translation context` }}
        right={{ label: t`Formatting context` }}
      />

      <div className={`mt-10 ${CODE}`}>
        <Fork
          stack
          cols='sm:grid-cols-[2fr_3fr]'
          leftLink={{ on: index !== 2 }}
          rightLink={{ on: index !== 0 }}
          top={
            <Panel title={t`template`}>
              <code className={codeClass('text-(--fig-ink)')}>
                {marks(TEMPLATE, [
                  { needle: 'price', on: index === 1 },
                  { needle: 'style: "currency"', on: index === 0 },
                  { needle: 'currency: user.currency', on: index === 2 },
                  { needle: 'minimumFractionDigits: 2', on: index === 2 },
                ])}
              </code>
            </Panel>
          }
          left={
            <Panel title={t`message tree`}>
              <code className={codeClass('text-(--fig-ink)')}>
                {marks(TREE, [
                  { needle: '"price"', on: index === 1 },
                  { needle: '"currency"', on: index === 0 },
                ])}
              </code>
            </Panel>
          }
          right={
            <Panel title={t`formats`}>
              <code className={codeClass('text-(--fig-ink)')}>
                {marks(FORMATS, [
                  { needle: 'price', on: index === 1 },
                  { needle: 'currency: user.currency', on: index === 2 },
                  { needle: 'minimumFractionDigits: 2', on: index === 2 },
                ])}
              </code>
            </Panel>
          }
        />
      </div>
    </Ground>
  );
}
