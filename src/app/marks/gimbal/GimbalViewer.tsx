'use client';

import Link from 'next/link';
import type { MouseEvent, ReactNode, RefObject } from 'react';
import { useRef } from 'react';

import { GimbalMetalDemo } from '@/components/docs/demos/lazy';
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

import { InkFilms, InkGifs, Section, sectionsIn, Terms } from '../MarkBook';
import type { GroundFile } from '../MarkBook';
import {
  ARMILLARY_FILES,
  ARMILLARY_ID,
  ARMILLARY_LEAD,
  ARMILLARY_TITLE,
  ASCII_ARMILLARY_FILES,
  ASCII_ARMILLARY_ID,
  ASCII_ARMILLARY_LEAD,
  ASCII_ARMILLARY_TITLE,
  BUILD_ID,
  BUILD_LEAD,
  BUILD_PARTS,
  BUILD_TITLE,
  FILES,
  GIMBAL_FILES,
  GIMBAL_ID,
  GIMBAL_LEAD,
  GIMBAL_TITLE,
  GLOBE_FILES,
  GLOBE_ID,
  GLOBE_LEAD,
  GLOBE_TITLE,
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
  METAL_FILES,
  METAL_ID,
  METAL_LEAD,
  METAL_TITLE,
  PARTED_FILES,
  PARTED_ID,
  PARTED_LEAD,
  PARTED_TITLE,
  PLAIN_FILES,
  PLAIN_ID,
  PLAIN_LEAD,
  PLAIN_TITLE,
  RINGS_FILES,
  RINGS_ID,
  RINGS_LEAD,
  RINGS_TITLE,
  SPHERE_FILES,
  SPHERE_ID,
  SPHERE_LEAD,
  SPHERE_TITLE,
  STILL_FILES,
  STILL_ID,
  STILL_LEAD,
  STILL_TITLE,
} from './content';

const MODES: readonly ShellMode[] = ['book'];

type Part = { id: string; title: string; lead: string; fact: string; count: number };

const films = (n: number) => `${n} films`;
const gifs = (n: number) => `${n} GIFs`;

/** The page's sections in order: the gimbal live first, its films, the laps before it, then how they are built. */
const PARTS: readonly Part[] = [
  { id: LIVE_ID, title: LIVE_TITLE, lead: LIVE_LEAD, fact: 'Live', count: 1 },
  { id: PLAIN_ID, title: PLAIN_TITLE, lead: PLAIN_LEAD, fact: films(PLAIN_FILES.length), count: PLAIN_FILES.length },
  { id: GLYPH_ID, title: GLYPH_TITLE, lead: GLYPH_LEAD, fact: films(GLYPH_FILES.length), count: GLYPH_FILES.length },
  { id: DOTS_ID, title: DOTS_TITLE, lead: DOTS_LEAD, fact: films(DOTS_FILES.length), count: DOTS_FILES.length },
  { id: CHARS_ID, title: CHARS_TITLE, lead: CHARS_LEAD, fact: films(CHARS_FILES.length), count: CHARS_FILES.length },
  { id: METAL_ID, title: METAL_TITLE, lead: METAL_LEAD, fact: films(METAL_FILES.length), count: METAL_FILES.length },
  { id: LINE_ID, title: LINE_TITLE, lead: LINE_LEAD, fact: films(LINE_FILES.length), count: LINE_FILES.length },
  { id: LINE_LOGO_ID, title: LINE_LOGO_TITLE, lead: LINE_LOGO_LEAD, fact: films(LINE_LOGO_FILES.length), count: LINE_LOGO_FILES.length },
  { id: ARMILLARY_ID, title: ARMILLARY_TITLE, lead: ARMILLARY_LEAD, fact: gifs(ARMILLARY_FILES.length), count: ARMILLARY_FILES.length },
  { id: RINGS_ID, title: RINGS_TITLE, lead: RINGS_LEAD, fact: gifs(RINGS_FILES.length), count: RINGS_FILES.length },
  { id: GIMBAL_ID, title: GIMBAL_TITLE, lead: GIMBAL_LEAD, fact: gifs(GIMBAL_FILES.length), count: GIMBAL_FILES.length },
  { id: SPHERE_ID, title: SPHERE_TITLE, lead: SPHERE_LEAD, fact: gifs(SPHERE_FILES.length), count: SPHERE_FILES.length },
  { id: STILL_ID, title: STILL_TITLE, lead: STILL_LEAD, fact: gifs(STILL_FILES.length), count: STILL_FILES.length },
  { id: GLOBE_ID, title: GLOBE_TITLE, lead: GLOBE_LEAD, fact: gifs(GLOBE_FILES.length), count: GLOBE_FILES.length },
  { id: PARTED_ID, title: PARTED_TITLE, lead: PARTED_LEAD, fact: gifs(PARTED_FILES.length), count: PARTED_FILES.length },
  { id: ASCII_ARMILLARY_ID, title: ASCII_ARMILLARY_TITLE, lead: ASCII_ARMILLARY_LEAD, fact: gifs(2), count: ASCII_ARMILLARY_FILES.length },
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
  armillaryFiles: readonly GroundFile[];
  ringsFiles: readonly GroundFile[];
  gimbalFiles: readonly GroundFile[];
  sphereFiles: readonly GroundFile[];
  stillFiles: readonly GroundFile[];
  globeFiles: readonly GroundFile[];
  partedFiles: readonly GroundFile[];
  asciiArmillaryFiles: readonly GroundFile[];
  /** the laps of the armillary's versions in seconds, the shortest and the longest, from scripts/build/armillary.json */
  laps: { min: number; max: number };
};

type BookProps = GimbalFiles & {
  sheetRef: RefObject<HTMLDivElement | null>;
  jumpRef: RefObject<(id: string) => void>;
  activeOut: RefObject<string>;
  updated: PageUpdated;
};

function GimbalBook({ sheetRef, jumpRef, activeOut, updated, laps, ...files }: BookProps) {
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
            <GimbalMetalDemo />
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
      case ARMILLARY_ID:
        return <InkGifs dir={FILES} files={files.armillaryFiles} alt='The logo as an armillary sphere, its pieces turning' />;
      case RINGS_ID:
        return <InkGifs dir={FILES} files={files.ringsFiles} alt='The logo as an armillary sphere, the meridian and the G turning round their own rings' />;
      case GIMBAL_ID:
        return <InkGifs dir={FILES} files={files.gimbalFiles} alt='The logo as a gimbal, its rings parting and turning round the still T' />;
      case SPHERE_ID:
        return <InkGifs dir={FILES} files={files.sphereFiles} alt='The logo as a gimbal, its rings turning on one sphere round the still T' />;
      case STILL_ID:
        return <InkGifs dir={FILES} files={files.stillFiles} alt='The logo as a gimbal, its rings turning behind the T held as the logo draws it' />;
      case GLOBE_ID:
        return <InkGifs dir={FILES} files={files.globeFiles} alt='The logo as a globe of three rings on the T, the rings turning round the still T' />;
      case PARTED_ID:
        return <InkGifs dir={FILES} files={files.partedFiles} alt='The logo as a globe whose rings part and turn one inside another round the T' />;
      case ASCII_ARMILLARY_ID:
        return <InkGifs dir={FILES} files={files.asciiArmillaryFiles} alt='The armillary in round dots, its pieces turning' size={456} wide />;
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
            The logo as a gimbal: the live one to turn and press, its films in metal, as a line drawing, in dots and in ASCII, and the armillary laps as GIFs. The header in dots is on <Link href='/marks/ascii'>ASCII</Link>.
          </>
        }
        note={byline()}
        updated={updated}
        facts={[
          { icon: 'sync', key: 'Laps', value: laps.min === laps.max ? `${laps.min} s` : `${laps.min} to ${laps.max} s` },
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
 * The gimbal on the viewer shell: GimbalMetal live, the metal films with their two endings, the armillary and gimbal GIFs and how they are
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
