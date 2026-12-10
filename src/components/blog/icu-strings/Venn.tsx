import React from 'react';

export type VennRegion = {
  /** Where the label group is centred, as percentages of the drawing. */
  at: [x: number, y: number];
  /** Its width, as a percentage of the drawing. */
  width: number;
  title: string;
  tone: 'accent' | 'ink' | 'muted';
  items: string[];
  note?: string;
  /** A smaller title, for a region inside the narrow lens. */
  small?: boolean;
};

const TONE = {
  accent: 'text-(--fig-accent-line)',
  ink: 'text-(--fig-ink)',
  muted: 'text-(--fig-muted)',
};

/** Two circles in a 700 by 400 drawing, the lens between them dithered; `split` rules the lens in two. */
export default function Venn({
  id,
  regions,
  left,
  right,
  split = false,
}: {
  id: string;
  regions: VennRegion[];
  left: { label: string; dashed?: boolean };
  right: { label: string };
  split?: boolean;
}) {
  return (
    <>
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
                [2, 0],
                [0, 2],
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
            <clipPath id={`${id}-left`}>
              <circle cx='230' cy='200' r='190' />
            </clipPath>
          </defs>
          <circle
            cx='470'
            cy='200'
            r='190'
            fill={`url(#${id}-dots)`}
            clipPath={`url(#${id}-left)`}
          />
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
        <span className='absolute top-[-8%] left-[33%] -translate-x-1/2 text-[13px] whitespace-nowrap text-(--fig-accent-line)'>
          {left.label}
        </span>
        <span className='absolute top-[-8%] left-[67%] -translate-x-1/2 text-[13px] whitespace-nowrap text-(--fig-muted)'>
          {right.label}
        </span>
        {regions.map((r) => (
          <div
            key={r.title + r.at.join()}
            className='absolute -translate-1/2 text-center'
            style={{
              left: `${r.at[0]}%`,
              top: `${r.at[1]}%`,
              width: `${r.width}%`,
            }}
          >
            <div
              className={`font-medium ${r.small ? 'text-[13px]' : 'text-[14px]'} ${TONE[r.tone]}`}
            >
              {r.title}
            </div>
            <ul
              className={`mt-1.5 grid gap-0.5 leading-snug text-(--fig-ink) ${r.small ? 'text-[14px]' : 'text-[15px]'}`}
            >
              {r.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {r.note ? (
              <div className='mt-1 text-[12px] text-(--fig-gutter)'>
                {r.note}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className='grid gap-5 sm:hidden'>
        {regions.map((r) => (
          <div
            key={r.title + r.at.join()}
            className='border-t border-(--fig-hair) pt-3'
          >
            <div className={`text-[14px] font-medium ${TONE[r.tone]}`}>
              {r.title}
            </div>
            <ul className='mt-1.5 grid gap-0.5 text-[15px] text-(--fig-ink)'>
              {r.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {r.note ? (
              <div className='mt-1 text-[12px] text-(--fig-gutter)'>
                {r.note}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
