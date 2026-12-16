'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { LOCADEX_AGENTS, RUN_STATUS_NAMES, formatShortDay, type ActivityItem } from '../_lib/fixtures';
import { locadexHref, type LocadexKeep } from '../_lib/routes';
import { RUN_STATUS_TONE } from '../_lib/runLabels';
import { projectNames } from '../_lib/workspace';
import AgentMark from './AgentMark';
import ChatStatus from './ChatStatus';
import { ROW_LINK, SECONDARY } from './controls';
import EmptyState from './EmptyState';
import LocadexMark from './LocadexMark';
import RowChevron from './RowChevron';
import RowList from './RowList';
import StatusDot from './StatusDot';

const PAGE_SIZE = 8;
const GLYPH = 'bg-background text-foreground grid size-8 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)';

/** One line of Locadex's activity: who did it, what it was, which projects (on the org's list), how it went, and when; it opens the conversation or the run. */
function ActivityRow({ item, keep, showsProjects }: { item: ActivityItem; keep: LocadexKeep; showsProjects: boolean }) {
  const agent = item.kind === 'run' ? LOCADEX_AGENTS.find((candidate) => candidate.key === item.agentKey) : undefined;
  const projects = showsProjects ? projectNames(item.projectIds) || null : null;
  const meta =
    item.kind === 'run'
      ? [agent?.name, projects, item.prNumber === null ? null : `PR #${item.prNumber}`]
      : ['Conversation', projects];
  const run = item.kind === 'run';
  return (
    <Link
      href={locadexHref(`${run ? 'runs' : 'conversations'}/${item.id}`, keep)}
      data-plate-key={`${item.kind}:${item.id}`}
      data-testid={run ? 'locadex-activity-run' : 'locadex-activity-conversation'}
      className={ROW_LINK}
    >
      <span className={GLYPH}>
        {agent ? <AgentMark letter={agent.letter} className='size-5' /> : <LocadexMark className='size-4' />}
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate font-medium'>{item.title}</span>
        <span className='text-(--titanium) truncate text-[13px]'>{meta.filter(Boolean).join(' · ')}</span>
      </span>
      <span className='hidden text-[13px] sm:inline-flex'>
        {item.kind === 'run' ? (
          <StatusDot tone={RUN_STATUS_TONE[item.status]} small>
            {RUN_STATUS_NAMES[item.status]}
          </StatusDot>
        ) : (
          <ChatStatus status={item.status} />
        )}
      </span>
      <span className='text-(--titanium) hidden w-14 text-right text-[13px] tabular-nums sm:inline'>{formatShortDay(item.at)}</span>
      <RowChevron />
    </Link>
  );
}

/** Activity lines on one list; with `paged`, a page at a time behind Show more. An org's list names each line's projects. */
export default function ActivityFeed({
  items,
  keep,
  showsProjects,
  empty,
  paged = true,
}: {
  items: ActivityItem[];
  keep: LocadexKeep;
  showsProjects: boolean;
  empty?: ReactNode;
  paged?: boolean;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);
  if (items.length === 0) return empty ? <EmptyState>{empty}</EmptyState> : null;
  const visible = paged ? items.slice(0, shown) : items;
  return (
    <div className='flex flex-col gap-3'>
      <RowList>
        {visible.map((item) => (
          <ActivityRow key={`${item.kind}:${item.id}`} item={item} keep={keep} showsProjects={showsProjects} />
        ))}
      </RowList>
      {visible.length < items.length ? (
        <button type='button' className={`${SECONDARY} self-center`} onClick={() => setShown((count) => count + PAGE_SIZE)}>
          Show more
        </button>
      ) : null}
    </div>
  );
}
