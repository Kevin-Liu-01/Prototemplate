'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { CODE, Ground, Panel, stacked } from '@/components/blog/figure/figure';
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
const FORMATS = `{\n  price: {\n${Object.entries(TRANSLATOR_SEES.formats.price)
  .map(([k, v]) => `    ${k}: ${JSON.stringify(v)}`)
  .join(',\n')}\n  }\n}`;

/** What a translator needs to know about a value, and what only the app knows, around one price; it steps region by region. */
export default function ContextVenn() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(3, 3200);
  const regions: VennRegion[] = [
    {
      at: [22, 50],
      width: 26,
      area: 'left',
      title: gt('The translator sees'),
      items: [
        gt('the value is money'),
        gt('a long or short date'),
        gt('plural branches'),
        gt('select keys'),
      ],
    },
    {
      at: [50, 50],
      width: 17,
      area: 'lens',
      title: gt('Both'),
      items: [gt('the variable price')],
    },
    {
      at: [78, 50],
      width: 26,
      area: 'right',
      title: gt('Only the app knows'),
      items: [gt('which currency'), gt('decimal places'), gt('time zone')],
    },
  ];
  const captions = [
    gt('In the message tree: the translator sees it.'),
    gt(
      'In both: the translator places the variable, the app fills in its value.'
    ),
    gt('In formats: the translator never sees it.'),
  ];

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u42.webp'
      label={gt(
        'What a translator needs to know about a price, against what only the app knows'
      )}
      palette={ICU_PALETTE}
      testId='context-venn'
    >
      <Venn
        id='context-venn'
        regions={regions}
        active={index}
        onPick={go}
        label={gt('Pick a region')}
        left={{ label: gt('Translation context') }}
        right={{ label: gt('Formatting context') }}
      />

      <div className={`mt-10 ${CODE}`}>
        <Fork
          stack
          cols='sm:grid-cols-[2fr_3fr]'
          leftLink={{ on: index !== 2 }}
          rightLink={{ on: index !== 0 }}
          top={
            <Panel title={gt('template')}>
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
            <Panel title={gt('message tree')}>
              <code className={codeClass('text-(--fig-ink)')}>
                {marks(TREE, [
                  { needle: '"price"', on: index === 1 },
                  { needle: '"currency"', on: index === 0 },
                ])}
              </code>
            </Panel>
          }
          right={
            <Panel title={gt('formats')}>
              <code className={codeClass('text-(--fig-ink)')}>
                {marks(FORMATS, [
                  { needle: 'price', on: index === 1 },
                  { needle: 'currency: "USD"', on: index === 2 },
                  { needle: 'maximumFractionDigits: 2', on: index === 2 },
                  { needle: 'minimumFractionDigits: 2', on: index === 2 },
                ])}
              </code>
            </Panel>
          }
        />
      </div>

      <div className='mt-6 grid text-[14px] leading-snug text-(--fig-muted) sm:text-[15px]'>
        {captions.map((caption, i) => (
          <p
            key={caption}
            aria-hidden={i !== index}
            className='col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none'
            style={stacked(i === index)}
          >
            {caption}
          </p>
        ))}
      </div>
    </Ground>
  );
}
