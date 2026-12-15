import type { ReactNode } from 'react';

import ScopeCrumbs from './ScopeCrumbs';

/** The one title a page renders, a scope toggle beside it on the pages an org shares with its projects, its actions on the right or under it on a phone, and its view nav under it. */
export default function PageHead({
  title,
  scope,
  actions,
  nav,
}: {
  title: ReactNode;
  scope?: ReactNode;
  actions?: ReactNode;
  nav?: ReactNode;
}) {
  return (
    <header className='flex flex-col gap-6 pb-2'>
      <div className='-mb-3 empty:hidden'>
        <ScopeCrumbs title={title} />
      </div>
      <div className='flex min-h-10 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4'>
        <div className='flex min-w-0 flex-col gap-3 sm:flex-1 sm:flex-row sm:items-center sm:gap-4'>
          <h1 className='min-w-0 truncate text-[30px] leading-[1.15] font-medium tracking-[-0.03em]'>{title}</h1>
          {scope ?? null}
        </div>
        {actions ? (
          <div className='flex min-w-0 flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap'>{actions}</div>
        ) : null}
      </div>
      {nav ?? null}
    </header>
  );
}
