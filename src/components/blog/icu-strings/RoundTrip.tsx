'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ROUND_TRIP } from '@/components/blog/icu-strings/examples';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';

const COLS =
  'sm:grid-cols-[minmax(0,1.2fr)_1.5rem_minmax(0,1fr)_1.5rem_minmax(0,1fr)]';
const FADE = 'transition-colors duration-300 motion-reduce:transition-none';

function Arrow({ lit }: { lit: boolean }) {
  return (
    <span
      aria-hidden='true'
      className={`self-center text-[15px] max-sm:hidden ${FADE} ${lit ? 'text-(--fig-accent-line)' : 'text-(--fig-gutter)'}`}
    >
      →
    </span>
  );
}

/** Two messages from template to tree and back to a standard ICU string, stepped stage by stage. */
export default function RoundTrip() {
  const gt = useGT();
  const rows = [
    {
      id: 'braces',
      title: gt('Plain text'),
      cells: [
        't`Use {curly braces} here`',
        JSON.stringify(ROUND_TRIP.bracesTree),
        ROUND_TRIP.bracesBack,
      ],
      note: gt(
        'Braces are just characters in a template. The ICU string quotes them.'
      ),
    },
    {
      id: 'plural',
      title: gt('A plural'),
      cells: [
        't`${num({ count })} ${plural({ count }, { one: "new message", other: "new messages" })}`',
        JSON.stringify(ROUND_TRIP.plural.tree),
        ROUND_TRIP.plural.back,
      ],
      note: gt('The tree prints back as standard ICU, which other tools read.'),
    },
  ];
  const heads = [gt('Tagged template'), gt('Message tree'), gt('ICU string')];
  const { index, go, rootProps } = useStepper(rows.length * 3, 2400);
  const row = Math.floor(index / 3);
  const stage = index % 3;

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u47.webp'
      label={gt(
        'Two messages written as tagged templates, stored as trees, and printed back as standard ICU strings'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='round-trip'
    >
      <div className={`hidden gap-x-3 pb-3 text-[14px] sm:grid ${COLS}`}>
        {heads.map((h, s) => (
          <React.Fragment key={h}>
            {s > 0 ? <span /> : null}
            <span
              className={`${FADE} ${s === stage ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
            >
              {h}
            </span>
          </React.Fragment>
        ))}
      </div>
      <ol className='grid'>
        {rows.map((r, ri) => (
          <li
            key={r.id}
            className='grid gap-y-3 border-t border-(--fig-hair) py-6'
            data-testid={`round-trip-${r.id}`}
          >
            <div
              className={`text-[15px] font-medium ${FADE} ${ri === row ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
            >
              {r.title}
            </div>
            <div className={`grid gap-x-3 gap-y-3 ${COLS}`}>
              {r.cells.map((cell, s) => {
                const lit = ri === row && s === stage;
                return (
                  <React.Fragment key={s}>
                    {s > 0 ? <Arrow lit={lit} /> : null}
                    <button
                      type='button'
                      aria-pressed={lit}
                      aria-label={`${r.title}: ${heads[s]}`}
                      onClick={() => go(ri * 3 + s)}
                      className={`cursor-pointer border-l-2 py-1 pl-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) ${FADE} ${lit ? 'border-(--fig-accent-line) text-(--fig-ink)' : 'border-transparent text-(--fig-muted) hover:text-(--fig-ink)'}`}
                      data-testid={`round-trip-${r.id}-${s}`}
                    >
                      <span className='mb-1 block text-[14px] text-(--fig-muted) sm:hidden'>
                        {heads[s]}
                      </span>
                      <code className='block font-mono text-[14px] leading-6 break-words'>
                        {cell}
                      </code>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            <p className='text-[14px] text-(--fig-muted)'>{r.note}</p>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
