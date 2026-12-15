import type { ReactNode } from 'react';

import { GROUP_ROWS } from './controls';

export type Fact = { key: string; label: ReactNode; value: ReactNode };

/** Labelled values as grouped rows, a settings pane's key-value grammar. */
export default function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className={GROUP_ROWS}>
      {facts.map((fact) => (
        <div key={fact.key} className='grid gap-1 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-6'>
          <dt className='text-(--titanium) text-[14px]'>{fact.label}</dt>
          <dd className='min-w-0 text-[15px]'>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
