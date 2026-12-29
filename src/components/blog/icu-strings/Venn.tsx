import React from 'react';

import DitherFit from '@/components/shared/DitherFit';

/** Which part of the drawing a region's label sits in, and so which shape fills when it is picked. */
export type VennArea = 'left' | 'lens' | 'right';

export type VennRegion = {
  /** Where the label group is centred, as percentages of the drawing. */
  at: [x: number, y: number];
  /** Its width, as a percentage of the drawing. */
  width: number;
  area: VennArea;
  title: string;
  items: string[];
};

// Circles at x 230 and 470, r 190, meet at x 350, 147.3 above and below the centre line.
const TOP = 'M350,52.69';
const BOTTOM = '350,347.31';
const LENS = `${TOP} A190,190 0 0 1 ${BOTTOM} A190,190 0 0 1 350,52.69 Z`;
const SHAPES: Record<VennArea, string> = {
  left: `${TOP} A190,190 0 1 0 ${BOTTOM} A190,190 0 0 1 350,52.69 Z`,
  right: `${TOP} A190,190 0 1 1 ${BOTTOM} A190,190 0 0 0 350,52.69 Z`,
  lens: LENS,
};

const FADE =
  'transition-[opacity,color] duration-300 motion-reduce:transition-none';

/**
 * Two circles in a 700 by 400 drawing, the lens between them dithered.
 * The picked region fills in the accent band, and each label is a button that picks it.
 */
export default function Venn({
  id,
  regions,
  left,
  right,
  pick,
  label,
}: {
  id: string;
  regions: VennRegion[];
  left: { label: string };
  right: { label: string; accent?: boolean };
  pick: { active: number; onPick: (i: number) => void };
  /** The accessible name of the group of regions. */
  label: string;
}) {
  const lit = (i: number) => i === pick.active;
  const rightTone = right.accent
    ? 'var(--fig-accent-line)'
    : 'var(--fig-muted)';
  const regionProps = (i: number) => ({
    type: 'button' as const,
    'aria-pressed': lit(i),
    onClick: () => pick.onPick(i),
    'data-testid': `${id}-region-${i}`,
  });
  const focus =
    'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink)';
  return (
    <div role='group' aria-label={label}>
      <div className='relative mt-10 hidden aspect-[7/4] sm:block'>
        <svg
          aria-hidden='true'
          viewBox='0 0 700 400'
          className='absolute inset-0 size-full overflow-visible'
        >
          <DitherFit />
          <defs>
            <pattern
              id={`${id}-dots`}
              width='8'
              height='8'
              patternUnits='userSpaceOnUse'
            >
              {[
                [0, 0],
                [4, 4],
              ].map(([x, y]) => (
                <rect
                  key={`${x}${y}`}
                  x={x}
                  y={y}
                  width='2'
                  height='2'
                  fill='var(--fig-accent-line)'
                />
              ))}
            </pattern>
          </defs>
          <path d={LENS} fill={`url(#${id}-dots)`} opacity='0.4' />
          {regions.map((r, i) => (
            <path
              key={r.title + r.at.join()}
              d={SHAPES[r.area]}
              fill='var(--fig-accent-band-strong)'
              className={FADE}
              style={{ opacity: lit(i) ? 1 : 0 }}
            />
          ))}
          <circle
            cx='230'
            cy='200'
            r='190'
            fill='none'
            stroke='var(--fig-accent-line)'
            strokeWidth='1.5'
          />
          <circle
            cx='470'
            cy='200'
            r='190'
            fill='none'
            stroke={rightTone}
            strokeWidth='1.5'
          />
        </svg>
        <span className='absolute top-[-8%] left-[33%] -translate-x-1/2 text-[14px] whitespace-nowrap text-(--fig-accent-line)'>
          {left.label}
        </span>
        <span
          className='absolute top-[-8%] left-[67%] -translate-x-1/2 text-[14px] whitespace-nowrap'
          style={{ color: rightTone }}
        >
          {right.label}
        </span>
        {regions.map((r, i) => (
          <button
            key={r.title + r.at.join()}
            {...regionProps(i)}
            className={`absolute -translate-1/2 rounded-md p-1 text-center ${focus}`}
            style={{
              left: `${r.at[0]}%`,
              top: `${r.at[1]}%`,
              width: `${r.width}%`,
            }}
          >
            <RegionText region={r} on={lit(i)} />
          </button>
        ))}
      </div>

      <div className='grid sm:hidden'>
        {regions.map((r, i) => (
          <button
            key={r.title + r.at.join()}
            {...regionProps(i)}
            className={`border-t border-(--fig-hair) py-3 pl-3 text-left transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none ${focus}`}
            style={{
              boxShadow: `inset 2px 0 ${lit(i) ? 'var(--fig-accent-line)' : 'transparent'}`,
              backgroundColor: lit(i)
                ? 'var(--fig-accent-band)'
                : 'transparent',
            }}
          >
            <RegionText region={r} on={lit(i)} />
          </button>
        ))}
      </div>
    </div>
  );
}

function RegionText({ region: r, on }: { region: VennRegion; on: boolean }) {
  return (
    <>
      <span
        className={`block text-[15px] font-medium ${FADE} ${on ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
      >
        {r.title}
      </span>
      <span
        className={`mt-1.5 grid gap-0.5 text-[15px] leading-snug ${FADE} ${on ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
      >
        {r.items.map((item) => (
          <span key={item} className='block'>
            {item}
          </span>
        ))}
      </span>
    </>
  );
}
