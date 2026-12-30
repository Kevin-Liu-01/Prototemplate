'use client';

import React from 'react';
import { useGT } from 'gt-next';

import ResultGroups from '@/components/blog/v12/ResultGroups';
import { OPT_IN_GROUPS } from '@/components/blog/v12/results';

/** v12's experimental features for large apps against v11: per-route translations and split translations. */
export default function OptInResults() {
  const t = useGT();
  return (
    <ResultGroups
      groups={OPT_IN_GROUPS}
      ground='/static/blogs/v12-release/grounds/optin.png'
      groundAt='center bottom'
      label={t`v12 against v11 with the experimental features for large apps: page size, response time, first visit, and a slow connection`}
      testId='v12-opt-in-results'
    />
  );
}
