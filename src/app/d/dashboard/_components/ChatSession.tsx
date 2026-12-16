'use client';

import { ArrowUp, Ban, Check, CircleX, LoaderCircle } from 'lucide-react';
import { useState } from 'react';

import { TRANSCRIPTS, type ChatMessage, type ChatStatus as Status, type ToolStatus } from '../_lib/fixtures';
import ChatStatus from './ChatStatus';
import { PRIMARY, SECONDARY } from './controls';

const TOOL_ICON: Record<ToolStatus, typeof Check> = {
  completed: Check,
  running: LoaderCircle,
  failed: CircleX,
  interrupted: Ban,
};

/** Runs of the same tool fold into one line with a count, the way the dashboard's trace shows them. */
function groupTools(tools: { name: string; status: ToolStatus }[]) {
  const groups: { name: string; status: ToolStatus; count: number }[] = [];
  for (const tool of tools) {
    const previous = groups.at(-1);
    if (previous?.name === tool.name) {
      previous.count += 1;
      if (tool.status !== 'completed') previous.status = tool.status;
    } else {
      groups.push({ ...tool, count: 1 });
    }
  }
  return groups;
}

function Trace({ tools }: { tools: { name: string; status: ToolStatus }[] }) {
  return (
    <ul className='flex flex-col gap-1.5'>
      {groupTools(tools).map((tool, index) => {
        const Icon = TOOL_ICON[tool.status];
        return (
          <li
            key={`${tool.name}-${index}`}
            className={`flex items-center gap-2 text-[14px] ${tool.status === 'failed' || tool.status === 'interrupted' ? 'text-status-error' : 'text-(--ink-2)'}`}
          >
            <Icon aria-hidden className={`size-3.5 shrink-0 ${tool.status === 'running' ? 'animate-spin' : ''}`} />
            <span className='font-mono text-[13px]'>
              {tool.name}
              {tool.count > 1 ? ` ×${tool.count}` : ''}
            </span>
            {tool.status === 'completed' ? null : <span className='text-(--titanium)'>{tool.status}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function Message({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <p className='ml-auto max-w-[85%] rounded-md bg-(--group) px-3.5 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap'>
        {message.text}
      </p>
    );
  }
  if (message.role === 'cancelled') {
    return (
      <p className='text-(--titanium) flex items-center gap-3 text-[13px] before:h-px before:flex-1 before:bg-(--hair-soft) after:h-px after:flex-1 after:bg-(--hair-soft)'>
        <Ban aria-hidden className='size-3.5' />
        Stopped
      </p>
    );
  }
  if (message.role === 'error') {
    return <p className='bg-status-error/10 text-status-error w-fit max-w-[85%] rounded-md px-3.5 py-2.5 text-[15px]'>{message.text}</p>;
  }
  return (
    <div className='flex flex-col gap-3'>
      {message.tools.length > 0 ? <Trace tools={message.tools} /> : null}
      {message.text ? <p className='text-[15px] leading-relaxed'>{message.text}</p> : null}
    </div>
  );
}

/** A conversation as its transcript, with the follow-up composer pinned under it. The prototype sends nothing. */
export default function ChatSession({ sessionId, status }: { sessionId: string; status: Status }) {
  const [message, setMessage] = useState('');
  const messages = TRANSCRIPTS[sessionId] ?? [];
  const working = status === 'working';
  return (
    <div className='mx-auto flex w-full max-w-[760px] flex-col gap-6 lg:min-h-[calc(100dvh-15rem)]'>
      <div className='flex flex-col gap-6'>
        {messages.map((entry) => (
          <Message key={entry.id} message={entry} />
        ))}
        {working ? (
          <p role='status' className='text-(--ink-2) flex items-center gap-2 text-[14px]'>
            <LoaderCircle aria-hidden className='size-3.5 animate-spin' />
            Locadex is working
          </p>
        ) : null}
      </div>
      <form className='glass sticky bottom-4 z-10 mt-auto flex flex-col gap-2 p-3' onSubmit={(event) => event.preventDefault()}>
        <label htmlFor='locadex-chat-follow-up' className='sr-only'>
          Send a follow-up
        </label>
        <textarea
          id='locadex-chat-follow-up'
          data-testid='locadex-chat-follow-up'
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder='Send a follow-up…'
          rows={2}
          className='placeholder:text-(--titanium) w-full resize-none bg-transparent px-1 text-[15px] outline-none'
        />
        <div className='flex items-center justify-between gap-3'>
          <div role='status' className='flex min-w-0 items-center gap-3 px-1 text-[13px]'>
            <ChatStatus status={status} />
            <span className='text-(--titanium) hidden sm:inline'>Enter to send · Shift+Enter for a new line</span>
          </div>
          <div className='flex gap-2'>
            {working ? (
              <button type='button' className={SECONDARY}>
                Stop
              </button>
            ) : null}
            <button type='submit' className={PRIMARY} disabled={!message.trim()}>
              Send
              <ArrowUp aria-hidden strokeWidth={2.5} className='size-4' />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
