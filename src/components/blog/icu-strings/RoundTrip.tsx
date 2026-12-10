'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ROUND_TRIP } from '@/components/blog/icu-strings/examples';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';

const CODE =
  'block font-mono text-[13px] leading-6 break-words text-(--fig-ink)';

/** Two messages from template to tree and back to a standard ICU string, so they can move to other tools. */
export default function RoundTrip() {
  const gt = useGT();
  const rows = [
    {
      id: 'braces',
      title: gt('Plain text'),
      template: 't`Use {curly braces} here`',
      tree: JSON.stringify(ROUND_TRIP.bracesTree),
      icu: ROUND_TRIP.bracesBack,
      note: gt(
        'Braces are just characters in a template. The ICU string quotes them.'
      ),
    },
    {
      id: 'plural',
      title: gt('A plural'),
      template:
        't`${num({ count })} ${plural({ count }, { one: "new message", other: "new messages" })}`',
      tree: JSON.stringify(ROUND_TRIP.plural.tree),
      icu: ROUND_TRIP.plural.back,
      note: gt('The tree prints back as standard ICU, which other tools read.'),
    },
  ];
  const heads = [gt('Tagged template'), gt('Message tree'), gt('ICU string')];

  return (
    <Ground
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
      <div className='hidden grid-cols-[minmax(0,1.2fr)_1.5rem_minmax(0,1fr)_1.5rem_minmax(0,1fr)] gap-x-3 pb-3 text-[13px] sm:grid'>
        <span className='text-(--fig-accent-line)'>{heads[0]}</span>
        <span />
        <span className='text-(--fig-muted)'>{heads[1]}</span>
        <span />
        <span className='text-(--fig-muted)'>{heads[2]}</span>
      </div>
      <ol className='grid'>
        {rows.map((r) => (
          <li
            key={r.id}
            className='grid gap-y-2 border-t border-(--fig-hair) py-5'
            data-testid={`round-trip-${r.id}`}
          >
            <div className='text-[14px] font-medium text-(--fig-ink)'>
              {r.title}
            </div>
            <div className='grid items-center gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1.2fr)_1.5rem_minmax(0,1fr)_1.5rem_minmax(0,1fr)]'>
              <code className={CODE}>{r.template}</code>
              <span
                aria-hidden='true'
                className='text-(--fig-gutter) max-sm:hidden'
              >
                →
              </span>
              <code className={`${CODE} text-(--fig-muted)`}>{r.tree}</code>
              <span
                aria-hidden='true'
                className='text-(--fig-gutter) max-sm:hidden'
              >
                →
              </span>
              <code className={`${CODE} text-(--fig-accent-line)`}>
                {r.icu}
              </code>
            </div>
            <p className='text-[13px] text-(--fig-muted)'>{r.note}</p>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
