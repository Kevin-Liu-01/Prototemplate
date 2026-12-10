'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';

type Place = { title: string; code: string; note: string; lang?: string };

/** Lines from one side's `count` rows to the middle, in the connector's 100 by 100 box. */
const branches = (count: number, side: 'in' | 'out') =>
  Array.from({ length: count }, (_, i) => {
    const at = ((i + 0.5) / count) * 100;
    return side === 'in'
      ? `M0,${at} C45,${at} 55,50 100,50`
      : `M0,50 C45,50 55,${at} 100,${at}`;
  });

function Connector({ count, side }: { count: number; side: 'in' | 'out' }) {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 100 100'
      preserveAspectRatio='none'
      className='hidden size-full overflow-visible sm:block'
    >
      {branches(count, side).map((d) => (
        <path
          key={d}
          d={d}
          fill='none'
          stroke='var(--fig-accent-line)'
          strokeWidth='1.5'
          vectorEffect='non-scaling-stroke'
        />
      ))}
    </svg>
  );
}

function PlaceList({ places }: { places: Place[] }) {
  return (
    <ul
      className='grid sm:grid-rows-[repeat(var(--rows),minmax(0,1fr))]'
      style={{ '--rows': places.length } as React.CSSProperties}
    >
      {places.map((p, i) => (
        <li
          key={p.title}
          className={`flex flex-col justify-center gap-1 py-3 ${i > 0 ? 'border-t border-(--fig-hair)' : ''}`}
        >
          <span className='text-[14px] text-(--fig-ink)'>{p.title}</span>
          <code
            lang={p.lang}
            className='font-mono text-[12px] leading-5 break-words text-(--fig-muted)'
          >
            {p.code}
          </code>
          <span className='text-[12px] text-(--fig-gutter)'>{p.note}</span>
        </li>
      ))}
    </ul>
  );
}

/** Two ways to make a message, and the three places it goes, with the message in the middle. */
export default function MessageFlow() {
  const gt = useGT();
  const sources: Place[] = [
    {
      title: gt('Source file'),
      code: 't`Total: ${num({ price }, { style: "currency", currency })}`',
      note: gt('a tagged template the compiler can read'),
    },
    {
      title: gt('Or an ICU string'),
      code: TRANSLATOR_SEES.icu,
      note: gt('read once'),
    },
  ];
  const outputs: Place[] = [
    {
      title: gt('Catalog'),
      code: 'key = hash(tree)',
      note: gt('one key, however the message was spelled'),
    },
    {
      title: gt('Translator'),
      code: TRANSLATOR_SEES.treeIcu,
      note: gt('the sentence in ICU, and nothing to break'),
    },
    {
      title: gt('Runtime'),
      code: `Total: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(12.5)}`,
      note: gt('handed to Intl with no parsing'),
      lang: 'en-US',
    },
  ];

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u32.webp'
      label={gt(
        'A message, its tree and its formats, between the source file and the catalog, the translator and the runtime'
      )}
      palette={ICU_PALETTE}
      testId='message-flow'
    >
      <div className='grid gap-y-3 sm:grid-cols-[minmax(0,1fr)_40px_minmax(0,1.3fr)_40px_minmax(0,1fr)] sm:gap-y-0'>
        <PlaceList places={sources} />
        <Connector count={2} side='in' />
        <div className='flex flex-col gap-4 self-center border-y border-(--fig-accent-line) py-4 sm:mx-3'>
          <div className='text-[15px] font-medium text-(--fig-accent-line)'>
            {gt('Message')}
          </div>
          <div className='grid gap-1'>
            <span className='font-mono text-[12px] text-(--fig-ink)'>tree</span>
            <code className='font-mono text-[12px] leading-5 break-all text-(--fig-muted)'>
              {JSON.stringify(TRANSLATOR_SEES.tree)}
            </code>
            <span className='text-[12px] text-(--fig-gutter)'>
              {gt('what the message says')}
            </span>
          </div>
          <div className='grid gap-1'>
            <span className='font-mono text-[12px] text-(--fig-ink)'>
              formats
            </span>
            <code className='font-mono text-[12px] leading-5 break-words text-(--fig-muted)'>
              {'{ price: { currency } }'}
            </code>
            <span className='text-[12px] text-(--fig-gutter)'>
              {gt('what only the app knows')}
            </span>
          </div>
        </div>
        <Connector count={3} side='out' />
        <PlaceList places={outputs} />
      </div>
    </Ground>
  );
}
