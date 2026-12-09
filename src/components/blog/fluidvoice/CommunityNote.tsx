import React from 'react';
import { useGT, useLocale } from '@/components/plate/shims/gt-next';
import { ArrowUpIcon } from '@heroicons/react/16/solid';

import { Ground, Source } from '@/components/blog/figure/figure';
import { DISCUSSION } from '@/components/blog/fluidvoice/data';
import { githubMark } from '@/components/blog/fluidvoice/marks';
import { FLUIDVOICE_PALETTE } from '@/components/blog/fluidvoice/palette';

/** A thank-you note from a FluidVoice user in the project's GitHub Discussions, set as a pull quote. */
export default function CommunityNote() {
  const gt = useGT();
  const locale = useLocale();
  const d = DISCUSSION;
  const day = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.parse(`${d.date}T00:00:00Z`));

  return (
    <Ground
      ground='/static/blogs/fluidvoice/grounds/u16.webp'
      label={gt(
        'A thank-you note from a FluidVoice user in GitHub Discussions'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[
            {
              href: d.url,
              text: gt('GitHub Discussions #{n}', { n: d.number }),
              icon: githubMark,
            },
          ]}
        />
      }
      palette={FLUIDVOICE_PALETTE}
      testId='community-note'
    >
      <figure lang='en' className='relative'>
        <span
          aria-hidden='true'
          className='absolute -top-6 -left-1 text-[96px] leading-none text-(--fig-accent-line) sm:-top-9 sm:-left-2 sm:text-[128px]'
        >
          “
        </span>
        <blockquote className='pt-10 text-[28px] leading-[1.2] font-medium tracking-[-0.02em] text-balance text-(--fig-ink) sm:pt-12 sm:text-[40px]'>
          {d.lead}
        </blockquote>
        <div className='mt-6 grid gap-2 text-[17px] text-(--fig-muted) sm:text-[19px]'>
          {d.more.map((line) => (
            <div key={line}>…{line}…</div>
          ))}
        </div>
        <figcaption className='mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-(--fig-hair) pt-4 text-[14px] text-(--fig-muted)'>
          <span className='flex items-center gap-2 text-(--fig-ink)'>
            {githubMark}
            {gt('A community contributor')}
          </span>
          <span>{d.title}</span>
          <span>{day}</span>
          <span className='flex items-center gap-1 tabular-nums'>
            <ArrowUpIcon aria-hidden='true' className='size-4' />
            {d.upvotes}
          </span>
        </figcaption>
      </figure>
    </Ground>
  );
}
