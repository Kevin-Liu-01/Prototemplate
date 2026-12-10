'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source, stacked } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

/** What ICU can say against what JavaScript's Intl can format: the overlap is a message, split into its tree and its formats. */
export default function IntlMapVenn() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(4, 3200);
  const regions: VennRegion[] = [
    {
      at: [21, 50],
      width: 24,
      area: 'left',
      title: gt('Left out'),
      items: [gt('number patterns'), gt('spellout')],
    },
    {
      at: [50, 36],
      width: 15,
      area: 'lensTop',
      small: true,
      title: 'tree',
      items: [gt('style, unit'), gt('date fields')],
    },
    {
      at: [50, 62],
      width: 15,
      area: 'lensBottom',
      small: true,
      title: 'formats',
      items: [gt('currency'), gt('digits, sign')],
    },
    {
      at: [79, 50],
      width: 24,
      area: 'right',
      title: 'formats',
      items: ['timeZone', 'calendar'],
    },
  ];
  const captions = [
    gt('Only ICU can say them. Reading one throws and names it.'),
    gt(
      'Both can say them. They stay in the message tree, where the translator sees them.'
    ),
    gt(
      'Both can say them. They move to formats, where the translator never sees them.'
    ),
    gt(
      'Only Intl can format them. They have no ICU syntax, so they go in formats.'
    ),
  ];
  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u37.webp'
      label={gt(
        'What ICU can say against what JavaScript Intl can format, and where each option goes'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='intl-map-venn'
    >
      <Venn
        id='intl-map-venn'
        split
        regions={regions}
        active={index}
        onPick={go}
        label={gt('Pick a region')}
        left={{ label: gt('What ICU can say'), dashed: true }}
        right={{ label: gt('What Intl can format') }}
      />
      <div className='mt-8 grid border-t border-(--fig-hair) pt-5 text-[15px] leading-snug text-(--fig-ink)'>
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
