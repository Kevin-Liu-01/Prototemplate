import type { ReactNode } from 'react';

export type StatusTone = 'success' | 'warning' | 'error' | 'progress' | 'idle';

const DOT: Record<StatusTone, string> = {
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  error: 'bg-status-error',
  progress: 'bg-status-in-progress',
  idle: 'bg-(--hair)',
};

/** A status as a coloured dot before its name. */
export default function StatusDot({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span className='inline-flex items-center gap-1.5 text-[14px] whitespace-nowrap'>
      <span aria-hidden className={`size-1.5 rounded-full ${DOT[tone]}`} />
      {children}
    </span>
  );
}
