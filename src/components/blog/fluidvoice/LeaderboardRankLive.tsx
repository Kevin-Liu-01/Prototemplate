'use client';

import React, { useState } from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';

import { Ground, pct, Source, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import { DITHER_MUTED } from '@/components/blog/fluidvoice/dither';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';
import {
  MAKER_MARKS,
  MODEL_CARD_LINK,
} from '@/components/blog/fluidvoice/marks';

import type { AsrModel } from '@/components/blog/fluidvoice/benchmarks';

type Props = {
  models: readonly AsrModel[];
  sets: readonly string[];
  highlight: string;
  cleanMode: { model: string; set: string };
};

const ROW = 52;
const MOVE =
  'transition-[translate,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

export default function LeaderboardRankLive({
  models,
  sets,
  highlight,
  cleanMode,
}: Props) {
  const gt = useGT();
  const locale = useLocale();
  const views = [gt('Average'), ...sets];
  const [index, go] = useState(0);

  const score = (m: AsrModel) => (index === 0 ? m.average : m.sets[index - 1]!);
  const order = [...models].sort((a, b) => score(a) - score(b));
  const rank = new Map(order.map((m, i) => [m.name, i]));
  const max = Math.max(...models.map(score));
  const isClean = (m: AsrModel) =>
    m.name === cleanMode.model && views[index] === cleanMode.set;
  const notes = [
    {
      text: gt('Average over the seven public and two private test sets.'),
      active: index === 0,
    },
    {
      text: gt(
        '* In clean mode, which matches the edited references of this set.'
      ),
      active: views[index] === cleanMode.set,
    },
    {
      text: gt('Lower is better.'),
      active: index !== 0 && views[index] !== cleanMode.set,
    },
  ];
  const wer = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const size = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumSignificantDigits: 2,
  });

  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u41.webp'
      label={gt(
        'Open models on the Open ASR Leaderboard ranked by word error rate'
      )}
      source={<Source label={gt('Source')} links={[MODEL_CARD_LINK]} />}
      palette={FLUIDVOICE_PALETTE}
      testId='leaderboard-rank'
    >
      <div className='text-[22px] leading-tight font-medium tracking-[-0.02em] text-(--fig-ink) sm:text-[26px]'>
        {gt('Word error rate, %')}
      </div>
      <div className='mt-1 grid text-[14px] text-(--fig-muted)'>
        {notes.map((note, i) => (
          <span
            key={i}
            className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
            style={stacked(note.active)}
          >
            {note.text}
          </span>
        ))}
      </div>
      <div className='mt-5'>
        <Picker
          items={views}
          index={index}
          onPick={go}
          label={gt('Pick a test set')}
          testId='leaderboard-set'
        />
      </div>
      <ol aria-live='polite' className='sr-only'>
        {order.map((m) => (
          <li key={m.name}>
            {m.name}, {size.format(m.params * 1e9)}, {wer.format(score(m))}
            {isClean(m) ? '*' : ''}
          </li>
        ))}
      </ol>
      <ol
        aria-hidden='true'
        className='relative mt-4'
        style={{ height: models.length * ROW }}
      >
        {models.map((m) => {
          const ours = m.name === highlight;
          const r = rank.get(m.name)!;
          const Mark = m.maker ? MAKER_MARKS[m.maker] : null;
          return (
            <li
              key={m.name}
              className={`absolute inset-x-0 top-0 grid grid-cols-[1.5rem_1.25rem_minmax(0,1fr)_auto] content-center gap-x-2 ${MOVE}`}
              style={{ height: ROW, translate: `0 ${r * ROW}px` }}
              data-testid={`leaderboard-row-${r + 1}`}
            >
              <span className='font-mono text-[12px] text-(--fig-gutter) tabular-nums'>
                {r + 1}
              </span>
              <span className='grid place-items-center text-(--fig-muted)'>
                {Mark ? <Mark variant='monochrome' size={14} /> : null}
              </span>
              <span
                className={`truncate text-[15px] ${ours ? 'text-(--fig-ink)' : 'text-(--fig-muted)'}`}
              >
                {m.name}
                <span className='ml-2 font-mono text-[12px] text-(--fig-gutter)'>
                  {size.format(m.params * 1e9)}
                </span>
              </span>
              <span
                className={`font-mono tabular-nums ${ours ? 'text-[16px] text-(--fig-accent-line)' : 'text-[14px] text-(--fig-muted)'}`}
              >
                {wer.format(score(m))}
                {isClean(m) ? '*' : ''}
              </span>
              <span className='col-start-3 col-end-5 mt-2 h-2'>
                <span
                  className={`block h-full [image-rendering:pixelated] ${MOVE} ${ours ? 'bg-(--fig-accent)' : ''}`}
                  style={{
                    width: pct((score(m) / max) * 100),
                    backgroundImage: ours ? undefined : DITHER_MUTED,
                    backgroundSize: '4px 4px',
                  }}
                />
              </span>
            </li>
          );
        })}
      </ol>
    </Ground>
  );
}
