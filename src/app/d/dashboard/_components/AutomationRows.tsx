import {
  AUTOMATION_STATE_NAMES,
  PROVIDER_NAMES,
  TRIGGER_NAMES,
  formatStamp,
  type AutomationRow,
  type AutomationState,
} from '../_lib/fixtures';
import { WORKSPACE } from '../_lib/workspace';
import { ROW_LINK, stay } from './controls';
import RowChevron from './RowChevron';
import RowList from './RowList';
import StatusDot, { type StatusTone } from './StatusDot';

const STATE_TONE: Record<AutomationState, StatusTone> = {
  ACTIVE: 'success',
  PAUSED: 'idle',
  DISCONNECTED: 'warning',
  NEEDS_ATTENTION: 'warning',
};

export function projectNames(ids: readonly string[]): string {
  return ids
    .map((id) => WORKSPACE.projects.find((project) => project.id === id)?.name)
    .filter(Boolean)
    .join(', ');
}

function Details({ automation }: { automation: AutomationRow }) {
  const parts = [
    automation.provider ? PROVIDER_NAMES[automation.provider] : null,
    automation.locator === '.' ? 'Repository root' : automation.locator,
    automation.triggerType ? TRIGGER_NAMES[automation.triggerType] : 'No trigger',
    projectNames(automation.projectIds) || null,
  ].filter((part): part is string => Boolean(part));
  return <span className='text-(--titanium) truncate text-[13px]'>{parts.join('  ·  ')}</span>;
}

/** Configured automations as rows; in the prototype each opens nowhere. */
export default function AutomationRows({ automations }: { automations: AutomationRow[] }) {
  return (
    <RowList>
      {automations.map((automation) => (
        <a key={automation.id} href='#' onClick={stay} data-plate-key={automation.id} className={ROW_LINK}>
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='flex min-w-0 items-center gap-2'>
              <span className='truncate'>{automation.name}</span>
              {automation.shared ? (
                <span className='text-(--ink-2) shrink-0 rounded-md bg-(--accent-soft) px-2 text-[12px] leading-5'>
                  Shared
                </span>
              ) : null}
            </span>
            <Details automation={automation} />
          </span>
          <span className='text-(--ink-2) hidden text-[14px] tabular-nums md:inline'>
            {automation.lastRunAt ? `Last run ${formatStamp(automation.lastRunAt)}` : 'No runs yet'}
          </span>
          <span className='shrink-0 text-right sm:w-36'>
            <StatusDot tone={STATE_TONE[automation.state]}>{AUTOMATION_STATE_NAMES[automation.state]}</StatusDot>
          </span>
          <RowChevron />
        </a>
      ))}
    </RowList>
  );
}
