import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';
import { DocumentTextIcon, EnvelopeIcon } from '@heroicons/react/16/solid';

import SlackLogo from '@/components/blog/fluidvoice/icons/SlackLogo';

import { Ground, pct, Source } from '@/components/blog/figure/figure';
import { CLEANUP } from '@/components/blog/fluidvoice/data';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';

import type { CleanupApp } from '@/components/blog/fluidvoice/data';

const ICON = 'size-4 shrink-0';

const ICONS: Record<CleanupApp, React.ReactNode> = {
  Slack: <SlackLogo className={ICON} />,
  Mail: <EnvelopeIcon aria-hidden='true' className={ICON} />,
  Notes: <DocumentTextIcon aria-hidden='true' className={ICON} />,
};

/** A drawn waveform for the spoken phrase, not a recording; its first bars stand for the filler. */
const BARS = Array.from({ length: 44 }, (_, i) =>
  Math.max(
    0.12,
    Math.abs(Math.sin(i * 0.62) * 0.62 + Math.sin(i * 1.73 + 1) * 0.34)
  )
);
const FILLER_BARS = 11;

/** Three branches from the phrase to each app, in the connector's 100 by 100 box. */
const BRANCHES = [16.7, 50, 83.3].map(
  (to) => `M0,50 C45,50 55,${to} 100,${to}`
);

function Waveform() {
  return (
    <div aria-hidden='true' className='flex h-20 items-center gap-[3px]'>
      {BARS.map((h, i) => (
        <span
          key={i}
          className={`w-[3px] shrink-0 ${i < FILLER_BARS ? 'bg-(--fig-red)/70' : 'bg-(--fig-accent-line)'}`}
          style={{ height: pct(h * 100) }}
        />
      ))}
    </div>
  );
}

/** One dictated phrase cleaned up three ways, one style per app. */
export default function CleanupStyles() {
  const gt = useGT();
  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u34.webp'
      label={gt(
        'One dictated phrase cleaned up in a different style for each app'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[
            {
              href: CLEANUP.source,
              text: 'fluidvoice.com',
            },
          ]}
        />
      }
      palette={FLUIDVOICE_PALETTE}
      testId='cleanup-styles'
    >
      <div className='grid items-stretch gap-6 sm:grid-cols-[minmax(0,1fr)_64px_minmax(0,1.05fr)] sm:gap-0'>
        <div className='flex flex-col justify-center gap-4'>
          <div className='text-[14px] text-(--fig-muted)'>{gt('Heard')}</div>
          <Waveform />
          <div lang='en' className='text-[20px] text-(--fig-muted)'>
            “
            <span className='text-(--fig-red) line-through decoration-(--fig-red)'>
              {CLEANUP.filler}
            </span>{' '}
            <span className='text-(--fig-ink)'>{CLEANUP.heard}</span>”
          </div>
        </div>

        <svg
          aria-hidden='true'
          viewBox='0 0 100 100'
          preserveAspectRatio='none'
          className='hidden size-full overflow-visible sm:block'
        >
          {BRANCHES.map((d) => (
            <path
              key={d}
              d={d}
              fill='none'
              stroke='var(--fig-accent-line)'
              strokeWidth='1.5'
              vectorEffect='non-scaling-stroke'
            />
          ))}
        </svg>
        <div
          aria-hidden='true'
          className='ml-1 h-6 w-px bg-(--fig-accent-line) sm:hidden'
        />

        <ol className='grid sm:grid-rows-3'>
          {CLEANUP.styles.map(([app, text], i) => (
            <li
              key={app}
              className={`flex flex-col justify-center gap-1.5 py-4 sm:pl-5 ${i > 0 ? 'border-t border-(--fig-hair)' : ''}`}
            >
              <span className='flex items-center gap-2 text-[13px] text-(--fig-muted)'>
                {ICONS[app]}
                {app}
              </span>
              <span lang='en' className='text-[20px] text-(--fig-ink)'>
                {text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Ground>
  );
}
