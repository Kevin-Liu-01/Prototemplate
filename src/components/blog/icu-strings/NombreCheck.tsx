'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { CHECKS } from '@/components/blog/icu-strings/examples';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import { reveal } from '@/components/blog/icu-strings/reveal';

type Check = (typeof CHECKS)[number];
type Sample = Check['samples'][number];

const CODE =
  'block font-mono text-[14px] leading-6 break-words text-(--fig-ink) sm:text-[15px] sm:leading-7';
const FADE = 'transition-opacity duration-300 motion-reduce:transition-none';

const named = (values: Sample['values']) =>
  Object.entries(values)
    .map(([name, value]) => `${name} = ${JSON.stringify(value)}`)
    .join(', ');

/** The samples where the broken translation prints other text than the fix, or the first one when none differs. */
const telling = (check: Check) => {
  const differ = check.samples.filter((s) => s.broken !== s.fixed);
  return differ.length > 0 ? differ.slice(0, 2) : check.samples.slice(0, 1);
};

function Samples({
  samples,
  text,
}: {
  samples: Sample[];
  text: (s: Sample) => string;
}) {
  return (
    <ul className='grid gap-1.5'>
      {samples.map((s) => (
        <li key={named(s.values)} className='text-[14px] text-(--fig-muted)'>
          <span className='font-mono text-(--fig-gutter)'>
            {named(s.values)}
          </span>{' '}
          {text(s)}
        </li>
      ))}
    </ul>
  );
}

/** Every kind of mistake the translation check catches, one at a time: the refused translation, the verdict, then the fix. */
export default function NombreCheck() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(CHECKS.length, 5500);
  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u19.webp'
      label={gt(
        'Eight translations that break their source, what the check says about each, and a translation that passes'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='nombre-check'
    >
      <Picker
        items={CHECKS.map((c) => c.label)}
        index={index}
        onPick={go}
        label={gt('Check')}
        testId='nombre-check-pick'
      />
      <div className='mt-8 grid'>
        {CHECKS.map((c, i) => {
          const active = i === index;
          const samples = telling(c);
          return (
            <div
              key={c.id}
              className={`grid content-start gap-y-6 [grid-area:1/1] ${FADE}`}
              style={stacked(active)}
              data-testid={`nombre-check-${c.id}`}
            >
              <div className='grid gap-1.5'>
                <span className='text-[14px] text-(--fig-muted)'>
                  {gt('Source, {locale} translation', { locale: c.locale })}
                </span>
                <code className={`${CODE} text-(--fig-muted)`}>{c.source}</code>
              </div>
              <div className='grid content-start gap-x-10 gap-y-3 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[auto_auto_auto_auto] sm:gap-y-4'>
                <span className='border-b border-(--fig-hair) pb-2 text-[14px] text-(--fig-red)'>
                  {gt('Refused')}
                </span>
                <code className={CODE}>{c.translation}</code>
                <p
                  className={`text-[15px] leading-snug text-(--fig-red) ${FADE}`}
                  style={reveal(active, 500)}
                >
                  {c.verdict}
                </p>
                <div className={FADE} style={reveal(active, 500)}>
                  <Samples
                    samples={samples}
                    text={(s) =>
                      s.broken ??
                      gt('throws: {error}', { error: s.brokenError ?? '' })
                    }
                  />
                </div>
                <span
                  className={`border-b border-(--fig-hair) pb-2 text-[14px] text-(--fig-accent-line) max-sm:mt-6 ${FADE}`}
                  style={reveal(active, 1200)}
                >
                  {gt('Passes')}
                </span>
                <code
                  className={`${CODE} ${FADE}`}
                  style={reveal(active, 1200)}
                >
                  {c.fix}
                </code>
                <p
                  className={`text-[15px] leading-snug text-(--fig-accent-line) ${FADE}`}
                  style={reveal(active, 1200)}
                >
                  {gt('The translation matches its source.')}
                </p>
                <div className={FADE} style={reveal(active, 1200)}>
                  <Samples samples={samples} text={(s) => s.fixed} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Ground>
  );
}
