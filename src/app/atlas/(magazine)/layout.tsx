import type { ReactNode } from 'react';
import { preload } from 'react-dom';

import './_atlas/styles/tokens.css';
import './_atlas/styles/parts.css';
import './_atlas/styles/cover.css';
import './_atlas/styles/plates.css';
import './_atlas/styles/reader.css';
import './_atlas/styles/decorations.css';
import './previous-mark.css';

/** The faces every press page opens on: its sans and its serif, Katagami Text and Katagami Serif. */
const FACES = ['/atlas/fonts/KatagamiText-latin.woff2', '/atlas/fonts/KatagamiSerif-latin.woff2'];

/* Atlas, General Translation's magazine, kept here at /atlas, the path
   it has on generaltranslation.com. Outside the viewer shell, with its own type and
   colors; each route's head comes from seoRoute like every other page. The
   faces it opens on are preloaded, so the text does not change face once it
   has painted. */
export default function PressLayout({ children }: { children: ReactNode }) {
  for (const href of FACES) preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return (
    <>
      {/* iOS can turn ISBNs and dates into links before React hydrates the page; React hoists this into the head. */}
      <meta name='format-detection' content='telephone=no, date=no, email=no, address=no' />
      {children}
    </>
  );
}
