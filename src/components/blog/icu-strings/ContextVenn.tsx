'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

/** What a translator needs to know about a value, and what only the app knows, around one price. */
export default function ContextVenn() {
  const gt = useGT();
  const regions: VennRegion[] = [
    {
      at: [22, 50],
      width: 26,
      tone: 'accent',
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
      width: 14,
      tone: 'ink',
      title: gt('Both'),
      items: [gt('the variable price')],
    },
    {
      at: [78, 50],
      width: 26,
      tone: 'muted',
      title: gt('Only the app knows'),
      items: [gt('which currency'), gt('decimal places'), gt('time zone')],
    },
  ];

  return (
    <Ground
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
        left={{ label: gt('Translation context') }}
        right={{ label: gt('Formatting context') }}
      />

      <div className='mt-8 border-t border-(--fig-hair) pt-5'>
        <div className='text-[13px] text-(--fig-muted)'>
          {gt('One call, split in two')}
        </div>
        <code className='mt-2 block font-mono text-[13px] leading-6 whitespace-pre text-(--fig-ink) sm:text-[14px]'>
          {'num({ price }, {\n  '}
          <span className='text-(--fig-accent-line) underline decoration-(--fig-accent-line) underline-offset-4'>
            style: &quot;currency&quot;
          </span>
          {',\n  '}
          <span className='text-(--fig-muted) underline decoration-dotted underline-offset-4'>
            currency: user.currency
          </span>
          {',\n  '}
          <span className='text-(--fig-muted) underline decoration-dotted underline-offset-4'>
            minimumFractionDigits: 2
          </span>
          {',\n})'}
        </code>
        <div className='mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px]'>
          <span className='text-(--fig-accent-line)'>
            {gt('In the message tree: the translator sees it')}
          </span>
          <span className='text-(--fig-muted)'>
            {gt('In formats: the translator never sees it')}
          </span>
        </div>
      </div>
    </Ground>
  );
}
