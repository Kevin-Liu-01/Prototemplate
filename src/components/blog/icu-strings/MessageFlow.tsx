'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';

type Place = { title: string; code: string; note: string; lang?: string };

const FADE = 'transition-colors duration-300 motion-reduce:transition-none';

/** Lines from one side's `count` rows to the middle, in the connector's 100 by 100 box. */
const branches = (count: number, side: 'in' | 'out') =>
  Array.from({ length: count }, (_, i) => {
    const at = ((i + 0.5) / count) * 100;
    return side === 'in'
      ? `M0,${at} C45,${at} 55,50 100,50`
      : `M0,50 C45,50 55,${at} 100,${at}`;
  });

function Connector({
  count,
  side,
  lit,
}: {
  count: number;
  side: 'in' | 'out';
  lit: number | 'all';
}) {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 100 100'
      preserveAspectRatio='none'
      className='hidden size-full overflow-visible sm:block'
    >
      {branches(count, side).map((d, i) => {
        const on = lit === 'all' || lit === i;
        return (
          <path
            key={d}
            d={d}
            fill='none'
            stroke={on ? 'var(--fig-accent-line)' : 'var(--fig-hair)'}
            strokeWidth={on ? 2 : 1.5}
            vectorEffect='non-scaling-stroke'
            className='transition-[stroke] duration-300 motion-reduce:transition-none'
          />
        );
      })}
    </svg>
  );
}

function Sources({ places }: { places: Place[] }) {
  return (
    <ul
      className='grid sm:grid-rows-[repeat(var(--rows),minmax(0,1fr))]'
      style={{ '--rows': places.length } as React.CSSProperties}
    >
      {places.map((p, i) => (
        <li
          key={p.title}
          className={`flex flex-col justify-center gap-1.5 py-3 ${i > 0 ? 'border-t border-(--fig-hair)' : ''}`}
        >
          <span className='text-[15px] text-(--fig-ink)'>{p.title}</span>
          <code className='font-mono text-[14px] leading-6 break-words text-(--fig-muted)'>
            {p.code}
          </code>
          <span className='text-[14px] text-(--fig-gutter)'>{p.note}</span>
        </li>
      ))}
    </ul>
  );
}

function Outputs({
  places,
  index,
  onPick,
}: {
  places: Place[];
  index: number;
  onPick: (i: number) => void;
}) {
  return (
    <ul
      className='grid sm:grid-rows-[repeat(var(--rows),minmax(0,1fr))]'
      style={{ '--rows': places.length } as React.CSSProperties}
    >
      {places.map((p, i) => {
        const on = i === index;
        return (
          <li
            key={p.title}
            className={`flex ${i > 0 ? 'border-t border-(--fig-hair)' : ''}`}
          >
            <button
              type='button'
              aria-pressed={on}
              onClick={() => onPick(i)}
              className={`flex w-full cursor-pointer flex-col justify-center gap-1.5 border-l-2 py-3 pl-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) ${FADE} ${on ? 'border-(--fig-accent-line)' : 'border-transparent'}`}
              data-testid={`message-flow-out-${i}`}
            >
              <span
                className={`text-[15px] ${FADE} ${on ? 'text-(--fig-accent-line)' : 'text-(--fig-ink)'}`}
              >
                {p.title}
              </span>
              <code
                lang={p.lang}
                className={`font-mono text-[14px] leading-6 break-words ${FADE} ${on ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
              >
                {p.code}
              </code>
              <span className='text-[14px] text-(--fig-gutter)'>{p.note}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Part({
  name,
  code,
  note,
  on,
  breakAll,
}: {
  name: string;
  code: string;
  note: string;
  on: boolean;
  breakAll?: boolean;
}) {
  return (
    <div
      className={`grid gap-1 border-l-2 pl-3 ${FADE} ${on ? 'border-(--fig-accent-line)' : 'border-transparent'}`}
    >
      <span
        className={`font-mono text-[14px] ${FADE} ${on ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
      >
        {name}
      </span>
      <code
        className={`font-mono text-[14px] leading-6 ${breakAll ? 'break-all' : 'break-words'} ${FADE} ${on ? 'text-(--fig-ink)' : 'text-(--fig-gutter)'}`}
      >
        {code}
      </code>
      <span className='text-[14px] text-(--fig-gutter)'>{note}</span>
    </div>
  );
}

/** Two ways to make a message, and the three places it goes, stepping through the places and the part each one reads. */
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
  const { index, go, rootProps } = useStepper(outputs.length, 3000);
  const runtime = index === 2;

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u32.webp'
      label={gt(
        'A message, its tree and its formats, between the source file and the catalog, the translator and the runtime'
      )}
      palette={ICU_PALETTE}
      testId='message-flow'
    >
      <div className='grid gap-y-3 sm:grid-cols-[minmax(0,1fr)_40px_minmax(0,1.3fr)_40px_minmax(0,1fr)] sm:gap-y-0'>
        <Sources places={sources} />
        <Connector count={2} side='in' lit='all' />
        <div className='flex flex-col gap-5 self-center border-y border-(--fig-hair) py-5 sm:mx-3'>
          <div className='text-[16px] font-medium text-(--fig-ink)'>
            {gt('Message')}
          </div>
          <Part
            name='tree'
            code={JSON.stringify(TRANSLATOR_SEES.tree)}
            note={gt('what the message says')}
            on
            breakAll
          />
          <Part
            name='formats'
            code='{ price: { currency } }'
            note={gt('what only the app knows')}
            on={runtime}
          />
        </div>
        <Connector count={3} side='out' lit={index} />
        <Outputs places={outputs} index={index} onPick={go} />
      </div>
    </Ground>
  );
}
