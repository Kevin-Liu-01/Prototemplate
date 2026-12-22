'use client';

import { useLayoutWork } from '../hooks';
import { THEME_KEY } from './ThemeSwitch';

/* Keeps the reader's theme when the page moves to another locale: the move
   renders the root layout afresh, which sets <html> back to the layout's own
   attributes (data-theme='dark'), and the layout's theme script runs only on
   a full load. Before that render paints, this stamps the saved choice on
   again. */
export default function KeepTheme() {
  useLayoutWork(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark')
        document.documentElement.dataset.theme = saved;
    } catch {
      // private mode: nothing saved to keep, and the switch's attribute went with the old <html>
    }
  });
  return null;
}
