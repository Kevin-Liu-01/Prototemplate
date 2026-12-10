'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

/** What ICU can say against what JavaScript's Intl can format: the overlap is a message, split into its tree and its formats. */
export default function IntlMapVenn() {
  const gt = useGT();
  const regions: VennRegion[] = [
    {
      at: [21, 50],
      width: 24,
      tone: 'muted',
      title: gt('Left out'),
      items: [gt('number patterns'), gt('spellout')],
      note: gt('reading one throws and names it'),
    },
    {
      at: [50, 36],
      width: 15,
      tone: 'accent',
      small: true,
      title: 'tree',
      items: [gt('style, unit'), gt('date fields')],
    },
    {
      at: [50, 62],
      width: 15,
      tone: 'ink',
      small: true,
      title: 'formats',
      items: [gt('currency'), gt('digits, sign')],
    },
    {
      at: [79, 50],
      width: 24,
      tone: 'ink',
      title: 'formats',
      items: ['timeZone', 'calendar'],
      note: gt('Intl options with no ICU syntax'),
    },
  ];
  return (
    <Ground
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
        left={{ label: gt('What ICU can say'), dashed: true }}
        right={{ label: gt('What Intl can format') }}
      />
    </Ground>
  );
}
