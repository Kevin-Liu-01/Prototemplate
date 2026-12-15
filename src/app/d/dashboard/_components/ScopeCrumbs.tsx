'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { levelHref, scopeChain } from '../_lib/routes';
import { useMatch } from '../_lib/useMatch';
import Monogram from './Monogram';

const CRUMB =
  'text-(--ink-2) hover:text-foreground focus-visible:ring-ring flex min-w-0 items-center gap-1.5 rounded-md outline-none focus-visible:ring-2';

/** The levels above the page title: enterprise, org and project, leaving out the one the title already names. */
export default function ScopeCrumbs({ title }: { title: ReactNode }) {
  const { scope } = useMatch();
  const chain = scopeChain(scope);
  const crumbs = chain.at(-1)?.name === title ? chain.slice(0, -1) : chain;
  if (crumbs.length === 0) return null;
  return (
    <nav aria-label='Breadcrumb' className='flex min-w-0 items-center gap-1.5 text-[14px]'>
      {crumbs.map((level, index) => (
        <Fragment key={level.kind}>
          {index > 0 ? <ChevronRight aria-hidden className='text-(--titanium) size-3.5 shrink-0' /> : null}
          <Link href={levelHref(level)} className={CRUMB}>
            {index === 0 ? <Monogram id={level.id} name={level.name} size={20} /> : null}
            <span className='truncate'>{level.name}</span>
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
