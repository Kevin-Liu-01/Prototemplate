import type { ReactNode } from 'react';

const TONES = {
  plain: 'text-(--ink-2) bg-(--group) ring-1 ring-(--group-ring) ring-inset',
  good: 'bg-(--accent-soft) text-(--accent-ink)',
  bad: 'bg-destructive/10 text-destructive',
} as const;

export type PillTone = keyof typeof TONES;

/** A short status word beside a name. */
export default function Pill({ tone = 'plain', children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 text-[12px] leading-5 whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
