import { Ban, Check, CircleX, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';

import type { ChatStatus as Status } from '../_lib/fixtures';

const STATUS: Record<Status, { label: string; tone: string; icon: ReactNode }> = {
  working: { label: 'Working', tone: 'text-status-in-progress', icon: <LoaderCircle aria-hidden className='size-3.5 animate-spin' /> },
  idle: { label: 'Ready', tone: 'text-status-success', icon: <Check aria-hidden className='size-3.5' /> },
  failed: { label: 'Failed', tone: 'text-status-error', icon: <CircleX aria-hidden className='size-3.5' /> },
  stopped: { label: 'Stopped', tone: 'text-(--titanium)', icon: <Ban aria-hidden className='size-3.5' /> },
};

export default function ChatStatus({ status }: { status: Status }) {
  const { label, tone, icon } = STATUS[status];
  return (
    <span className={`flex items-center gap-1.5 ${tone}`}>
      {icon}
      {label}
    </span>
  );
}
