'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, stacked } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

const PART =
  'underline underline-offset-4 transition-colors duration-300 motion-reduce:transition-none';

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
    gt('In the message tree: the translator sees it'),
    gt(
      'In both: the translator places the variable, the app fills in its value'
    ),
    gt('In formats: the translator never sees it'),
  ];
  const part = (region: number) =>
    `${PART} ${index === region ? 'text-(--fig-accent-line) decoration-(--fig-accent-line)' : 'text-(--fig-muted) decoration-(--fig-hair)'}`;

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

      <div className='mt-8 border-t border-(--fig-hair) pt-5'>
        <div className='text-[14px] text-(--fig-muted)'>
          {gt('One call, split in two')}
        </div>
        <code className='mt-2 block font-mono text-[14px] leading-7 whitespace-pre text-(--fig-ink) sm:text-[15px]'>
          {'num({ '}
          <span className={part(1)}>price</span>
          {' }, {\n  '}
          <span className={part(0)}>style: &quot;currency&quot;</span>
          {',\n  '}
          <span className={part(2)}>currency: user.currency</span>
          {',\n  '}
          <span className={part(2)}>minimumFractionDigits: 2</span>
          {',\n})'}
        </code>
        <div className='mt-3 grid text-[15px] text-(--fig-accent-line)'>
          {captions.map((caption, i) => (
            <span
              key={caption}
              aria-hidden={i !== index}
              className='col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none'
              style={stacked(i === index)}
            >
              {caption}
            </span>
          ))}
        </div>
      </div>
    </Ground>
  );
}
