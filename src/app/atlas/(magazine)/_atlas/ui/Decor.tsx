import type { ReactNode } from 'react';

import { markdownInlineText as plain } from '@generaltranslation/ui/lib/markdown-inline-text';

import type { Story } from '../content';
import type { Block } from '../parse';
import Inline from './Inline';
import { splitTitle } from '../stories';

/* The magazine's text decorations, set over each story's own layout in the
   magazine edition (Reader.tsx, decorations.css): each story's headline and
   the mark over each section head. The drop cap is a class on the first
   paragraph (leadOf, gtm-lead). */

/** The story's first paragraph, which opens on the drop cap. */
export function leadOf(blocks: Block[]): number {
  return blocks.findIndex((b) => b.kind === 'para');
}

/** A paragraph too short to run three lines beside a drop cap, which takes a two-line one (decorations.css, data-short). */
export function isShort(block: Block | undefined): boolean {
  return block?.kind === 'para' && plain(block.inline).length < 120;
}

function Rays({ count, d }: { count: number; d: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={d} transform={`rotate(${(360 * i) / count} 21 21)`} />
      ))}
    </>
  );
}

const NUTCRACKER_MARKS: readonly ReactNode[] = [
  <>
    <path d='M10 35V14a11 11 0 0 1 22 0v21M6 39h30M8 35h26M19 3l2-2 2 2' />
    <circle cx='21' cy='15' r='8' />
    <path d='M21 9v6l4 2M15 15h1m10 0h1m-6 5v1M21 23v6M13 24v9m16-9v9' />
    <circle className='gtm-mark-dot' cx='21' cy='30' r='2.8' />
  </>,
  <>
    <path d='M21 13Q14 6 5 8v23q9-2 16 4 7-6 16-4V8q-9-2-16 5v22M5 12H2v22q9-1 17 3h4q8-4 17-3V12h-3' />
    <path d='M9 14q4 0 8 3m-8 2q4 0 8 3m-8 2 5 1m11-3q3-2 8-3m-8 8q3-2 8-3M29 8v8l2-2 2 1V8' />
  </>,
  <>
    <path d='M12 31V10l20-5v22M12 16l20-5' />
    <path className='gtm-mark-dot' d='M12 16v-6l20-5v6Z' />
    {[0, 1].map((i) => (
      <ellipse
        key={i}
        className='gtm-mark-dot'
        cx={7 + i * 20}
        cy={32 - i * 4}
        rx='5.7'
        ry='3.8'
        transform={`rotate(-22 ${7 + i * 20} ${32 - i * 4})`}
      />
    ))}
    <path d='M5 7v7m-3-4h6M35 32v8m-4-4h8' />
  </>,
  <>
    <Rays count={6} d='M21 21V2M17 5l4 5 4-5M15 9l6 6 6-6M21 14l6 3.5' />
    <circle cx='21' cy='21' r='3' className='gtm-mark-dot' />
  </>,
];

const EUCLID_MARKS: readonly ReactNode[] = [
  <>
    <circle cx='14.5' cy='22' r='12.5' />
    <circle cx='27' cy='22' r='12.5' />
    <path d='M2 22H40M20.75 3v36' strokeDasharray='1 3' />
    <path
      d='m14.5 22 6.25-10.83L27 22Z'
      fill='currentColor'
      fillOpacity='.22'
      strokeWidth='2'
    />
    <circle className='gtm-mark-dot' cx='20.75' cy='11.17' r='2' />
  </>,
  <>
    <path d='M21 2v4M4 14q12 0 17-9 5 9 17 9l-3 3H7ZM11 17v5m20-5v5M3 26q9 0 12-5h12q3 5 12 5l-4 3H7ZM9 29v8m6-8v8m12-8v8m6-8v8M4 37h34M17 17v4m8-4v4' />
    <path d='M15 11h12M19 37v-4h4v4' />
  </>,
  <>
    <path d='M12 22L18.48 13.36 30 22ZM12 22V40H30V22M12 22L3.36 15.52 9.84 6.88 18.48 13.36 27.12 1.84 38.64 10.48 30 22M18.48 13.36V40' />
    <path
      d='M12 22L30 40M12 40L30 22M3.36 15.52 30 22M12 22L38.64 10.48'
      strokeWidth='.9'
    />
  </>,
];

const DOCS_MARKS: readonly ReactNode[] = [
  <path d='M3 12L21 3l18 9-18 9ZM3 21l18 9 18-9M3 30l18 9 18-9M10 16l-7 5m29-5 7 5M10 25l-7 5m29-5 7 5M13 12l8-4 8 4-8 4Z' />,
  <path d='M4 4h12v9H4zM26 29h12v9H26zM16 8h12a6 6 0 0 1 0 12H14a7 7 0 0 0 0 14h8l-4-4m4 4-4 4' />,
  <path d='M3 5h36v32H3ZM3 12h36M13 12v25M18 18h16M18 23h16M18 28h10M7 8h1m3 0h1' />,
  <>
    <path d='M2 21Q21-4 40 21 21 46 2 21Z' />
    <circle cx='21' cy='21' r='9' />
    <circle cx='21' cy='21' r='4' className='gtm-mark-dot' />
  </>,
  <Rays count={8} d='M21 21Q18 12 21 2Q24 12 21 21Z' />,
  <path d='M4 9l3 3 5-6m5 3h21M4 21l3 3 5-6m5 3h21M4 33l3 3 5-6m5 3h15' />,
  <path d='M17 4H4v34h13M25 4h13v34H25M15 16l-6 5 6 5m12-10 6 5-6 5M24 11l-6 20' />,
  <path d='M21 2Q22 20 40 21 22 22 21 40 20 22 2 21 20 20 21 2ZM32 4v8m-4-4h8M8 30v8m-4-4h8' />,
];

const PROOF_MARKS: readonly ReactNode[] = [
  <path d='M6 36l6-18L31 3l8 8-15 19ZM6 36l11-11M13 18l11 11M27 7l8 8M4 39h34' />,
  DOCS_MARKS[1],
  <path d='M3 8h36M3 16h23M3 25h12m12 0h12M15 35l6-13 6 13M21 19V8' />,
  DOCS_MARKS[6],
  <path d='M6 5h24v28H6ZM11 10h14M11 16h14M11 22h8M12 38h24V10M24 26l8-8' />,
  <path d='M6 4h30v7M6 4v7m15-7v34m-7 0h14M12 15H7a5 5 0 0 0 0 10h5M30 15h5a5 5 0 0 1 0 10h-5' />,
];

const FUMA_MARKS: readonly ReactNode[] = [
  <Rays count={12} d='M21 21Q10 17 17 3Q25 7 21 21Z' />,
  <path d='M3 5h36v25H3ZM16 30v6m10-6v6m-15 1h20M9 12l6 5-6 5m10 0h9' />,
  <>
    <circle cx='21' cy='21' r='6' />
    <Rays count={6} d='M21 15V9a3 3 0 1 0-0.1 0' />
  </>,
  DOCS_MARKS[0],
  <path d='M4 12l17-9 17 9v18l-17 9-17-9ZM4 12l17 9 17-9M21 21v18M13 8l17 9v8' />,
  DOCS_MARKS[2],
  <>
    <path d='M24 4A17 17 0 1 0 38 29 15 15 0 0 1 24 4Z' />
    <path d='M32 7v13m-6-6h12M15 23v6m-3-3h6' />
  </>,
];

const ornaments: Record<string, readonly ReactNode[]> = {
  'the-nutcracker': NUTCRACKER_MARKS,
  'translating-euclid': EUCLID_MARKS,
  'designing-docs-for-humans': DOCS_MARKS,
  'rewriting-our-docs': PROOF_MARKS,
  'fuma-nama': FUMA_MARKS,
};

export function Mark({ slug, n = 0 }: { slug: string; n?: number }) {
  const marks = ornaments[slug] ?? DOCS_MARKS;
  return (
    <svg className='gtm-mark' viewBox='0 0 42 42' aria-hidden='true'>
      {marks[n % marks.length]}
    </svg>
  );
}

/* Each story's headline in its own hand: as written, with any italics it
   marks; Designing docs with the people it is for in its accent's italics;
   Rewriting docs with a proofreader's caret after "humans" and "and agents"
   set in red as the insertion. A title with a colon gives its first part
   here and the rest to the line under it (splitTitle). */
export function Headline({ story }: { story: Story }) {
  const main = splitTitle(story.title)?.[0];
  if (main) return <>{main}</>;
  if (story.slug === 'rewriting-our-docs') {
    const m = /^(.*?)\s+(and agents)$/.exec(story.title);
    if (m) {
      // the caret holds to the word it follows, so the insertion never opens a line on its own
      const before = m[1]!.split(' ');
      const last = before.pop();
      return (
        <>
          {before.join(' ')}{' '}
          <span className='gtm-insert-at'>
            {last}
            <svg className='gtm-caret' viewBox='0 0 24 30' aria-hidden='true'>
              <path d='M3 28 L12 6 L21 28' />
            </svg>
          </span>{' '}
          <em className='gtm-insert'>{m[2]}</em>
        </>
      );
    }
  }
  if (story.slug === 'designing-docs-for-humans') {
    const m = /^(.*)\s+(\S+)$/.exec(story.title);
    if (m)
      return (
        <>
          {m[1]} <em className='gtm-accent'>{m[2]}</em>
        </>
      );
  }
  return <Inline nodes={story.titleInline} />;
}
