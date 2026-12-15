import { ChevronRight } from 'lucide-react';

/** The trailing mark of a row that opens a page; it leans forward on hover. */
export default function RowChevron() {
  return (
    <ChevronRight
      aria-hidden
      className='text-(--titanium) size-4 shrink-0 transition-transform duration-(--dur-fast) ease-(--ease-quint) group-hover/row:translate-x-0.5'
    />
  );
}
