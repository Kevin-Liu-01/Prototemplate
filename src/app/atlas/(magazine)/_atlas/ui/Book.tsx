'use client';

import { memo, useId, type CSSProperties } from 'react';

import type { MagazineIssue, StoryCard } from '../content';
import { COVERS, FALLBACK_COVER } from '../covers';
import { magazineName, type Lang } from '../stories';
import { issueMonth, pad, paleOf } from '../riffle/print';
import MagazineFace from './MagazineFace';
import MapSheet, { MapFrame } from './MapSheet';

type BookStory = Pick<StoryCard, 'slug' | 'n' | 'cover' | 'date'>;

type Props = {
  story: BookStory;
  title: string;
  lang: Pick<Lang, 'code' | 'dir'>;
  preview: boolean;
  /** The chosen magazine in a row. */
  on?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Hidden from screen readers where a link beside it already names the story, as on the rack. */
  decorative?: boolean;
  /** The magazine's inside, printed on the page under its front, which shows when a corner lifts. */
  issue?: MagazineIssue;
};

/** Spine thickness in CSS pixels before the stack scales it. */
export const MAGAZINE_DEPTH = 5;

function MagazinePage({ story, title, lang, issue, preview }: Props) {
  return (
    <>
      {issue ? (
        <InsidePage
          story={story}
          title={title}
          lang={lang}
          issue={issue}
          preview={preview}
        />
      ) : null}
      <MagazineFace story={story} title={title} lang={lang} />
      {issue ? <PageCurl n={story.n} /> : null}
    </>
  );
}

/* Each issue folds its corner a little differently: the crease's slope (the
   fold's width and height against the peel, front-page.css) and which way
   its tip turns. `edge` is the curl's free edges, from one end of the crease
   round the tip to the other; `outline` closes them along the crease. */
const FOLDS = [
  {
    x: 1.08,
    y: 0.93,
    edge: 'M100 0 Q48 10 14 7 Q8 6 7 13 Q17 44 0 100',
    outline: 'M0 100 L100 0 Q48 10 14 7 Q8 6 7 13 Q17 44 0 100 Z',
  },
  {
    x: 0.94,
    y: 1.07,
    edge: 'M0 100 Q10 48 7 14 Q6 8 13 7 Q44 17 100 0',
    outline: 'M100 0 L0 100 Q10 48 7 14 Q6 8 13 7 Q44 17 100 0 Z',
  },
  {
    x: 1.03,
    y: 0.97,
    edge: 'M0 100 Q12 44 9 12 Q8 6 14 6 Q40 14 100 0',
    outline: 'M100 0 L0 100 Q12 44 9 12 Q8 6 14 6 Q40 14 100 0 Z',
  },
  {
    x: 0.96,
    y: 1.03,
    edge: 'M100 0 Q44 12 12 9 Q6 8 6 14 Q14 40 0 100',
    outline: 'M0 100 L100 0 Q44 12 12 9 Q6 8 6 14 Q14 40 0 100 Z',
  },
] as const;

/** The fold an issue's corner takes. */
const foldOf = (n: number) => FOLDS[n % FOLDS.length] ?? FOLDS[0];

/* The lifted corner as a page curls back: the back of the cover, pale paper
   tinted with the cover's color (--flap, paleOf), folded over the front along the
   fold. Its two free edges bow in unevenly and its tip rounds off, as a
   curled sheet's do; it catches the light just past the crease and dims
   toward the tip. The crease draws no line: the inside page under the fold
   is only a little shaded where the lifted paper keeps the light off it,
   and in the dark theme the curl lays a soft shade beside it. Drawn in a
   100 unit square that front-page.css sizes to the peel (--peel), so it
   grows with the lift. */
function PageCurl({ n }: { n: number }) {
  const id = useId().replace(/:/g, '');
  const { edge, outline } = foldOf(n);
  return (
    <svg
      className='gtp-mag-flap'
      viewBox='0 0 100 100'
      preserveAspectRatio='none'
      aria-hidden='true'
    >
      <defs>
        {/* the stops take their colors from front-page.css (.gtp-mag-flap stop) */}
        <linearGradient
          id={`${id}u`}
          className='gtp-mag-flap-under'
          gradientUnits='userSpaceOnUse'
          x1='50'
          y1='50'
          x2='100'
          y2='100'
        >
          <stop offset='0' />
          <stop offset='0.3' />
          <stop offset='1' />
        </linearGradient>
        <linearGradient
          id={`${id}b`}
          className='gtp-mag-flap-paper'
          gradientUnits='userSpaceOnUse'
          x1='50'
          y1='50'
          x2='6'
          y2='6'
        >
          <stop offset='0' />
          <stop offset='0.2' />
          <stop offset='0.62' />
          <stop offset='1' />
        </linearGradient>
        <filter id={`${id}s`} x='-20%' y='-20%' width='140%' height='140%'>
          <feGaussianBlur stdDeviation='2.4' />
        </filter>
        {/* the curl's own side of the crease, so its shade falls on the cover and never across the crease */}
        <clipPath id={`${id}c`}>
          <path d='M-20 -20 L120 -20 L100 0 L0 100 L-20 120 Z' />
        </clipPath>
      </defs>
      <path d='M0 100 L100 0 L100 100 Z' fill={`url(#${id}u)`} />
      <g clipPath={`url(#${id}c)`}>
        <path
          className='gtp-mag-flap-cast'
          d={outline}
          transform='translate(3 3)'
          filter={`url(#${id}s)`}
        />
      </g>
      <path d={outline} fill={`url(#${id}b)`} />
      <path className='gtp-mag-flap-edge' d={edge} />
    </svg>
  );
}

const InsidePage = memo(function InsidePage({
  story,
  title,
  lang,
  issue,
  preview,
}: {
  story: BookStory;
  title: string;
  lang: Pick<Lang, 'code'>;
  issue: MagazineIssue;
  preview: boolean;
}) {
  const spec = COVERS[story.slug] ?? FALLBACK_COVER;
  // the story's own place and road in its accent, or in its cover's ink where it has none, so they stand clear of the sea
  const accent = spec.accent;
  return (
    <div
      className='gtp-mag-inside'
      style={
        {
          '--accent': accent,
          '--map-sea': spec.board,
          '--map-ink': spec.paper,
        } as CSSProperties
      }
      aria-hidden='true'
    >
      {preview ? (
        <MapSheet
          sheet={issue.sheet}
          n={pad(story.n)}
          title={magazineName(story.slug, title, lang.code)}
          month={issueMonth(story.date, lang.code)}
        />
      ) : (
        <MapFrame />
      )}
      <i className='gtp-mag-mottle' aria-hidden='true' />
      <i className='gtp-mag-grain' aria-hidden='true' />
    </div>
  );
});

export default function Book({
  story,
  title,
  lang,
  preview,
  on = false,
  className,
  style,
  decorative = false,
  issue,
}: Props) {
  const spec = COVERS[story.slug] ?? FALLBACK_COVER;
  const vars = {
    '--board': spec.board,
    '--band': spec.accent,
    '--ink': spec.paper,
    '--bd': `${MAGAZINE_DEPTH}px`,
    '--flap': paleOf(spec.board),
    '--fold-x': foldOf(story.n).x,
    '--fold-y': foldOf(story.n).y,
    ...style,
  } as CSSProperties;
  return (
    <div
      className={['gtp-book', 'gtp-mag', className].filter(Boolean).join(' ')}
      data-on={on}
      style={vars}
      aria-hidden={decorative || undefined}
    >
      <div className='gtp-book-board'>
        <div className='gtp-book-front'>
          <MagazinePage
            story={story}
            title={title}
            lang={lang}
            preview={preview}
            issue={issue}
          />
        </div>
      </div>

      {/* the spine: the issue's number and name, then Atlas and the month at the foot */}
      <div className='gtp-book-face gtp-book-spine'>
        <b>{pad(story.n)}</b>
        <span className='gtp-mag-spine-name' lang={lang.code} dir={lang.dir}>
          {magazineName(story.slug, title, lang.code)}
        </span>
        <span>Atlas</span>
        <span>{issueMonth(story.date, lang.code)}</span>
      </div>
      <div className='gtp-book-face gtp-book-fore' />
      <div className='gtp-book-face gtp-book-head' />
      <div className='gtp-book-face gtp-book-tail' />
    </div>
  );
}
