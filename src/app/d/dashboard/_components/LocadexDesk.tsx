'use client';

import { ArrowRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import PlateGroup from '@/components/motion/PlateGroup';

import {
  CONVERSATIONS,
  LOCADEX_SKILLS,
  ROUTINES,
  RUN_STATUS_NAMES,
  TRIGGER_NAMES,
  formatShortDay,
  lastRunOf,
} from '../_lib/fixtures';
import { BASE, locadexHref, sessionHref } from '../_lib/routes';
import { projectNames } from '../_lib/workspace';
import ChatStatus from './ChatStatus';
import { GROUP_ROWS } from './controls';
import Pill from './Pill';
import { RUN_STATUS_TONE } from './RunTable';
import SkillMark from './SkillMark';
import StatusDot from './StatusDot';

const RAIL = 'flex flex-col gap-5 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto';
const SECTION = 'text-(--titanium) flex h-7 items-center justify-between px-2.5 text-[12px]';
const ROW =
  'gt-press flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[14px] text-(--ink-2) outline-none transition-colors duration-(--dur-fast) ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-foreground';
const NEW = 'new';
/** Small on purpose, so the fixture's seven conversations show the "Show older" step; the dashboard loads 25 a page. */
const PAGE_SIZE = 5;

function Agents({ orgId }: { orgId: string }) {
  return (
    <section className='flex flex-col gap-1'>
      <h2 className={SECTION}>Agents</h2>
      <ul className='grid grid-cols-3 gap-1'>
        {LOCADEX_SKILLS.map((skill) => (
          <li key={skill.key}>
            <Link
              href={locadexHref(orgId, skill.job)}
              title={skill.goal}
              data-testid={`locadex-desk-agent-${skill.key}`}
              className='gt-press text-(--ink-2) hover:text-foreground focus-visible:ring-ring flex w-full flex-col items-center gap-1.5 rounded-md px-1 py-2 text-[12px] outline-none hover:bg-(--chip) focus-visible:ring-2'
            >
              <span className='bg-background text-foreground grid size-10 place-items-center rounded-md shadow-(--chip-shadow)'>
                <SkillMark letter={skill.letter} className='size-6' />
              </span>
              <span className='w-full truncate text-center'>{skill.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Conversations({ orgId, sessionId }: { orgId: string; sessionId: string | null }) {
  const [pages, setPages] = useState(1);
  const all = CONVERSATIONS.filter((chat) => chat.orgId === orgId);
  const chats = all.slice(0, pages * PAGE_SIZE);
  return (
    <nav aria-label='Conversations' className='flex flex-col gap-1'>
      <PlateGroup activeKey={sessionId ?? NEW} data-tone='raised' className='flex flex-col gap-0.5'>
        <Link
          href={`${BASE}/org/${orgId}/locadex`}
          data-plate-key={NEW}
          aria-current={sessionId ? undefined : 'page'}
          data-testid='locadex-desk-new'
          className={ROW}
        >
          <Plus aria-hidden className='size-4' />
          New conversation
        </Link>
        {chats.length > 0 ? <h2 className={`${SECTION} mt-3`}>Conversations</h2> : null}
        {chats.map((chat) => (
          <Link
            key={chat.id}
            href={sessionHref(orgId, chat.id)}
            data-plate-key={chat.id}
            aria-current={chat.id === sessionId ? 'page' : undefined}
            data-testid='locadex-chat-session-link'
            className={`${ROW} flex-col items-stretch gap-0.5`}
          >
            <span className='truncate'>{chat.title}</span>
            <span className='text-(--titanium) flex items-center justify-between gap-2 text-[12px]'>
              <ChatStatus status={chat.status} />
              <span className='tabular-nums'>{formatShortDay(chat.createdAt)}</span>
            </span>
          </Link>
        ))}
      </PlateGroup>
      {chats.length < all.length ? (
        <button type='button' onClick={() => setPages((count) => count + 1)} className={`${ROW} text-[13px]`}>
          Show older
        </button>
      ) : null}
    </nav>
  );
}

function Automations({ orgId }: { orgId: string }) {
  const routines = ROUTINES.filter((routine) => routine.orgId === orgId);
  return (
    <aside className={`${RAIL} hidden min-[90rem]:flex`}>
      <section className='flex flex-col gap-1'>
        <div className={SECTION}>
          <h2>Automations</h2>
          <Link href={`${BASE}/org/${orgId}/locadex/runs`} className='hover:text-foreground inline-flex items-center gap-1'>
            All runs
            <ArrowRight aria-hidden className='size-3' />
          </Link>
        </div>
        {routines.length === 0 ? (
          <p className='text-(--ink-2) px-2.5 text-[13px] leading-snug'>
            Agents that run on every change or on a schedule show here.
          </p>
        ) : (
          <ul className={GROUP_ROWS}>
            {routines.map((routine) => {
              const lastRun = lastRunOf(routine);
              return (
                <li key={routine.id} data-testid='locadex-desk-automation' className='flex flex-col gap-1 py-3'>
                  <div className='flex items-center gap-2'>
                    <span className='min-w-0 flex-1 truncate text-[14px] font-medium'>{routine.name}</span>
                    <Pill tone={routine.enabled ? 'good' : 'plain'}>{routine.enabled ? 'On' : 'Off'}</Pill>
                  </div>
                  <p className='text-(--titanium) truncate text-[12px]'>
                    {[routine.triggerType ? TRIGGER_NAMES[routine.triggerType] : null, projectNames(routine.projectIds) || null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {lastRun?.startedAt ? (
                    <span className='text-(--ink-2) text-[12px] [&>span]:text-[12px]'>
                      <StatusDot tone={RUN_STATUS_TONE[lastRun.status]}>
                        {RUN_STATUS_NAMES[lastRun.status]}
                        <span className='text-(--titanium)'>{formatShortDay(lastRun.startedAt)}</span>
                      </StatusDot>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </aside>
  );
}

/** Locadex as a desk: its agents and the conversations on the left, the chat in the middle, and the automations already running on the right. */
export default function LocadexDesk({
  orgId,
  sessionId,
  children,
}: {
  orgId: string;
  sessionId: string | null;
  children: ReactNode;
}) {
  return (
    <div className='grid gap-6 lg:grid-cols-[232px_minmax(0,1fr)] min-[90rem]:grid-cols-[232px_minmax(0,1fr)_264px]'>
      <div className={RAIL}>
        <Agents orgId={orgId} />
        <Conversations orgId={orgId} sessionId={sessionId} />
      </div>
      <div className='flex min-w-0 flex-col'>{children}</div>
      <Automations orgId={orgId} />
    </div>
  );
}
