import { ARCHIVE } from '@/lib/archive';
import { DIRECTIONS } from '@/lib/directions';

import { EXPLORATIONS, REFERENCE, SITES } from '../directions/sections';

/**
 * The distillation's cells and counts, read from the direction and archive
 * registries. Client-safe: the docs plate imports it directly.
 */

/** A light and a dark capture of one place. */
export type Pair = { light: string; dark: string };

/** One direction or retired version as a cell of the distillation. */
export type Cell = {
  slug: string;
  thumb: Pair;
  stage: 'retired' | 'kept' | 'site' | 'shipped';
};

const dirThumb = (slug: string): Pair => ({ light: `/shots/thumb/${slug}.webp`, dark: `/shots/thumb/${slug}-dark.webp` });

export const CELLS: readonly Cell[] = [
  ...EXPLORATIONS.map<Cell>((d) => ({
    slug: d.slug,
    thumb: dirThumb(d.slug),
    stage: 'kept',
  })),
  ...ARCHIVE.map<Cell>((entry) => ({
    slug: entry.slug,
    thumb: { light: `/shots/thumb/archive-${entry.slug}.webp`, dark: `/shots/thumb/archive-${entry.slug}.webp` },
    stage: 'retired',
  })),
  ...SITES.map<Cell>((d) => ({
    slug: d.slug,
    thumb: dirThumb(d.slug),
    stage: 'site',
  })),
  ...(REFERENCE
    ? [
        {
          slug: REFERENCE.slug,
          thumb: { light: `/shots/thumb/production.webp`, dark: `/shots/thumb/production-dark.webp` },
          stage: 'shipped' as const,
        },
      ]
    : []),
];

/** The distillation's counts, read from the registries. */
export const FUNNEL = {
  built: DIRECTIONS.length + ARCHIVE.length,
  retired: ARCHIVE.length,
  kept: EXPLORATIONS.length + SITES.length,
  sites: SITES.length,
};
