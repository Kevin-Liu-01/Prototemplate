'use client';

import React from 'react';
import { useGT } from 'gt-next';

import { CODE, Ground, Panel, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { CHECKS } from '@/components/blog/icu-strings/examples';
import { RULE_PART } from '@/components/blog/icu-strings/rules';
import { reveal } from '@/components/blog/icu-strings/reveal';
import { Fork, codeClass, marked } from '@/components/blog/icu-strings/threads';

type Check = (typeof CHECKS)[number];
type Sample = Check['samples'][number];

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

/** What a translation prints for each sample, as ruled rows under its plate. */
function Samples({
  samples,
  text,
}: {
  samples: Sample[];
  text: (s: Sample) => string;
}) {
  return (
    <ul className='border-t border-(--fig-hair)'>
      {samples.map((s) => (
        <li
          key={named(s.values)}
          className='grid gap-0.5 border-b border-(--fig-hair)/60 py-2 text-[14px] leading-snug text-(--fig-ink) sm:text-[15px]'
        >
          <span className='font-mono text-[13px] text-(--fig-muted) sm:text-[14px]'>
            {named(s.values)}
          </span>
          {text(s)}
        </li>
      ))}
    </ul>
  );
}

/** Every kind of mistake the translation check catches, one at a time: the source splits into the refused translation and the fix. */
export default function NombreCheck() {
  const t = useGT();
  const { index, go, rootProps } = useStepper(CHECKS.length, 5500);
  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u19.webp'
      label={t`Eight translations that break their source, what the check says about each, and a translation that passes`}
      palette={ICU_PALETTE}
      testId='nombre-check'
    >
      <Picker
        items={CHECKS.map((c) => c.label)}
        index={index}
        onPick={go}
        label={t`Check`}
        testId='nombre-check-pick'
      />
      <div className='mt-8 grid'>
        {CHECKS.map((c, i) => {
          const active = i === index;
          const samples = telling(c);
          const part = RULE_PART[c.id];
          return (
            <div
              key={c.id}
              className={`grid content-start [grid-area:1/1] ${FADE} ${CODE}`}
              style={stacked(active)}
              data-testid={`nombre-check-${c.id}`}
            >
              <Fork
                stack
                leftLink={{ on: active, tone: 'red' }}
                rightLink={{ on: active }}
                top={
                  <Panel title={t`source`}>
                    <code className={codeClass('text-(--fig-ink)')}>
                      {marked(c.source, part.source, { on: active })}
                    </code>
                  </Panel>
                }
                left={
                  <div className='grid content-start gap-y-4 sm:row-span-3 sm:grid-rows-subgrid'>
                    <Panel
                      title={
                        <span className='text-(--fig-red)'>
                          {t`${{ locale: c.locale }} translation, refused`}
                        </span>
                      }
                    >
                      <code
                        lang={c.locale}
                        className={codeClass('text-(--fig-ink)')}
                      >
                        {marked(c.translation, part.translation, {
                          on: active,
                          tone: 'red',
                        })}
                      </code>
                    </Panel>
                    <p
                      className={`font-sans text-[15px] leading-snug text-(--fig-red) ${FADE}`}
                      style={reveal(active, 500)}
                    >
                      {c.verdict}
                    </p>
                    <div
                      className={`font-sans ${FADE}`}
                      style={reveal(active, 500)}
                    >
                      <Samples
                        samples={samples}
                        text={(s) =>
                          s.broken ??
                          t`throws: ${{ error: s.brokenError ?? '' }}`
                        }
                      />
                    </div>
                  </div>
                }
                right={
                  <div
                    className={`grid content-start gap-y-4 sm:row-span-3 sm:grid-rows-subgrid ${FADE}`}
                    style={reveal(active, 1200)}
                  >
                    <Panel
                      title={
                        <span className='text-(--fig-accent-line)'>
                          {t`${{ locale: c.locale }} translation, passes`}
                        </span>
                      }
                    >
                      <code
                        lang={c.locale}
                        className={codeClass('text-(--fig-ink)')}
                      >
                        {marked(c.fix, part.fix, { on: active })}
                      </code>
                    </Panel>
                    <p className='font-sans text-[15px] leading-snug text-(--fig-accent-line)'>
                      {t`The translation matches its source.`}
                    </p>
                    <div className='font-sans'>
                      <Samples samples={samples} text={(s) => s.fixed} />
                    </div>
                  </div>
                }
              />
            </div>
          );
        })}
      </div>
    </Ground>
  );
}
