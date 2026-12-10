import type { CSSProperties } from 'react';

import { pad2 } from '@/lib/shell-data';

import './anatomy-wall.css';

/**
 * The flagship dissected: every section of the Dossier in four states (both
 * themes, both widths), interlocked on one unit grid. The captures are
 * public/shots/gallery/sec-<key>-<cut>-<shade>.jpg, shot by
 * scripts/check/gallery-shoot.mjs. Hovering a capture lights its section's
 * other three, in CSS alone, so the wall is markup with no client code.
 */

type Cut = 'desk' | 'mob';
type Shade = 'light' | 'dark';

/* Desktop placement on the collage's unit grid: 12 columns × 36 rows,
   row unit = 0.625 column units, so any n×n cell is a 1.6:1 landscape
   and a 2×6 cell is a 1:1.9 portrait. `chip` marks the cluster's
   visually top-left tile: the one that carries the hover label. */
type Placement = {
  cut: Cut;
  shade: Shade;
  col: number;
  row: number;
  w: number;
  h: number;
  chip?: boolean;
};

type Cluster = {
  key: string;
  name: string;
  tiles: Placement[];
};

/* The nine clusters tile the 12×36 field exactly: every cluster is a
   solid rectangle of its four states, and no cell of the field is left
   uncovered. Tile order inside each cluster is fixed (desk light, desk
   dark, mob light, mob dark): the ≤760px flow relies on it. Cluster
   internals alternate: desks-left, mobs-left, banner-top, banner-
   bottom, and three tall-column arrangements: so the wall never reads
   as a repeated unit. */
const WALL: Cluster[] = [
  {
    key: 'hero',
    name: 'Hero',
    tiles: [
      { cut: 'desk', shade: 'light', col: 1, row: 1, w: 4, h: 3, chip: true },
      { cut: 'desk', shade: 'dark', col: 1, row: 4, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 5, row: 1, w: 2, h: 6 },
      { cut: 'mob', shade: 'dark', col: 7, row: 1, w: 2, h: 6 },
    ],
  },
  {
    key: 'customers',
    name: 'Customers',
    tiles: [
      { cut: 'desk', shade: 'light', col: 1, row: 7, w: 8, h: 2, chip: true },
      { cut: 'desk', shade: 'dark', col: 5, row: 9, w: 4, h: 4 },
      { cut: 'mob', shade: 'light', col: 1, row: 9, w: 2, h: 4 },
      { cut: 'mob', shade: 'dark', col: 3, row: 9, w: 2, h: 4 },
    ],
  },
  {
    key: 'story',
    name: 'Stack story',
    tiles: [
      { cut: 'desk', shade: 'light', col: 9, row: 1, w: 4, h: 3, chip: true },
      { cut: 'desk', shade: 'dark', col: 9, row: 10, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 9, row: 4, w: 2, h: 6 },
      { cut: 'mob', shade: 'dark', col: 11, row: 4, w: 2, h: 6 },
    ],
  },
  {
    key: 'developer',
    name: 'Developer',
    tiles: [
      { cut: 'desk', shade: 'light', col: 1, row: 19, w: 4, h: 3 },
      { cut: 'desk', shade: 'dark', col: 1, row: 22, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 1, row: 13, w: 2, h: 6, chip: true },
      { cut: 'mob', shade: 'dark', col: 3, row: 13, w: 2, h: 6 },
    ],
  },
  {
    key: 'locadex',
    name: 'Locadex',
    tiles: [
      { cut: 'desk', shade: 'light', col: 9, row: 13, w: 4, h: 3 },
      { cut: 'desk', shade: 'dark', col: 9, row: 16, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 5, row: 13, w: 2, h: 6, chip: true },
      { cut: 'mob', shade: 'dark', col: 7, row: 13, w: 2, h: 6 },
    ],
  },
  {
    key: 'context',
    name: 'Context platform',
    tiles: [
      { cut: 'desk', shade: 'light', col: 5, row: 19, w: 4, h: 3, chip: true },
      { cut: 'desk', shade: 'dark', col: 5, row: 22, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 9, row: 19, w: 2, h: 6 },
      { cut: 'mob', shade: 'dark', col: 11, row: 19, w: 2, h: 6 },
    ],
  },
  {
    key: 'global',
    name: 'Global',
    tiles: [
      { cut: 'desk', shade: 'light', col: 9, row: 25, w: 4, h: 3, chip: true },
      { cut: 'desk', shade: 'dark', col: 9, row: 28, w: 4, h: 3 },
      { cut: 'mob', shade: 'light', col: 9, row: 31, w: 2, h: 6 },
      { cut: 'mob', shade: 'dark', col: 11, row: 31, w: 2, h: 6 },
    ],
  },
  {
    key: 'deploy',
    name: 'Deploy',
    tiles: [
      { cut: 'desk', shade: 'light', col: 1, row: 25, w: 8, h: 2, chip: true },
      { cut: 'desk', shade: 'dark', col: 1, row: 27, w: 4, h: 4 },
      { cut: 'mob', shade: 'light', col: 5, row: 27, w: 2, h: 4 },
      { cut: 'mob', shade: 'dark', col: 7, row: 27, w: 2, h: 4 },
    ],
  },
  {
    key: 'footer',
    name: 'Footer',
    tiles: [
      { cut: 'desk', shade: 'light', col: 1, row: 31, w: 4, h: 4, chip: true },
      { cut: 'desk', shade: 'dark', col: 1, row: 35, w: 8, h: 2 },
      { cut: 'mob', shade: 'light', col: 5, row: 31, w: 2, h: 4 },
      { cut: 'mob', shade: 'dark', col: 7, row: 31, w: 2, h: 4 },
    ],
  },
];

/* Desktop geometry rides on custom properties so the ≤760px override
   can win the cascade: an inline grid-column would beat any media
   query. */
type CellStyle = CSSProperties & { '--aw-c': string; '--aw-r': string };

export function AnatomyWall() {
  return (
    <>
      <section className='pt-sec pt-post-sec aw-head'>
        <h2>The flagship, dissected</h2>
        <p>
          Every section of the Dossier, the completed direction and a dated design study, in four states, both themes
          at both widths, interlocked into one wall. Each capture keeps its own theme whichever theme this page is read
          in, and pointing at one lights its section&rsquo;s other three.
        </p>
      </section>

      <div className='aw-wall'>
        <div className='aw-collage'>
          {WALL.map((cluster, i) =>
            cluster.tiles.map((t) => {
              const device = t.cut === 'desk' ? 'desktop' : 'mobile';
              const style: CellStyle = {
                '--aw-c': `${t.col} / span ${t.w}`,
                '--aw-r': `${t.row} / span ${t.h}`,
              };
              return (
                <figure
                  className={`aw-cell is-${t.cut} is-${t.shade}`}
                  data-g={cluster.key}
                  key={`${cluster.key}-${t.cut}-${t.shade}`}
                  style={style}
                >
                  <img
                    alt={`${cluster.name} section: ${device}, ${t.shade} theme`}
                    draggable={false}
                    loading='lazy'
                    src={`/shots/gallery/sec-${cluster.key}-${t.cut}-${t.shade}.jpg`}
                  />
                  {t.chip ? (
                    <span aria-hidden='true' className='aw-chip'>
                      {pad2(i + 1)} · {cluster.name}
                    </span>
                  ) : null}
                </figure>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
