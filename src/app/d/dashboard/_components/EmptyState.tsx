import type { ReactNode } from 'react';

import { GROUP } from './controls';

/** What a list says when it has nothing yet, centred on the list's own ground with the action that fills it. */
export default function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={`${GROUP} flex flex-col items-center gap-4 px-6 py-14 text-center`}>
      <p className='text-(--ink-2) max-w-[44ch] text-[15px]'>{children}</p>
      {action ?? null}
    </div>
  );
}
