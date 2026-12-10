'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { CHECKS } from '@/components/blog/icu-strings/examples';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';

type Check = (typeof CHECKS)[number];

const CODE = 'block font-mono text-[13px] leading-6 break-words';

const named = (values: Check['samples'][number]['values']) =>
  Object.entries(values)
    .map(([name, value]) => `${name} = ${JSON.stringify(value)}`)
    .join(', ');

/** The samples where the broken translation prints other text than the fix, or the first one when none differs. */
const telling = (check: Check) => {
  const differ = check.samples.filter((s) => s.broken !== s.fixed);
  return differ.length > 0 ? differ.slice(0, 2) : check.samples.slice(0, 1);
};

/** Every kind of mistake the translation check catches, each as a broken translation and one that passes. */
export default function NombreCheck() {
  const gt = useGT();
  return (
    <Ground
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
      <div className='hidden grid-cols-2 gap-x-8 pb-3 text-[13px] sm:grid'>
        <span className='text-(--fig-red)'>{gt('Refused')}</span>
        <span className='text-(--fig-accent-line)'>{gt('Passes')}</span>
      </div>
      <ol className='grid'>
        {CHECKS.map((c) => (
          <li
            key={c.id}
            className='grid gap-y-3 border-t border-(--fig-hair) py-5'
            data-testid={`nombre-check-${c.id}`}
          >
            <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
              <span className='text-[15px] font-medium text-(--fig-ink)'>
                {c.label}
              </span>
              <span className='font-mono text-[12px] text-(--fig-gutter)'>
                {c.locale}
              </span>
              <code className='font-mono text-[12px] text-(--fig-muted)'>
                {c.source}
              </code>
            </div>
            <div className='grid gap-x-8 gap-y-4 sm:grid-cols-2'>
              <div className='grid content-start gap-2'>
                <span className='text-[12px] text-(--fig-red) sm:hidden'>
                  {gt('Refused')}
                </span>
                <code className={`${CODE} text-(--fig-ink)`}>
                  {c.translation}
                </code>
                <span className='text-[14px] leading-snug text-(--fig-red)'>
                  {c.verdict}
                </span>
                {telling(c).map((s) => (
                  <span
                    key={named(s.values)}
                    className='text-[13px] text-(--fig-muted)'
                  >
                    <span className='font-mono text-[12px] text-(--fig-gutter)'>
                      {named(s.values)}
                    </span>{' '}
                    {s.broken ??
                      gt('throws: {error}', { error: s.brokenError ?? '' })}
                  </span>
                ))}
              </div>
              <div className='grid content-start gap-2'>
                <span className='text-[12px] text-(--fig-accent-line) sm:hidden'>
                  {gt('Passes')}
                </span>
                <code className={`${CODE} text-(--fig-ink)`}>{c.fix}</code>
                <span className='text-[14px] leading-snug text-(--fig-accent-line)'>
                  {gt('The translation matches its source.')}
                </span>
                {telling(c).map((s) => (
                  <span
                    key={named(s.values)}
                    className='text-[13px] text-(--fig-muted)'
                  >
                    <span className='font-mono text-[12px] text-(--fig-gutter)'>
                      {named(s.values)}
                    </span>{' '}
                    {s.fixed}
                  </span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
