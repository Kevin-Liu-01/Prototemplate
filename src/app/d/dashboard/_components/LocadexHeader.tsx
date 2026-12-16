'use client';

import { Check, ChevronsUpDown, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';

import { locadexHref, type LocadexKeep } from '../_lib/routes';
import { WORKSPACE } from '../_lib/workspace';
import { MENU, MENU_ITEM, QUIET } from './controls';
import LocadexMark from './LocadexMark';
import Monogram from './Monogram';
import PageHead from './PageHead';

/** Which org Locadex works for, switched in place; switching opens that org's Locadex home. */
function OrgPicker({ orgId }: { orgId: string }) {
  const current = WORKSPACE.orgs.find((org) => org.id === orgId);
  if (!current) return null;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        data-testid='locadex-org'
        aria-label={`Organization: ${current.name}`}
        className={`${QUIET} max-w-64 gap-2 px-2 data-[state=open]:bg-(--plate-active)`}
      >
        <Monogram id={current.id} name={current.name} size={20} />
        <span className='text-foreground truncate'>{current.name}</span>
        <ChevronsUpDown aria-hidden className='size-3.5 shrink-0' />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align='start'
          sideOffset={4}
          className={`${MENU} max-h-[min(var(--radix-dropdown-menu-content-available-height),360px)] w-64`}
        >
          {WORKSPACE.orgs.map((org) => (
            <DropdownMenu.Item key={org.id} asChild className={MENU_ITEM}>
              <Link href={locadexHref('', { org: org.id })}>
                <Monogram id={org.id} name={org.name} size={20} />
                <span className='min-w-0 flex-1 truncate'>{org.name}</span>
                {org.id === orgId ? <Check aria-hidden className='size-4 shrink-0' /> : null}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** Locadex's own head on every Locadex page: its name back to its home, the org it works for, and its secrets. */
export default function LocadexHeader({ orgId, keep }: { orgId: string; keep: LocadexKeep }) {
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
      scope={<OrgPicker orgId={orgId} />}
      actions={
        <Link href={locadexHref('secrets', keep)} data-testid='locadex-secrets' className={QUIET}>
          <KeyRound aria-hidden className='size-3.5' />
          Secrets
        </Link>
      }
    />
  );
}
