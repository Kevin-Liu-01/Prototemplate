import React from 'react';

/** Which part of the drawing a region's label sits in, and so which shape fills when it is picked. */
export type VennArea = 'left' | 'lens' | 'lensTop' | 'lensBottom' | 'right';

export type VennRegion = {
  /** Where the label group is centred, as percentages of the drawing. */
  at: [x: number, y: number];
  /** Its width, as a percentage of the drawing. */
  width: number;
  area: VennArea;
  title: string;
  items: string[];
  note?: string;
  /** A smaller title, for a region inside the narrow lens. */
  small?: boolean;
};

// Circles at x 230 and 470, r 190, meet at x 350, 147.3 above and below the centre line.
const TOP = 'M350,52.69';
const BOTTOM = '350,347.31';
const LENS = `${TOP} A190,190 0 0 1 ${BOTTOM} A190,190 0 0 1 350,52.69 Z`;
const SHAPES: Record<VennArea, { d: string; clip?: 'top' | 'bottom' }> = {
  left: { d: `${TOP} A190,190 0 1 0 ${BOTTOM} A190,190 0 0 1 350,52.69 Z` },
  right: { d: `${TOP} A190,190 0 1 1 ${BOTTOM} A190,190 0 0 0 350,52.69 Z` },
  lens: { d: LENS },
  lensTop: { d: LENS, clip: 'top' },
  lensBottom: { d: LENS, clip: 'bottom' },
};

const FADE =
  'transition-[opacity,color] duration-300 motion-reduce:transition-none';

/**
 * Two circles in a 700 by 400 drawing, the lens between them dithered; `split` rules the lens in two.
 * The picked region fills in the accent band and its label lights; each label is a button that picks it.
 */
export default function Venn({
  id,
  regions,
  left,
  right,
  active,
  onPick,
  label,
  split = false,
}: {
  id: string;
  regions: VennRegion[];
  left: { label: string; dashed?: boolean };
  right: { label: string };
  active: number;
  onPick: (i: number) => void;
  /** The accessible name of the group of region buttons. */
  label: string;
  split?: boolean;
}) {
  const button = (i: number) => ({
    'aria-pressed': i === active,
    onClick: () => onPick(i),
    'data-testid': `${id}-region-${i}`,
  });
  return (
    <div role='group' aria-label={label}>
      <div className='relative mt-10 hidden aspect-[7/4] sm:block'>
        <svg
          aria-hidden='true'
          viewBox='0 0 700 400'
          className='absolute inset-0 size-full overflow-visible'
        >
          <defs>
            <pattern
              id={`${id}-dots`}
              width='4'
              height='4'
              patternUnits='userSpaceOnUse'
            >
              {[
                [0, 0],
                [2, 2],
              ].map(([x, y]) => (
                <rect
                  key={`${x}${y}`}
                  x={x}
                  y={y}
                  width='1'
                  height='1'
                  fill='var(--fig-accent-line)'
                />
              ))}
            </pattern>
            <clipPath id={`${id}-top`}>
              <rect x='0' y='0' width='700' height='200' />
            </clipPath>
            <clipPath id={`${id}-bottom`}>
              <rect x='0' y='200' width='700' height='200' />
            </clipPath>
          </defs>
          <path d={LENS} fill={`url(#${id}-dots)`} opacity='0.4' />
          {regions.map((r, i) => {
            const shape = SHAPES[r.area];
            return (
              <path
                key={r.title + r.at.join()}
                d={shape.d}
                clipPath={shape.clip ? `url(#${id}-${shape.clip})` : undefined}
                fill='var(--fig-accent-band-strong)'
                className={FADE}
                style={{ opacity: i === active ? 1 : 0 }}
              />
            );
          })}
          {split ? (
            <line
              x1='280'
              y1='200'
              x2='420'
              y2='200'
              stroke='var(--fig-ink)'
              strokeWidth='1.5'
            />
          ) : null}
          <circle
            cx='230'
            cy='200'
            r='190'
            fill='none'
            stroke='var(--fig-accent-line)'
            strokeWidth='1.5'
            strokeDasharray={left.dashed ? '6 5' : undefined}
          />
          <circle
            cx='470'
            cy='200'
            r='190'
            fill='none'
            stroke='var(--fig-muted)'
            strokeWidth='1.5'
          />
        </svg>
        <span className='absolute top-[-8%] left-[33%] -translate-x-1/2 text-[14px] whitespace-nowrap text-(--fig-accent-line)'>
          {left.label}
        </span>
        <span className='absolute top-[-8%] left-[67%] -translate-x-1/2 text-[14px] whitespace-nowrap text-(--fig-muted)'>
          {right.label}
        </span>
        {regions.map((r, i) => (
          <button
            key={r.title + r.at.join()}
            type='button'
            {...button(i)}
            className='absolute -translate-1/2 cursor-pointer rounded-md p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink)'
            style={{
              left: `${r.at[0]}%`,
              top: `${r.at[1]}%`,
              width: `${r.width}%`,
            }}
          >
            <RegionText region={r} on={i === active} />
          </button>
        ))}
      </div>

      <div className='grid sm:hidden'>
        {regions.map((r, i) => (
          <button
            key={r.title + r.at.join()}
            type='button'
            {...button(i)}
            className='cursor-pointer border-t border-(--fig-hair) py-3 pl-3 text-left transition-[background-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none'
            style={{
              boxShadow: `inset 2px 0 ${i === active ? 'var(--fig-accent-line)' : 'transparent'}`,
              backgroundColor:
                i === active ? 'var(--fig-accent-band)' : 'transparent',
            }}
          >
            <RegionText region={r} on={i === active} />
          </button>
        ))}
      </div>
    </div>
  );
}

function RegionText({ region: r, on }: { region: VennRegion; on: boolean }) {
  const size = r.small ? 'text-[14px]' : 'text-[15px]';
  return (
    <>
      <span
        className={`block font-medium ${size} ${FADE} ${on ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
      >
        {r.title}
      </span>
      <span
        className={`mt-1.5 grid gap-0.5 leading-snug ${size} ${FADE} ${on ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
      >
        {r.items.map((item) => (
          <span key={item} className='block'>
            {item}
          </span>
        ))}
      </span>
      {r.note ? (
        <span className='mt-1 block text-[14px] leading-snug text-(--fig-gutter)'>
          {r.note}
        </span>
      ) : null}
    </>
  );
}
