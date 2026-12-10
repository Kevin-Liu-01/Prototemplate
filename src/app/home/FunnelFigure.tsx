import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';
import { PREVIOUS_MARK_PICTURE_NOTE } from '@/lib/previous-mark';

import { funnelLayout } from './funnel';
import type { Box } from './funnel';
import type { Cell } from './cells';
import { FUNNEL } from './cells';

/**
 * The distillation, drawn with the real captures: the field of every
 * direction built (the retired ones under the hatch), the three sites
 * cascaded, and the site that shipped, inside one corridor that narrows at
 * each throat. The cells are drawing, not links: the direction rows beside
 * or under the figure carry every link at a full row's height. One layout
 * draws it across the page (`h`, the pane) or down it (`v`, inline on a
 * narrow stage).
 */

function Drawing({ cells, dir }: { cells: readonly Cell[]; dir: 'h' | 'v' }) {
  const L = funnelLayout(cells, dir);
  const hatch = `hm-fnl-hatch-${dir}`;
  const pct = (b: Box, edge: 'bottom' | 'top'): CSSProperties => ({
    left: `${((b.x + b.w / 2) / L.w) * 100}%`,
    top: `${((edge === 'bottom' ? b.y + b.h : b.y) / L.h) * 100}%`,
  });
  return (
    <div className={cn('hm-fnl', `is-${dir}`)} style={{ aspectRatio: `${L.w} / ${L.h}` }}>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} className='hm-fnl-svg' aria-hidden='true'>
        <defs>
          <pattern id={hatch} width='6' height='6' patternUnits='userSpaceOnUse' patternTransform='rotate(-45)'>
            <line className='hm-fnl-hatchline' x1='0.5' x2='0.5' y1='0' y2='6' />
          </pattern>
        </defs>
        {L.shoulders.map((points) => (
          <polygon key={points} className='hm-fnl-shoulder' points={points} fill={`url(#${hatch})`} />
        ))}
        {L.walls.map((d) => (
          <path key={d} className='hm-fnl-wall' d={d} />
        ))}
        {L.cells.map((c) => (
          <g key={c.slug} className={cn('hm-fnl-cell', `is-${c.stage}`)}>
            <image className='is-light' href={c.thumb.light} x={c.x} y={c.y} width={c.w} height={c.h} preserveAspectRatio='xMidYMin slice' />
            {c.thumb.dark !== c.thumb.light ? (
              <image className='is-dark' href={c.thumb.dark} x={c.x} y={c.y} width={c.w} height={c.h} preserveAspectRatio='xMidYMin slice' />
            ) : null}
            {c.stage === 'retired' ? <rect className='hm-fnl-veil' x={c.x} y={c.y} width={c.w} height={c.h} fill={`url(#${hatch})`} /> : null}
            <rect className='hm-fnl-frame' x={c.x + 0.5} y={c.y + 0.5} width={c.w - 1} height={c.h - 1} rx='2' />
          </g>
        ))}
      </svg>
      <p className='hm-fnl-cap' style={pct(L.stages.field, 'bottom')}>
        <b>{FUNNEL.built}</b> built, <b>{FUNNEL.retired}</b> retired
      </p>
      <p className='hm-fnl-cap' style={pct(L.stages.sites, 'bottom')}>
        <b>{FUNNEL.sites}</b> full sites
      </p>
      <p className='hm-fnl-cap' style={pct(L.stages.shipped, 'bottom')}>
        <b>1</b> shipped
      </p>
    </div>
  );
}

export function FunnelFigure({ cells, dir, className }: { cells: readonly Cell[]; dir: 'h' | 'v'; className?: string }) {
  return (
    <figure className={cn('hm-fnl-fig', className)} data-previous-mark=''>
      <Drawing cells={cells} dir={dir} />
      <figcaption className='hm-fnl-note'>Retired directions: {PREVIOUS_MARK_PICTURE_NOTE}</figcaption>
    </figure>
  );
}
