'use client';

import { Switch } from 'radix-ui';
import { useState } from 'react';

import { RUN_STATUS_NAMES, TRIGGER_NAMES, formatShortDay, type RoutineRow } from '../_lib/fixtures';
import { projectNames } from '../_lib/workspace';
import { GROUP } from './controls';
import { RUN_STATUS_TONE } from './RunTable';
import StatusDot, { STATUS_FILL } from './StatusDot';

/** One automation: what starts it, where it runs, its switch, and its latest runs as a strip of bars, oldest first. The switch only flips in the page. */
export default function AutomationCard({ routine }: { routine: RoutineRow }) {
  const [active, setActive] = useState(routine.active);
  const latest = routine.recentRuns[0];
  const where = [routine.triggerType ? TRIGGER_NAMES[routine.triggerType] : null, projectNames(routine.projectIds) || null]
    .filter(Boolean)
    .join(' · ');
  return (
    <li data-testid='locadex-automation' className={`${GROUP} flex flex-col gap-4 p-4 ${active ? '' : 'text-(--ink-2)'}`}>
      <div className='flex items-start gap-4'>
        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <h4 className='truncate text-[15px] font-medium'>{routine.name}</h4>
          <p className='text-(--titanium) truncate text-[13px]'>{where}</p>
        </div>
        <Switch.Root
          checked={active}
          onCheckedChange={setActive}
          disabled={!routine.canToggle}
          aria-label={`Run ${routine.name} on its own`}
          data-testid='locadex-routine-switch'
          className='focus-visible:ring-ring relative h-6 w-11 shrink-0 rounded-full bg-(--hair) transition-colors duration-(--dur-fast) outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-(--accent-ink)'
        >
          <Switch.Thumb className='bg-background block size-5 translate-x-0.5 rounded-full shadow-(--chip-shadow) transition-transform duration-(--dur-fast) data-[state=checked]:translate-x-[22px]' />
        </Switch.Root>
      </div>
      {latest ? (
        <div className='flex items-center gap-3'>
          <ol aria-label='Latest runs' className='flex h-5 items-end gap-1'>
            {[...routine.recentRuns].reverse().map((run) => (
              <li
                key={run.id}
                title={RUN_STATUS_NAMES[run.status]}
                className={`h-full w-1.5 rounded-md ${STATUS_FILL[RUN_STATUS_TONE[run.status]]}`}
              >
                <span className='sr-only'>{RUN_STATUS_NAMES[run.status]}</span>
              </li>
            ))}
          </ol>
          <StatusDot tone={RUN_STATUS_TONE[latest.status]} small>
            {RUN_STATUS_NAMES[latest.status]}
            <span className='text-(--titanium)'>{formatShortDay(latest.at)}</span>
          </StatusDot>
        </div>
      ) : (
        <p className='text-(--titanium) text-[13px]'>No runs yet.</p>
      )}
    </li>
  );
}
