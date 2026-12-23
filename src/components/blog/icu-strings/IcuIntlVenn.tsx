'use client';

import React from 'react';
import { useGT } from 'gt-next';

import { Ground } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import Venn from '@/components/blog/icu-strings/Venn';

import type { VennRegion } from '@/components/blog/icu-strings/Venn';

/** What an ICU message can ask for against what JavaScript's Intl can produce, with one shared region; it steps region by region. */
export default function IcuIntlVenn() {
  const t = useGT();
  const { index, go, rootProps } = useStepper(3, 3200);
  const regions: VennRegion[] = [
    {
      at: [21, 52],
      width: 26,
      area: 'left',
      title: t`ICU only`,
      items: [t`number patterns`, 'spellout'],
    },
    {
      at: [50, 50],
      width: 17,
      area: 'lens',
      title: t`Both`,
      items: ['plural', 'number', 'currency', 'date'],
    },
    {
      at: [79, 52],
      width: 26,
      area: 'right',
      title: t`Intl only`,
      items: ['timeZone', 'calendar'],
    },
  ];
  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u44.webp'
      label={t`What ICU can ask for against what JavaScript Intl can produce`}
      palette={ICU_PALETTE}
      testId='icu-intl-venn'
    >
      <Venn
        id='icu-intl-venn'
        regions={regions}
        pick={{ active: index, onPick: go }}
        label={t`Pick a region`}
        left={{ label: 'ICU' }}
        right={{ label: 'Intl', accent: true }}
      />
    </Ground>
  );
}
