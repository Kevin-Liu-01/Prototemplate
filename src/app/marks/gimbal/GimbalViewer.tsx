'use client';

import Link from 'next/link';
import type { MouseEvent, ReactNode, RefObject } from 'react';
import { useRef } from 'react';

import { GimbalAsciiDemo, GimbalMetalViewer } from '@/components/docs/demos/lazy';
import { BookHead } from '@/components/viewer/BookView';
import { Sheet } from '@/components/viewer/Sheet';
import { usePtShell } from '@/components/viewer/shell-context';
import { useReadLine } from '@/components/viewer/useReadLine';
import { ViewerShell } from '@/components/viewer/ViewerShell';
import { byline } from '@/lib/credit';
import { PAGE_NAMES } from '@/lib/page-names';
import type { PageUpdated } from '@/lib/page-updated';
import type { ShellMode, ShellSection } from '@/lib/shell-data';
import { pad2 } from '@/lib/shell-data';

import { Downloads, InkFilms, Section, sectionsIn, Terms } from '../MarkBook';
import type { GroundFile, MarkFile } from '../MarkBook';
import {
  BUILD_ID,
  BUILD_LEAD,
  BUILD_PARTS,
  BUILD_TITLE,
  FILES,
  GLYPH_FILES,
  GLYPH_ID,
  GLYPH_LEAD,
  GLYPH_TITLE,
  LINE_FILES,
  LINE_ID,
  LINE_LEAD,
  LINE_LOGO_FILES,
  LINE_LOGO_ID,
  LINE_LOGO_LEAD,
  LINE_LOGO_TITLE,
  LINE_TITLE,
  DOTS_FILES,
  DOTS_ID,
  DOTS_LEAD,
  DOTS_TITLE,
  CHARS_FILES,
  CHARS_ID,
  CHARS_LEAD,
  CHARS_TITLE,
  LIVE_ID,
  LIVE_LEAD,
  LIVE_TITLE,
  TEXT_DIR,
  TEXT_FILES,
  TEXT_ID,
  TEXT_LEAD,
  TEXT_TITLE,
  METAL_FILES,
  METAL_ID,
  METAL_LEAD,
  METAL_TITLE,
  PLAIN_FILES,
  PLAIN_ID,
  PLAIN_LEAD,
  PLAIN_TITLE,
} from './content';

const MODES: readonly ShellMode[] = ['book'];

type Part = { id: string; title: string; lead: string; fact: string; count: number };

const films = (n: number) => `${n} films`;

/** The page's sections in order: the gimbal live first, its 20 lines of text, its films, then how they are built. */
const PARTS: readonly Part[] = [
  { id: LIVE_ID, title: LIVE_TITLE, lead: LIVE_LEAD, fact: 'Live', count: 1 },
  { id: TEXT_ID, title: TEXT_TITLE, lead: TEXT_LEAD, fact: '20 lines', count: TEXT_FILES.length },
  { id: PLAIN_ID, title: PLAIN_TITLE, lead: PLAIN_LEAD, fact: films(PLAIN_FILES.length), count: PLAIN_FILES.length },
  { id: GLYPH_ID, title: GLYPH_TITLE, lead: GLYPH_LEAD, fact: films(GLYPH_FILES.length), count: GLYPH_FILES.length },
  { id: DOTS_ID, title: DOTS_TITLE, lead: DOTS_LEAD, fact: films(DOTS_FILES.length), count: DOTS_FILES.length },
  { id: CHARS_ID, title: CHARS_TITLE, lead: CHARS_LEAD, fact: films(CHARS_FILES.length), count: CHARS_FILES.length },
  { id: METAL_ID, title: METAL_TITLE, lead: METAL_LEAD, fact: films(METAL_FILES.length), count: METAL_FILES.length },
  { id: LINE_ID, title: LINE_TITLE, lead: LINE_LEAD, fact: films(LINE_FILES.length), count: LINE_FILES.length },
  { id: LINE_LOGO_ID, title: LINE_LOGO_TITLE, lead: LINE_LOGO_LEAD, fact: films(LINE_LOGO_FILES.length), count: LINE_LOGO_FILES.length },
  { id: BUILD_ID, title: BUILD_TITLE, lead: BUILD_LEAD, fact: `${BUILD_PARTS.length} parts`, count: BUILD_PARTS.length },
];

/** The list under Knowledge > Marks > Gimbal. */
const SECTIONS: readonly ShellSection[] = [
  {
    id: 'gimbal-book',
    label: PAGE_NAMES.gimbal.name,
    under: 'gimbal',
    items: PARTS.map((part, i) => ({ id: part.id, n: pad2(i + 1), title: part.title })),
  },
];

export type GimbalFiles = {
  metalFiles: readonly GroundFile[];
  plainFiles: readonly GroundFile[];
  glyphFiles: readonly GroundFile[];
  lineFiles: readonly GroundFile[];
  lineLogoFiles: readonly GroundFile[];
  dotsFiles: readonly GroundFile[];
  charsFiles: readonly GroundFile[];
  /** the gimbal's text files under /ascii */
  textFiles: readonly MarkFile[];
  /** the films' length in seconds, from scripts/build/armillary.json */
  seconds: number;
};

type BookProps = GimbalFiles & {
  sheetRef: RefObject<HTMLDivElement | null>;
  jumpRef: RefObject<(id: string) => void>;
  activeOut: RefObject<string>;
  updated: PageUpdated;
};

function GimbalBook({ sheetRef, jumpRef, activeOut, updated, seconds, ...files }: BookProps) {
  const { active, ready, select } = usePtShell();
  activeOut.current = active;

  const { jump, onContents } = useReadLine({ rootRef: sheetRef, selector: '.mf-sec', active, select, ready, smooth: true });
  jumpRef.current = jump;

  const filmCount = files.metalFiles.length + files.plainFiles.length + files.glyphFiles.length + files.lineFiles.length + files.lineLogoFiles.length + files.dotsFiles.length + files.charsFiles.length;
  const fileCount = Object.values(files).reduce((n, set) => n + set.length, 0);

  const body = (id: string): ReactNode => {
    switch (id) {
      case LIVE_ID:
        return (
          <div className='mf-body mf-live'>
            <GimbalMetalViewer />
          </div>
        );
      case TEXT_ID:
        return (
          <div className='mf-body'>
            <GimbalAsciiDemo />
            <Downloads dir={TEXT_DIR} files={files.textFiles} />
          </div>
        );
      case METAL_ID:
        return <InkFilms dir={FILES} files={files.metalFiles} label='The logo as a gimbal in metal, lit out of the dark, its rings turning in depth and settling back into the logo' />;
      case PLAIN_ID:
        return <InkFilms dir={FILES} files={files.plainFiles} label='The logo as a plain gimbal in metal, its rings settling into the logo and a sweep of light turning it flat' />;
      case GLYPH_ID:
        return <InkFilms dir={FILES} files={files.glyphFiles} label='The logo as a plain gimbal in metal that breaks into glyphs from eight scripts on its own shape and prints back as the flat logo' />;
      case LINE_ID:
        return <InkFilms dir={FILES} files={files.lineFiles} label='The logo as a gimbal drawn flat in its own ink, its rings settling into the logo, breaking into glyphs and printing back as the flat logo' />;
      case LINE_LOGO_ID:
        return <InkFilms dir={FILES} files={files.lineLogoFiles} label='The logo as a gimbal drawn flat in its own ink, its rings settling straight into the flat logo, which holds' />;
      case DOTS_ID:
        return <InkFilms dir={FILES} files={files.dotsFiles} label='The logo as a gimbal in round dots, each as large as the metal is bright, its rings settling into the logo, breaking into glyphs and printing back in full dots' />;
      case CHARS_ID:
        return <InkFilms dir={FILES} files={files.charsFiles} label='The logo as a gimbal in typed characters, each as dense as the metal is bright, its rings settling into the logo, breaking into glyphs and handing over to the flat logo' />;
      default:
        return (
          <div className='mf-body'>
            <Terms items={BUILD_PARTS} />
          </div>
        );
    }
  };

  return (
    <div className='pt-book-col'>
      <BookHead
        skill='gt-brand'
        title={PAGE_NAMES.gimbal.name}
        lead={
          <>
            The logo built as a gimbal: the live one to turn and press, the gimbal in 20 lines of text, and its films in metal, as a line drawing, in dots and in typed characters. The logo read as an armillary sphere is on <Link href='/marks/armillary'>Armillary</Link>, and the header in dots on <Link href='/marks/ascii'>ASCII</Link>.
          </>
        }
        note={byline()}
        updated={updated}
        facts={[
          { icon: 'sync', key: 'Film length', value: `${seconds} s` },
          { icon: 'film', key: 'Films', value: filmCount },
          { icon: 'attachment', key: 'Files', value: fileCount },
        ]}
        contents={
          <nav className='pt-book-toc' aria-label='Contents'>
            {PARTS.map((part) => (
              <a key={part.id} href={`#${part.id}`} onClick={(e: MouseEvent<HTMLAnchorElement>) => onContents(e, part.id)}>
                <span>{part.title}</span>
                <small>{part.count}</small>
              </a>
            ))}
          </nav>
        }
      />

      {PARTS.map((part, i) => (
        <Section key={part.id} id={part.id} n={i + 1} fact={part.fact} title={part.title} lead={part.lead} active={active === part.id}>
          {body(part.id)}
        </Section>
      ))}
    </div>
  );
}

export type GimbalViewerProps = GimbalFiles & {
  /** the /marks/gimbal entry in src/lib/updated.ts, from the server page */
  updated: PageUpdated;
};

/**
 * The gimbal on the viewer shell: GimbalMetal live, GimbalAscii's 20 lines, the films and how they are
 * built. The list hangs under Marks > Gimbal; flow keys, so Space and the arrows scroll.
 */
export default function GimbalViewer({ updated, ...files }: GimbalViewerProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(id: string) => void>(() => {});
  const activeOut = useRef<string>(PARTS[0].id);

  return (
    <ViewerShell
      id='gimbal'
      title={PAGE_NAMES.gimbal.name}
      mark='pt'
      count={sectionsIn(PARTS.length)}
      sections={SECTIONS}
      modes={MODES}
      thumb='row'
      surfaces='site'
      keys='flow'
      noun='section'
      onSelect={(id) => {
        /* re-clicking the active row brings its section back to the read line */
        if (id === activeOut.current) jumpRef.current(id);
      }}
    >
      <Sheet variant='flow' scrollRef={sheetRef}>
        <GimbalBook sheetRef={sheetRef} jumpRef={jumpRef} activeOut={activeOut} updated={updated} {...files} />
      </Sheet>
    </ViewerShell>
  );
}
