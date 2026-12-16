'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import PlateGroup from '@/components/motion/PlateGroup';

import { CONVERSATIONS, formatShortDay } from '../_lib/fixtures';
import { BASE, sessionHref } from '../_lib/routes';
import ChatStatus from './ChatStatus';

const SECTION = 'text-(--titanium) flex h-7 items-center justify-between px-2.5 text-[12px]';
const ROW =
  'gt-press flex min-h-9 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[14px] text-(--ink-2) outline-none transition-colors duration-(--dur-fast) ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-foreground';
const NEW = 'new';
/** Small on purpose, so the fixture's seven conversations show the "Show older" step; the dashboard loads 25 a page. */
const PAGE_SIZE = 5;

function Conversations({ orgId, sessionId, onAgent }: { orgId: string; sessionId: string | null; onAgent: boolean }) {
  const [pages, setPages] = useState(1);
  const all = CONVERSATIONS.filter((chat) => chat.orgId === orgId);
  const chats = all.slice(0, pages * PAGE_SIZE);
  const fresh = !sessionId && !onAgent;
  return (
    <nav aria-label='Conversations' className='flex flex-col gap-1'>
      <h2 className={SECTION}>Conversations</h2>
      <PlateGroup activeKey={sessionId ?? (onAgent ? null : NEW)} data-tone='raised' className='flex flex-col gap-0.5'>
        <Link
          href={`${BASE}/org/${orgId}/locadex`}
          data-plate-key={NEW}
          aria-current={fresh ? 'page' : undefined}
          data-testid='locadex-desk-new'
          className={ROW}
        >
          <Plus aria-hidden className='size-4' />
          New conversation
        </Link>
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

/** Locadex as one chat screen: the conversations on the left, and beside them a new conversation, an agent, or the conversation that is open. */
export default function LocadexDesk({
  orgId,
  sessionId,
  onAgent,
  children,
}: {
  orgId: string;
  sessionId: string | null;
  onAgent: boolean;
  children: ReactNode;
}) {
  return (
    <div className='grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]'>
      <div className='lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto'>
        <Conversations orgId={orgId} sessionId={sessionId} onAgent={onAgent} />
      </div>
      <div className='flex min-w-0 flex-col'>{children}</div>
    </div>
  );
}
