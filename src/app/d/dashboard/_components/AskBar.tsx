'use client';

import { ArrowUp, CornerDownLeft, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState, type CSSProperties } from 'react';

import PlateGroup from '@/components/motion/PlateGroup';
import { useMountEffect } from '@/lib/use-mount-effect';

import { LOCADEX_AGENTS } from '../_lib/fixtures';
import { dockEntries, locadexHref, locadexKeep } from '../_lib/routes';
import { useMatch } from '../_lib/useMatch';
import LocadexMark from './LocadexMark';
import AgentMark from './AgentMark';

const MAX_ENTRIES = 6;
const POP = '[animation:dash-grow-in_var(--dur-pop-in)_var(--ease-quint)]';
const ROW =
  'flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-[14px] text-(--ink-2) outline-none aria-selected:text-foreground';

type Row = { key: string; kind: 'ask' } | { key: string; kind: 'entry'; title: string; href: string };

function optionId(key: string): string {
  return `ask-option-${key.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

function RowBody({ row, text }: { row: Row; text: string }) {
  if (row.kind === 'ask') {
    return (
      <>
        <span className='grid size-6 shrink-0 place-items-center rounded-md bg-(--accent-soft) text-(--accent-ink)'>
          <LocadexMark className='size-3.5' />
        </span>
        <span className='min-w-0 flex-1 truncate'>Ask Locadex “{text}”</span>
        <CornerDownLeft aria-hidden className='text-(--titanium) size-3.5 shrink-0' />
      </>
    );
  }
  return (
    <>
      <Search aria-hidden className='text-(--titanium) size-4 shrink-0' />
      <span className='min-w-0 flex-1 truncate'>{row.title}</span>
    </>
  );
}

/**
 * The bar at the foot of every page. Typing lists the pages, projects and
 * orgs that match above it; ↵ takes the words to the Locadex page, or
 * opens the result picked with the arrow keys. `/` focuses it, and focus
 * shows the jobs people start most. The prototype has no Locadex behind it,
 * so an ask runs the sidebar's field for a moment and writes the words into
 * the Locadex composer.
 */
export default function AskBar({ sideWidth, onSend }: { sideWidth: number; onSend: () => void }) {
  const router = useRouter();
  const { scope } = useMatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState(0);

  useMountEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || isEditable(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const text = query.trim();
  const rows: Row[] =
    text.length === 0
      ? []
      : [
          { key: 'ask', kind: 'ask' },
          ...dockEntries(scope, text)
            .slice(0, MAX_ENTRIES)
            .map((entry) => ({ ...entry, kind: 'entry' as const })),
        ];
  const selectedIndex = Math.min(selected, Math.max(rows.length - 1, 0));
  const selectedRow = rows[selectedIndex];

  const reset = () => {
    setQuery('');
    setSelected(0);
    inputRef.current?.blur();
  };
  const askLocadex = (words: string) => {
    reset();
    onSend();
    router.push(locadexHref('', locadexKeep(scope), words));
  };
  const open = (row: Row) => {
    if (row.kind === 'ask') {
      askLocadex(text);
      return;
    }
    reset();
    router.push(row.href);
  };

  return (
    <div
      style={{ '--bar-left': `${sideWidth + 12}px` } as CSSProperties}
      className='pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 lg:pr-5 lg:pl-(--bar-left)'
    >
      <form
        data-ask-launcher=''
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onSubmit={(event) => {
          event.preventDefault();
          if (selectedRow) open(selectedRow);
        }}
        className='glass group/bar pointer-events-auto relative flex h-12 w-full max-w-[560px] items-center gap-2 pr-2 pl-4 transition-shadow duration-(--dur-move) ease-(--ease-quint) focus-within:shadow-[var(--glass-edge),var(--glass-lift),0_0_0_3px_var(--accent-soft)]'
      >
        {focused && rows.length > 0 ? (
          <div
            role='listbox'
            id='ask-results'
            aria-label='Results'
            className={`glass absolute inset-x-0 bottom-full mb-2 max-h-[min(420px,60dvh)] overflow-y-auto p-1.5 ${POP} [animation-fill-mode:both] [--pop-from:0_6px]`}
          >
            <PlateGroup activeKey={selectedRow?.key ?? null}>
              {rows.map((row, index) => (
                <button
                  key={row.key}
                  id={optionId(row.key)}
                  type='button'
                  role='option'
                  tabIndex={-1}
                  data-plate-key={row.key}
                  aria-selected={index === selectedIndex}
                  className={ROW}
                  // Keeps the input's focus, so the list stays open until a row is chosen.
                  onPointerDown={(event) => event.preventDefault()}
                  onPointerMove={() => setSelected(index)}
                  onClick={() => open(row)}
                >
                  <RowBody row={row} text={text} />
                </button>
              ))}
            </PlateGroup>
          </div>
        ) : null}
        {focused && text.length === 0 ? (
          <div className='absolute inset-x-0 bottom-full flex flex-wrap justify-center gap-1.5 pb-2.5'>
            {LOCADEX_AGENTS.slice(0, 4).map((agent, index) => (
              <button
                key={agent.key}
                type='button'
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => askLocadex(agent.job)}
                style={{ animationDelay: `${index * 30}ms` }}
                className={`glass gt-press text-(--ink-2) hover:text-foreground flex h-8 items-center gap-1.5 px-3 text-[13px] ${POP} [animation-fill-mode:both] [--pop-from:0_6px]`}
              >
                <AgentMark letter={agent.letter} className='size-3.5' />
                {agent.job}
              </button>
            ))}
          </div>
        ) : null}
        <LocadexMark className='size-4 shrink-0' />
        <input
          ref={inputRef}
          value={query}
          role='combobox'
          aria-expanded={focused && rows.length > 0}
          aria-controls='ask-results'
          aria-activedescendant={focused && selectedRow ? optionId(selectedRow.key) : undefined}
          aria-label='Ask Locadex or search'
          placeholder='Ask Locadex anything'
          className='placeholder:text-(--titanium) h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none'
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Escape') {
              reset();
            } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && rows.length > 0) {
              event.preventDefault();
              const step = event.key === 'ArrowDown' ? 1 : -1;
              const next = (selectedIndex + step + rows.length) % rows.length;
              setSelected(next);
              const nextRow = rows[next];
              if (nextRow) document.getElementById(optionId(nextRow.key))?.scrollIntoView({ block: 'nearest' });
            }
          }}
        />
        {text.length > 0 ? (
          <button
            type='button'
            aria-label='Ask Locadex'
            title='Ask Locadex (↵)'
            onClick={() => askLocadex(text)}
            className={`gt-press grid size-8 shrink-0 place-items-center rounded-md bg-(--accent-ink) text-(--on-accent) ${POP}`}
          >
            <ArrowUp aria-hidden strokeWidth={2.5} className='size-4' />
          </button>
        ) : (
          <span className='text-(--titanium) shrink-0 rounded-md bg-(--group) px-2 text-[12px] leading-6 ring-1 ring-(--glass-line) ring-inset'>
            /
          </span>
        )}
      </form>
    </div>
  );
}
