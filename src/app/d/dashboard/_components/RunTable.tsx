import {
  RUN_STATUS_NAMES,
  RUN_TYPE_NAMES,
  TRIGGER_NAMES,
  formatDuration,
  formatStamp,
  type RunRow,
  type RunStatus,
} from '../_lib/fixtures';
import { projectNames } from './AutomationRows';
import { GROUP, stay } from './controls';
import StatusDot, { type StatusTone } from './StatusDot';

const STATUS_TONE: Record<RunStatus, StatusTone> = {
  COMPLETED: 'success',
  BLOCKED: 'warning',
  FAILED: 'error',
  RUNNING: 'progress',
  PENDING: 'idle',
  CANCELLED: 'idle',
};

const NONE = <span className='text-(--titanium)'>—</span>;
const HEAD = 'py-3 pr-3 font-normal';

/** Automation runs as a table; org tables name each run's projects. */
export default function RunTable({ runs, showsProjects }: { runs: RunRow[]; showsProjects: boolean }) {
  return (
    <div className={`${GROUP} overflow-x-auto px-4`}>
      <table className='w-full text-left text-[15px]'>
        <thead className='text-(--titanium) text-[13px]'>
          <tr>
            <th className={HEAD}>Automation</th>
            <th className={HEAD}>Status</th>
            {showsProjects ? <th className={`${HEAD} hidden lg:table-cell`}>Project</th> : null}
            <th className={`${HEAD} hidden md:table-cell`}>Trigger</th>
            <th className={`${HEAD} hidden md:table-cell`}>Branch</th>
            <th className={`${HEAD} hidden sm:table-cell`}>Started</th>
            <th className='hidden py-3 text-right font-normal sm:table-cell'>Duration</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className='border-t border-(--hair-soft)'>
              <td className='py-3.5 pr-3'>
                <a
                  href='#' onClick={stay}
                  className='focus-visible:ring-ring block max-w-40 truncate sm:max-w-52 rounded-md outline-none hover:underline focus-visible:ring-2'
                >
                  {run.name ?? RUN_TYPE_NAMES[run.type]}
                </a>
              </td>
              <td className='py-3.5 pr-3'>
                <StatusDot tone={STATUS_TONE[run.status]}>{RUN_STATUS_NAMES[run.status]}</StatusDot>
              </td>
              {showsProjects ? (
                <td className='text-(--ink-2) hidden py-3.5 pr-3 text-[14px] lg:table-cell'>
                  <span className='block max-w-32 truncate'>{projectNames(run.projectIds) || NONE}</span>
                </td>
              ) : null}
              <td className='text-(--ink-2) hidden py-3.5 pr-3 text-[14px] whitespace-nowrap md:table-cell'>
                {run.triggerType ? TRIGGER_NAMES[run.triggerType] : NONE}
              </td>
              <td className='text-(--ink-2) hidden py-3.5 pr-3 md:table-cell'>
                {run.branch ? (
                  <span className='flex max-w-36 min-w-0 items-center gap-2'>
                    <code className='truncate font-mono text-[13px]'>{run.branch}</code>
                    {run.prNumber ? <span className='shrink-0 text-[13px] tabular-nums'>#{run.prNumber}</span> : null}
                  </span>
                ) : (
                  NONE
                )}
              </td>
              <td className='text-(--ink-2) hidden py-3.5 pr-3 text-[14px] whitespace-nowrap tabular-nums sm:table-cell'>
                {run.startedAt ? formatStamp(run.startedAt) : NONE}
              </td>
              <td className='text-(--ink-2) hidden py-3.5 text-right text-[14px] tabular-nums sm:table-cell'>
                {run.durationMs === null ? NONE : formatDuration(run.durationMs)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
