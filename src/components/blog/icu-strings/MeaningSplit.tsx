'use client';

import React from 'react';
import { useGT } from 'gt-next';

import { CODE, Ground } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { SIDES } from '@/components/blog/icu-strings/meaning-split';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';

type Group = { name: string; items: readonly string[] };

const NAMES: readonly string[] = SIDES.meaning.map((g) => g.name);

function Side({
  who,
  what,
  groups,
  tone,
  active,
  onPick,
  className = '',
}: {
  who: string;
  what: string;
  groups: readonly Group[];
  tone: string;
  active: string;
  onPick: (i: number) => void;
  className?: string;
}) {
  return (
    <div className={`grid content-start ${className}`}>
      <div className='flex items-baseline gap-3 border-b border-(--fig-hair) pb-3'>
        <span className='text-[17px] font-medium text-(--fig-ink) sm:text-[19px]'>
          {who}
        </span>
        <span className='text-[14px] text-(--fig-muted) sm:text-[15px]'>
          {what}
        </span>
      </div>
      {groups.map((g, i) => (
        <button
          key={g.name}
          type='button'
          aria-pressed={g.name === active}
          onClick={() => onPick(NAMES.indexOf(g.name))}
          data-testid={`meaning-split-${g.name}`}
          className={`grid cursor-pointer gap-2 py-4 text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${g.name === active ? '' : 'opacity-35'} ${i > 0 ? 'border-t border-dashed border-(--fig-hair)' : ''}`}
        >
          <span className='font-mono text-[13px] text-(--fig-muted)'>
            {g.name}
          </span>
          <span className={`flex flex-wrap gap-x-4 gap-y-0.5 ${CODE} ${tone}`}>
            {g.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Every part of a message, split between what a translator decides (meaning) and what a developer decides (formatting); it steps helper by helper. */
export default function MeaningSplit() {
  const t = useGT();
  const { index, go, rootProps } = useStepper(NAMES.length, 3200);
  const active = NAMES[index]!;
  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u43.webp'
      label={t`Every part of a message, split between what a translator decides and what a developer decides`}
      palette={ICU_PALETTE}
      testId='meaning-split'
    >
      <div className='grid gap-y-10 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'>
        <Side
          who={t`Translators`}
          what={t`meaning`}
          groups={SIDES.meaning}
          tone='text-(--fig-accent-line)'
          active={active}
          onPick={go}
          className='sm:pr-8'
        />
        <Side
          who={t`Developers`}
          what={t`formatting`}
          groups={SIDES.formatting}
          tone='text-(--fig-ink)'
          active={active}
          onPick={go}
          className='sm:border-l sm:border-(--fig-hair) sm:pl-8'
        />
      </div>
    </Ground>
  );
}
