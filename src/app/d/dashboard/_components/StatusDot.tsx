import type { ReactNode } from 'react';

export type StatusTone = 'success' | 'warning' | 'error' | 'progress' | 'idle';

/** Each tone's fill, for any mark that shows a status by colour. */
export const STATUS_FILL: Record<StatusTone, string> = {
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  error: 'bg-status-error',
  progress: 'bg-status-in-progress',
  idle: 'bg-(--hair)',
};

/** A status as a coloured dot before its name; `small` sets it at caption size. */
export default function StatusDot({ tone, small = false, children }: { tone: StatusTone; small?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${small ? 'text-[12px]' : 'text-[14px]'}`}>
      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${STATUS_FILL[tone]}`} />
      {children}
    </span>
  );
}
