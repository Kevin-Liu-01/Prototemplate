'use client';

import React from 'react';
import { T, useGT } from 'gt-next';

import ResultGroups from '@/components/blog/v12/ResultGroups';
import { DEFAULT_GROUPS } from '@/components/blog/v12/results';

/** v12 against v11 with the compiler on: rendering, code and page load. */
export default function DefaultResults() {
  const t = useGT();
  return (
    <ResultGroups
      groups={DEFAULT_GROUPS}
      ground='/static/blogs/v12-release/grounds/default.png'
      groundAt='right bottom'
      label={t`v12 against v11 with the compiler on: faster rendering, less code, and a lighter page load`}
      testId='v12-default-results'
      note={
        <T>
          v11 vs v12: <span className='font-mono'>useGT</span> (14.6×/6.7-7.2×),{' '}
          <span className='font-mono'>{'<T>'}</span> (2.0-2.8×), bundles
          (-38%/-30%), memory (-46%), TBT (3.4×)
        </T>
      }
    />
  );
}
