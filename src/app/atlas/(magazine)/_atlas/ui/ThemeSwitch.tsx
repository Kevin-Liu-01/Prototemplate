'use client';

import { useGT } from 'gt-next';
import { useState } from 'react';

import { useMountEffect } from '../hooks';
import { MoonIcon, SunIcon } from './icons';

/** The storage key the layout's theme script reads ([locale]/layout.tsx), and KeepTheme after a move to another locale. */
export const THEME_KEY = 'gt-theme';

type Theme = 'light' | 'dark';

/* The light and dark switch at the bottom left of every page: it stamps
   data-theme on <html> and keeps the choice for the layout's theme script to
   read on the next visit. */
export default function ThemeSwitch() {
  const t = useGT();
  const [theme, setTheme] = useState<Theme>('dark');

  useMountEffect(() => {
    const html = document.documentElement;
    const read = () =>
      setTheme(html.dataset.theme === 'light' ? 'light' : 'dark');
    read();
    // the layout's theme script, another tab or another switch can change it too
    const observer = new MutationObserver(read);
    observer.observe(html, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  });

  const flip = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // private mode: the attribute alone carries the choice for the visit
    }
    setTheme(next);
  };

  return (
    <button
      type='button'
      className='gtp-theme'
      data-testid='atlas-theme'
      onClick={flip}
      aria-label={theme === 'light' ? t`Dark theme` : t`Light theme`}
    >
      {theme === 'light' ? <MoonIcon size={15} /> : <SunIcon size={15} />}
    </button>
  );
}
