import Link from 'next/link';

import { levelHref } from '../_lib/routes';
import type { WorkspaceOrg } from '../_lib/workspace';
import { ROW_LINK } from './controls';
import Monogram from './Monogram';
import PlanMark from './PlanMark';
import RowChevron from './RowChevron';

export function plural(count: number, one: string, other: string, zero: string): string {
  if (count === 0) return zero;
  return `${count} ${count === 1 ? one : other}`;
}

/** An org as one row: its tile, name and plan, the user's role, and how many projects it has. Nested, it hangs off the enterprise row above it. */
export default function OrgRow({
  org,
  projectCount,
  nested = false,
}: {
  org: WorkspaceOrg;
  projectCount: number;
  nested?: boolean;
}) {
  return (
    <Link
      href={levelHref({ kind: 'org', id: org.id })}
      data-plate-key={org.id}
      className={nested ? `${ROW_LINK} min-h-12 pl-11` : ROW_LINK}
    >
      {nested ? (
        <span
          aria-hidden
          className='absolute top-0 left-[26px] h-1/2 w-3.5 rounded-bl-md border-b border-l border-(--hair)'
        />
      ) : null}
      <Monogram id={org.id} name={org.name} size={nested ? 24 : 28} />
      <span className='flex min-w-0 flex-1 items-center gap-2'>
        <span className='truncate'>{org.name}</span>
        <PlanMark planId={org.planId} />
      </span>
      {org.role ? <span className='text-(--titanium) hidden text-[14px] sm:inline'>{org.role}</span> : null}
      <span className='text-(--ink-2) w-32 text-right text-[14px] tabular-nums'>
        {plural(projectCount, 'project', 'projects', 'No projects')}
      </span>
      <RowChevron />
    </Link>
  );
}
