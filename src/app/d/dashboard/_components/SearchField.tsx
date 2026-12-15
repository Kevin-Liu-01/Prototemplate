import { Search } from 'lucide-react';

/** A list filter in a page head. On a phone it takes the width its row leaves and starts at 11rem, so the actions beside it wrap below it. */
export default function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className='text-(--titanium) focus-within:text-(--ink-2) relative flex h-9 grow basis-44 items-center sm:w-60 sm:flex-none'>
      <Search aria-hidden className='pointer-events-none absolute left-3 size-4' />
      <input
        type='search'
        value={value}
        aria-label={label}
        placeholder={label}
        onChange={(event) => onChange(event.target.value)}
        className='placeholder:text-(--titanium) text-foreground h-full w-full rounded-md bg-(--group) pr-3 pl-9 text-[14px] ring-1 ring-(--group-ring) transition-[box-shadow,background-color] duration-(--dur-fast) outline-none ring-inset focus-visible:bg-(--chip) focus-visible:shadow-[0_0_0_3px_var(--accent-soft)] focus-visible:ring-(--accent-ink)/65'
      />
    </label>
  );
}
