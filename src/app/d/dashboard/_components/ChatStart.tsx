'use client';

import { ArrowUp, Check } from 'lucide-react';
import { useState } from 'react';

import { LOCADEX_SKILLS, REPOSITORIES } from '../_lib/fixtures';
import { WORKSPACE } from '../_lib/workspace';
import { GROUP, PRIMARY, SECTION_LABEL } from './controls';
import SkillMark from './SkillMark';

/** Hands Locadex a job: what to do, on which repositories; `suggestions` puts the agents' jobs under the message as chips. The prototype has no Locadex behind it, so Start sends nothing. */
export default function ChatStart({
  orgId,
  initialMessage,
  suggestions = true,
}: {
  orgId: string;
  initialMessage: string;
  suggestions?: boolean;
}) {
  const projects = WORKSPACE.projects.filter((project) => project.orgId === orgId);
  const repositories = REPOSITORIES.filter((repository) => projects.some((project) => project.id === repository.projectId));
  const [message, setMessage] = useState(initialMessage);
  const [selected, setSelected] = useState<string[]>(() => repositories.map((repository) => repository.id));

  return (
    <form className='flex flex-col gap-6' onSubmit={(event) => event.preventDefault()}>
      <div className={`${GROUP} focus-within:ring-ring flex flex-col gap-3 p-3 focus-within:ring-2`}>
        <label htmlFor='locadex-chat-message' className='sr-only'>
          What should Locadex do?
        </label>
        <textarea
          id='locadex-chat-message'
          data-testid='locadex-chat-message'
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder='Audit these repositories for untranslated user-facing text and open pull requests with fixes.'
          rows={4}
          className='placeholder:text-(--titanium) min-h-24 w-full resize-none bg-transparent px-1 text-[15px] leading-relaxed outline-none'
        />
        <div className='flex flex-wrap items-center gap-1.5'>
          {(suggestions ? LOCADEX_SKILLS : []).map((skill) => (
            <button
              key={skill.key}
              type='button'
              onClick={() => setMessage(skill.job)}
              className='gt-press text-(--ink-2) hover:text-foreground flex h-8 items-center gap-1.5 rounded-md bg-(--chip) px-3 text-[13px] shadow-(--chip-shadow) transition-colors duration-(--dur-fast)'
            >
              <SkillMark letter={skill.letter} className='size-3.5' />
              {skill.name}
            </button>
          ))}
          <button type='submit' disabled={selected.length === 0} className={`${PRIMARY} ml-auto`}>
            Start
            <ArrowUp aria-hidden strokeWidth={2.5} className='size-4' />
          </button>
        </div>
      </div>

      <fieldset className='flex flex-col gap-2'>
        <legend className={`${SECTION_LABEL} mb-2`}>Repositories, up to 100</legend>
        {repositories.length === 0 ? (
          <p className='text-(--ink-2) px-1 text-[14px]'>Connect a GitHub repository to start a session.</p>
        ) : (
          <div className='flex flex-wrap gap-1.5'>
            {repositories.map((repository) => {
              const checked = selected.includes(repository.id);
              return (
                <label
                  key={repository.id}
                  className={`gt-press flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-[13px] ring-1 transition-colors duration-(--dur-fast) ring-inset has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ring) ${checked ? 'text-foreground bg-(--chip) shadow-(--chip-shadow) ring-transparent' : 'text-(--ink-2) ring-(--group-ring)'}`}
                >
                  <input
                    type='checkbox'
                    className='sr-only'
                    checked={checked}
                    onChange={(event) =>
                      setSelected((current) =>
                        event.target.checked ? [...current, repository.id] : current.filter((id) => id !== repository.id)
                      )
                    }
                  />
                  <span
                    className={`grid size-4 place-items-center rounded-full ${checked ? 'bg-(--accent-ink) text-(--on-accent)' : 'ring-1 ring-(--group-ring) ring-inset'}`}
                  >
                    {checked ? <Check aria-hidden strokeWidth={3} className='size-2.5' /> : null}
                  </span>
                  <span className='max-w-56 truncate font-medium'>{repository.name}</span>
                  <span className='text-(--titanium) max-w-40 truncate'>
                    {projects.find((project) => project.id === repository.projectId)?.name}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>
    </form>
  );
}
