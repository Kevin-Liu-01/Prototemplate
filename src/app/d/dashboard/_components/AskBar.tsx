'use client';

import { ArrowUp, Play } from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';

import { useMountEffect } from '@/lib/use-mount-effect';

import { LOCADEX_SKILLS } from '../_lib/fixtures';
import LocadexMark from './LocadexMark';
import SkillMark from './SkillMark';

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

const POP = '[animation:dash-grow-in_var(--dur-pop-in)_var(--ease-quint)]';

/**
 * The bar at the foot of every page: hand Locadex a job (⌘↵) or ask it a
 * question (↵). `/` focuses it, and focus shows the jobs people start
 * most. The prototype has no Locadex behind it: a send runs the sidebar's
 * field for a moment, as an answer would.
 */
export default function AskBar({ sideWidth, onSend }: { sideWidth: number; onSend: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);

  useMountEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || isEditable(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const send = (job: string) => {
    if (!job.trim()) return;
    setText('');
    inputRef.current?.blur();
    onSend();
  };
  const typed = text.trim().length > 0;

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
          send(text);
        }}
        className='glass group/bar pointer-events-auto relative flex h-12 w-full max-w-[560px] items-center gap-2 pr-2 pl-4 transition-shadow duration-(--dur-move) ease-(--ease-quint) focus-within:shadow-[var(--glass-edge),var(--glass-lift),0_0_0_3px_var(--accent-soft)]'
      >
        {focused && !typed ? (
          <div className='absolute inset-x-0 bottom-full flex flex-wrap justify-center gap-1.5 pb-2.5'>
            {LOCADEX_SKILLS.slice(0, 4).map((skill, index) => (
              <button
                key={skill.key}
                type='button'
                // Keeps the input's focus, so the row stays open until a starter is chosen.
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => send(skill.job)}
                style={{ animationDelay: `${index * 30}ms` }}
                className={`glass gt-press text-(--ink-2) hover:text-foreground flex h-8 items-center gap-1.5 px-3 text-[13px] ${POP} [animation-fill-mode:both] [--pop-from:0_6px]`}
              >
                <SkillMark letter={skill.letter} className='size-3.5' />
                {skill.job}
              </button>
            ))}
          </div>
        ) : null}
        <LocadexMark className='size-4 shrink-0' />
        <input
          ref={inputRef}
          value={text}
          aria-label='Ask Locadex or give it a job'
          placeholder='Ask Locadex, or give it a job'
          className='placeholder:text-(--titanium) h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none'
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send(text);
            } else if (event.key === 'Escape') {
              setText('');
              event.currentTarget.blur();
            }
          }}
        />
        {typed ? (
          <>
            <button
              type='button'
              onClick={() => send(text)}
              title='Run as a Locadex job (⌘↵)'
              className={`gt-press text-foreground flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-(--chip) px-3 text-[13px] font-medium shadow-(--chip-shadow) ${POP}`}
            >
              <Play aria-hidden className='size-3 fill-current' />
              Run
            </button>
            <button
              type='submit'
              aria-label='Ask'
              title='Ask (↵)'
              className={`gt-press grid size-8 shrink-0 place-items-center rounded-md bg-(--accent-ink) text-(--on-accent) ${POP}`}
            >
              <ArrowUp aria-hidden strokeWidth={2.5} className='size-4' />
            </button>
          </>
        ) : (
          <span className='text-(--titanium) shrink-0 rounded-md bg-(--group) px-2 text-[12px] leading-6 ring-1 ring-(--glass-line) ring-inset'>
            /
          </span>
        )}
      </form>
    </div>
  );
}
