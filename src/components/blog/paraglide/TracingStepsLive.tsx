'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';
import {
  InboxStackIcon,
  QueueListIcon,
  ShareIcon,
  VariableIcon,
} from '@heroicons/react/24/solid';

import {
  CODE,
  codeText,
  Ground,
  Panel,
  stacked,
  WrappedLine,
} from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';

import type { CodeToken } from '@/components/blog/figure/figure';

export type Finding = { label: string; kind: 'blue' | 'dark'; mono?: boolean };

type Step = {
  file: string;
  found: Record<number, Finding>;
  lines: CodeToken[][];
};

const ICONS = [ShareIcon, InboxStackIcon, VariableIcon, QueueListIcon];

function StepIcon({ index }: { index: number }) {
  const Icon = ICONS[index] ?? ShareIcon;
  return <Icon aria-hidden='true' className='size-4' />;
}

const CHIP = {
  blue: 'bg-(--fig-accent) text-(--fig-ink)',
  dark: 'bg-(--fig-head) text-(--fig-ink) shadow-[inset_0_0_0_1px_var(--fig-hair)]',
};

export default function TracingStepsLive({ steps }: { steps: Step[] }) {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(steps.length, 3600);
  const titles = [
    gt('Module graph'),
    gt('Usage collector'),
    gt('Value evaluator'),
    gt('Call-site and importer indexes'),
  ];

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/paraglide-js-context/grounds/u35.webp'
      label={gt('Four passes that trace a message to where it is called')}
      testId='tracing-steps'
    >
      <div className='mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4' role='group'>
        {steps.map((step, i) => (
          <button
            key={i}
            type='button'
            aria-pressed={i === index}
            onClick={() => go(i)}
            className={`flex min-h-24 flex-col items-start gap-2 rounded-md border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${
              i === index
                ? 'border-(--fig-accent-line) bg-(--fig-panel)'
                : 'border-(--fig-hair) bg-(--fig-panel) hover:border-(--fig-muted)'
            }`}
            data-testid={`tracing-step-${i + 1}`}
          >
            <span
              className={`grid size-7 place-items-center rounded-md transition-colors motion-reduce:transition-none ${
                i === index
                  ? 'bg-(--fig-accent) text-(--fig-ink)'
                  : 'bg-(--fig-head) text-(--fig-muted)'
              }`}
            >
              <StepIcon index={i} />
            </span>
            <span className='text-[15px] leading-snug font-medium'>
              {titles[i]}
            </span>
          </button>
        ))}
      </div>

      <Panel
        copy={codeText(steps[index]?.lines ?? [])}
        title={
          <span className='grid'>
            {steps.map((step, i) => (
              <span
                key={i}
                className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
                style={stacked(i === index)}
              >
                {step.file}
              </span>
            ))}
          </span>
        }
      >
        <div className={`grid py-3 ${CODE}`}>
          {steps.map((step, i) => (
            <div
              key={i}
              className='transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(i === index, true)}
            >
              {step.lines.map((line, l) => {
                const found = step.found[l];
                return (
                  <div
                    key={l}
                    className='flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 px-4 sm:min-h-9'
                  >
                    <WrappedLine line={line} />
                    {found ? (
                      <>
                        <span
                          aria-hidden='true'
                          className='hidden h-px min-w-6 flex-1 bg-(--fig-accent-line) sm:block'
                        />
                        <span
                          aria-hidden='true'
                          className='-ml-3 hidden size-[7px] bg-(--fig-accent-line) sm:block'
                        />
                        <span
                          className={`ml-auto rounded-md px-2 py-0.5 text-[14px] font-medium sm:text-[15px] ${CHIP[found.kind]} ${
                            found.mono ? 'font-mono' : 'font-sans'
                          }`}
                        >
                          {found.label}
                        </span>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Panel>
    </Ground>
  );
}
