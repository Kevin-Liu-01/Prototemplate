'use client';

import type { ReactNode } from 'react';

import PlateGroup from '@/components/motion/PlateGroup';

import { GROUP } from './controls';

/** Rows on one rounded ground that share one hover chip; each row carries `data-plate-key`. */
export default function RowList({ children }: { children: ReactNode }) {
  return (
    <PlateGroup
      activeKey={null}
      data-tone='group'
      className={`${GROUP} flex flex-col p-1 [&>a+a]:before:absolute [&>a+a]:before:inset-x-3 [&>a+a]:before:top-0 [&>a+a]:before:h-px [&>a+a]:before:bg-(--hair-soft)`}
    >
      {children}
    </PlateGroup>
  );
}
