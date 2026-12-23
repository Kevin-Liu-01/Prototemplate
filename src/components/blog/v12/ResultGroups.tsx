'use client';

import React, { useState } from 'react';
import { useGT } from 'gt-next';

import { Ground } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import ResultCard from '@/components/blog/v12/ResultCard';

import type { Group } from '@/components/blog/v12/results';

type Props = {
  groups: readonly Group[];
  ground: string;
  groundAt: string;
  label: string;
  testId: string;
  note?: React.ReactNode;
};

/** Text tabs over the open group's result cards, on a dithered ground. */
export default function ResultGroups({
  groups,
  ground,
  groundAt,
  label,
  testId,
  note,
}: Props) {
  const t = useGT();
  const [open, setOpen] = useState(0);
  const [picks, setPicks] = useState(0);
  const group = groups[open];

  const pick = (i: number) => {
    setOpen(i);
    setPicks((n) => n + 1);
  };

  if (!group) return null;
  return (
    <Ground
      ground={ground}
      cell={2}
      groundAt={groundAt}
      label={label}
      testId={testId}
    >
      <Picker
        items={groups.map((g) => g.title)}
        index={open}
        onPick={pick}
        label={t`Pick a result group`}
        testId={`${testId}-group`}
      />
      <div
        key={`${group.id}-${picks}`}
        className={`mt-8 grid gap-x-8 gap-y-8 ${group.results.length > 1 ? 'sm:grid-cols-2' : ''}`}
      >
        {group.results.map((result, r) => (
          <ResultCard
            key={result.id}
            result={result}
            seen
            enter={picks > 0}
            rule={false}
            delayMs={r * 90}
            wide={group.results.length === 1}
          />
        ))}
      </div>
      {note ? (
        <div className='mt-12 text-[11px] leading-snug text-(--fig-muted) sm:text-[12px]'>
          {note}
        </div>
      ) : null}
    </Ground>
  );
}
