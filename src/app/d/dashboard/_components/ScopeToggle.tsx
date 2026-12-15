'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { WORKSPACE } from '../_lib/workspace';
import { useMatch } from '../_lib/useMatch';

const GROUP =
  'flex w-fit max-w-full items-center gap-0.5 rounded-md bg-(--group) p-0.5 ring-1 ring-(--group-ring) ring-inset';
const SEGMENT =
  'gt-press text-(--ink-2) hover:text-foreground aria-[current=true]:text-foreground aria-[current=true]:bg-(--chip) aria-[current=true]:shadow-(--chip-shadow) focus-visible:ring-ring flex h-7 min-w-0 items-center rounded-md px-2.5 text-[13px] outline-none transition-colors duration-(--dur-fast) ease-out focus-visible:ring-2';

/** On a project's view of a page its org shares: the whole org's, or this project's part of it, switched in place. */
export default function ScopeToggle({ orgView }: { orgView: boolean }) {
  const pathname = usePathname();
  const { scope } = useMatch();
  if (scope.kind !== 'project') return null;
  const org = WORKSPACE.orgs.find((candidate) => candidate.id === scope.orgId);
  const project = WORKSPACE.projects.find((candidate) => candidate.id === scope.projectId);
  if (!org || !project) return null;
  return (
    <nav aria-label='Scope' className={GROUP}>
      <Link
        href={`${pathname}?scope=org`}
        replace
        scroll={false}
        aria-current={orgView ? true : undefined}
        data-testid='scope-toggle-org'
        className={SEGMENT}
      >
        <span className='truncate'>{org.name}</span>
      </Link>
      <Link
        href={pathname}
        replace
        scroll={false}
        aria-current={orgView ? undefined : true}
        data-testid='scope-toggle-project'
        className={SEGMENT}
      >
        <span className='truncate'>{project.name}</span>
      </Link>
    </nav>
  );
}
