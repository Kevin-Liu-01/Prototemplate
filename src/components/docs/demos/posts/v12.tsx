'use client';

import DefaultResults from '@/components/blog/v12/DefaultResults';
import OptInResults from '@/components/blog/v12/OptInResults';

import FigurePlate from './FigurePlate';

/** The v12 release post's two result figures, each on its plate as the post mounts it. */
export function DefaultResultsPlate() {
  return (
    <FigurePlate tag='<DefaultResults />' label='v12 against v11 with the compiler on: rendering, code and page load'>
      <DefaultResults />
    </FigurePlate>
  );
}

export function OptInResultsPlate() {
  return (
    <FigurePlate tag='<OptInResults />' label='The experimental features for large apps against v11: per-route and split translations'>
      <OptInResults />
    </FigurePlate>
  );
}
