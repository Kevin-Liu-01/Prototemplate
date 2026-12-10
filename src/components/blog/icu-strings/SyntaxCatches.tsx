'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Source, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import { MISTAKES } from '@/components/blog/icu-strings/mistakes';
import { reveal } from '@/components/blog/icu-strings/reveal';

import type { Code, Mistake } from '@/components/blog/icu-strings/mistakes';

const TAB: Record<string, string> = {
  plurla: 'plurla',
  nmae: 'nmae',
  'in-progress': 'in-progress',
  onee: 'onee',
  'missing-member': 'member',
};

function Snippet({
  code,
  tone,
  active,
}: {
  code: Code;
  tone: 'red' | 'accent';
  active: boolean;
}) {
  const [before, bad, after] = code;
  const color = tone === 'red' ? 'var(--fig-red)' : 'var(--fig-accent-line)';
  return (
    <code className='block font-mono text-[14px] leading-6 break-words text-(--fig-ink) sm:text-[15px] sm:leading-7'>
      {before}
      <span
        className='underline decoration-wavy underline-offset-4 transition-[text-decoration-color] duration-300 motion-reduce:transition-none'
        style={{
          textDecorationColor: active ? color : 'transparent',
          transitionDelay: active ? '250ms' : '0ms',
        }}
      >
        {bad}
      </span>
      {after}
    </code>
  );
}

function Side({
  head,
  checker,
  tone,
  code,
  active,
  children,
}: {
  head: string;
  checker: string;
  tone: 'red' | 'accent';
  code: Code;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <div
        className={`flex items-baseline justify-between gap-3 border-b border-(--fig-hair) pb-2 text-[14px] ${tone === 'accent' ? 'max-sm:mt-6' : ''}`}
      >
        <span
          className={
            tone === 'accent' ? 'text-(--fig-accent-line)' : 'text-(--fig-ink)'
          }
        >
          {head}
        </span>
        <span className='text-(--fig-muted)'>{checker}</span>
      </div>
      <Snippet code={code} tone={tone} active={active} />
      <div
        className='transition-opacity duration-300 motion-reduce:transition-none'
        style={reveal(active, 550)}
      >
        {children}
      </div>
    </>
  );
}

/** Five mistakes as an ICU string, which TypeScript passes, and as a tagged template, which it stops; one at a time. */
export default function SyntaxCatches() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(MISTAKES.length, 5000);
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
      {...rootProps}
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
      <Picker
        items={MISTAKES.map((m) => (
          <span key={m.id} className='font-mono'>
            {TAB[m.id] ?? m.id}
          </span>
        ))}
        index={index}
        onPick={go}
        label={gt('Mistake')}
        testId='syntax-catches-pick'
      />
      <div className='mt-8 grid'>
        {MISTAKES.map((m, i) => {
          const active = i === index;
          return (
            <div
              key={m.id}
              className='grid content-start gap-x-10 gap-y-4 transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[auto_auto_auto] sm:gap-y-5'
              style={stacked(active)}
              data-testid={`syntax-catches-${m.id}`}
            >
              <Side
                head={gt('ICU string')}
                checker={gt('TypeScript: no error')}
                tone='red'
                code={m.icu}
                active={active}
              >
                <p
                  className={`text-[15px] leading-snug ${m.icuOutcome.kind === 'silent' ? 'text-(--fig-red)' : 'text-(--fig-ink)'}`}
                >
                  {outcome(m.icuOutcome)}
                </p>
              </Side>
              <Side
                head={gt('Tagged template')}
                checker={gt('TypeScript, as you type')}
                tone='accent'
                code={m.template}
                active={active}
              >
                <code className='block font-mono text-[14px] leading-6 text-(--fig-accent-line)'>
                  {m.templateError}
                </code>
              </Side>
            </div>
          );
        })}
      </div>
    </Ground>
  );
}
