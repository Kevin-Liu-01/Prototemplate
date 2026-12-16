'use client';

import { KeyRound } from 'lucide-react';
import Link from 'next/link';

import { locadexHref, type LocadexKeep } from '../_lib/routes';
import { QUIET } from './controls';
import LocadexMark from './LocadexMark';
import PageHead from './PageHead';
import ScopeToggle from './ScopeToggle';

/** Locadex's own head on every Locadex page: its name back to its home, the org | project toggle Context uses, and the org's secrets. */
export default function LocadexHeader({ keep, orgView }: { keep: LocadexKeep; orgView: boolean }) {
  return (
    <PageHead
      title={
        <Link
          href={locadexHref('', keep)}
          className='focus-visible:ring-ring inline-flex items-center gap-3 rounded-md outline-none focus-visible:ring-2'
        >
          <LocadexMark className='size-7' />
          Locadex
        </Link>
      }
      scope={<ScopeToggle orgView={orgView} projectPage='locadex' />}
      actions={
        <Link href={locadexHref('secrets', keep)} data-testid='locadex-secrets' className={QUIET}>
          <KeyRound aria-hidden className='size-3.5' />
          Secrets
        </Link>
      }
    />
  );
}
