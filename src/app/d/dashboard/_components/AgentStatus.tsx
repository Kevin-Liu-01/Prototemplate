import { TRIGGER_NAMES, type RoutineRow } from '../_lib/fixtures';
import StatusDot from './StatusDot';

/** What an agent is doing on its own: running now, on and when it starts, paused, or nothing until someone asks. */
export default function AgentStatus({ routines, small = false }: { routines: readonly RoutineRow[]; small?: boolean }) {
  const active = routines.find((routine) => routine.active);
  if (routines.some((routine) => routine.recentRuns[0]?.status === 'RUNNING')) {
    return (
      <StatusDot tone='progress' small={small}>
        Running now
      </StatusDot>
    );
  }
  if (active) {
    return (
      <StatusDot tone='success' small={small}>
        {active.triggerType ? TRIGGER_NAMES[active.triggerType] : 'On'}
      </StatusDot>
    );
  }
  if (routines.length > 0) {
    return (
      <StatusDot tone='idle' small={small}>
        Paused
      </StatusDot>
    );
  }
  return <span className={`text-(--titanium) ${small ? 'text-[12px]' : 'text-[14px]'}`}>When you ask</span>;
}
