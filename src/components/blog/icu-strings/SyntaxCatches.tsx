'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source } from '@/components/blog/figure/figure';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import { MISTAKES } from '@/components/blog/icu-strings/mistakes';

import type { Code, Mistake } from '@/components/blog/icu-strings/mistakes';

function Snippet({ code, tone }: { code: Code; tone: 'red' | 'accent' }) {
  const [before, bad, after] = code;
  return (
    <code className='block font-mono text-[13px] leading-6 break-words text-(--fig-ink)'>
      {before}
      <span
        className={`underline decoration-wavy underline-offset-4 ${tone === 'red' ? 'decoration-(--fig-red)' : 'decoration-(--fig-accent-line)'}`}
      >
        {bad}
      </span>
      {after}
    </code>
  );
}

/** Five mistakes as an ICU string, which TypeScript passes, and as a tagged template, which it stops. */
export default function SyntaxCatches() {
  const gt = useGT();
  const outcome = (o: Mistake['icuOutcome']) =>
    o.kind === 'throws'
      ? gt('Throws at runtime: {text}', { text: o.text })
      : o.kind === 'unwritable'
        ? gt("ICU cannot write it. The parser's rule: {text}", { text: o.text })
        : o.text
          ? gt('No error. Renders "{text}"', { text: o.text })
          : gt('No error. Renders nothing for member.');

  return (
    <Ground
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u29.webp'
      label={gt(
        'Five mistakes in an ICU string, which TypeScript passes, and in a tagged template, which it reports'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='syntax-catches'
    >
      <div className='hidden grid-cols-2 gap-x-8 pb-3 text-[14px] sm:grid'>
        <span className='text-(--fig-muted)'>{gt('ICU string')}</span>
        <span className='text-(--fig-accent-line)'>
          {gt('Tagged template')}
        </span>
      </div>
      <ol className='grid'>
        {MISTAKES.map((m) => (
          <li
            key={m.id}
            className='grid gap-x-8 gap-y-3 border-t border-(--fig-hair) py-5 sm:grid-cols-2'
            data-testid={`syntax-catches-${m.id}`}
          >
            <div className='grid content-start gap-2'>
              <span className='text-[13px] text-(--fig-muted) sm:hidden'>
                {gt('ICU string')}
              </span>
              <Snippet code={m.icu} tone='red' />
              <span className='text-[12px] text-(--fig-gutter)'>
                {gt('TypeScript: no error')}
              </span>
              <span
                className={`text-[14px] leading-snug ${m.icuOutcome.kind === 'silent' ? 'text-(--fig-red)' : 'text-(--fig-ink)'}`}
              >
                {outcome(m.icuOutcome)}
              </span>
            </div>
            <div className='grid content-start gap-2'>
              <span className='text-[13px] text-(--fig-accent-line) sm:hidden'>
                {gt('Tagged template')}
              </span>
              <Snippet code={m.template} tone='accent' />
              <span className='text-[12px] text-(--fig-gutter)'>
                {gt('TypeScript, as you type')}
              </span>
              <span className='font-mono text-[13px] leading-snug text-(--fig-accent-line)'>
                {m.templateError}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </Ground>
  );
}
