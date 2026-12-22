import type { ReactNode } from 'react';
import { preload } from 'react-dom';

import './_atlas/styles/tokens.css';
import './_atlas/styles/parts.css';
import './_atlas/styles/plates.css';
import './_atlas/styles/reader.css';
import './_atlas/styles/decorations.css';

/** The faces every press page opens on: its sans and its serif, Katagami Text and Katagami Serif. */
const FACES = ['/fonts/katagami/KatagamiText-latin.woff2', '/fonts/katagami/KatagamiSerif-latin.woff2'];

/* The shelf: Atlas as it stood before the magazine, kept to explore with a
   frozen copy of the code it ran on then (./_atlas), so the live magazine can
   follow gt-cloud without it. */
export default function ShelfLayout({ children }: { children: ReactNode }) {
  for (const href of FACES) preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return children;
}
