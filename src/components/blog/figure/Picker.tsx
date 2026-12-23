import React from 'react';

/** Text tabs that pick one of a figure's states; the active one is underlined in the accent. */
export default function Picker({
  items,
  index,
  onPick,
  label,
  testId,
}: {
  items: React.ReactNode[];
  index: number;
  onPick: (i: number) => void;
  label: string;
  testId: string;
}) {
  return (
    <div
      role='group'
      aria-label={label}
      className='flex flex-wrap gap-x-3 gap-y-1 border-b border-(--fig-hair) sm:gap-x-4'
    >
      {items.map((item, i) => (
        <button
          key={i}
          type='button'
          aria-pressed={i === index}
          onClick={() => onPick(i)}
          className={`-mb-px cursor-pointer border-b-2 pt-1 pb-2 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none sm:text-[14px] ${
            i === index
              ? 'border-(--fig-accent-line) text-(--fig-ink)'
              : 'border-transparent text-(--fig-muted) hover:text-(--fig-ink)'
          }`}
          data-testid={`${testId}-${i}`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
