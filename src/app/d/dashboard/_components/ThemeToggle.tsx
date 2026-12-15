'use client';

import { toggleTheme } from '@/lib/theme';

/** Flips between light and dark in one press, with the site's ◐ and ◑ glyphs. */
export default function ThemeToggle() {
  return (
    <button
      type='button'
      aria-label='Switch between light and dark mode'
      title='Switch between light and dark mode'
      className='gt-press text-(--ink-2) hover:text-foreground focus-visible:ring-ring flex size-10 shrink-0 items-center justify-center rounded-md text-[16px] transition-colors duration-(--dur-fast) ease-out outline-none hover:bg-(--plate-hover) focus-visible:ring-2'
      onClick={() => toggleTheme()}
    >
      {/* The root attribute is set before paint, so CSS picks the glyph without waiting for hydration. */}
      <span aria-hidden className='dark:hidden'>
        ◐
      </span>
      <span aria-hidden className='hidden dark:inline'>
        ◑
      </span>
    </button>
  );
}
