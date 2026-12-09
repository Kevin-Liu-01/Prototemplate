'use client';

import Link from 'next/link';
import type { MouseEvent, ReactNode, RefObject } from 'react';
import { useRef } from 'react';

import GtLogoArmillary from '@/components/brand/GtLogoArmillary';
import { GT_LOGO_ARMILLARY } from '@/components/brand/GtLogoArmillary.geometry';
import GtLogoAscii from '@/components/brand/GtLogoAscii';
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

import { InkGifs, Section, sectionsIn, Terms } from '../MarkBook';
import type { GroundFile } from '../MarkBook';
import {
  ARMILLARY_FILES,
  ARMILLARY_ID,
  ARMILLARY_LEAD,
  ARMILLARY_TITLE,
  armillaryRows,
  ASCII_ARMILLARY_FILES,
  ASCII_ARMILLARY_ID,
  ASCII_ARMILLARY_LEAD,
  ASCII_ARMILLARY_TITLE,
  ASCII_LOADER_ID,
  ASCII_LOADER_LEAD,
  ASCII_LOADER_NOTES,
  ASCII_LOADER_TITLE,
  BUILD_ID,
  BUILD_LEAD,
  BUILD_PARTS,
  BUILD_TITLE,
  FILES,
  GLOBE_FILES,
  GLOBE_ID,
  GLOBE_LEAD,
  GLOBE_TITLE,
  LOADER_ID,
  LOADER_LEAD,
  LOADER_SIZES,
  LOADER_TITLE,
  NESTED_FILES,
  NESTED_ID,
  NESTED_LEAD,
  NESTED_TITLE,
  PARTED_FILES,
  PARTED_ID,
  PARTED_LEAD,
  PARTED_TITLE,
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

/* the loaders' figures, timing table and notes share the loading page's classes */
import '../loading/loading.css';

const MODES: readonly ShellMode[] = ['book'];

type Part = { id: string; title: string; lead: string; fact: string; count: number };

const gifs = (n: number) => `${n} GIFs`;

/** The page's sections in order: the two loaders live, the laps as GIFs, the armillary in dots, then how they are built. */
const PARTS: readonly Part[] = [
  { id: LOADER_ID, title: LOADER_TITLE, lead: LOADER_LEAD, fact: 'Live', count: LOADER_SIZES.length + 1 },
  { id: ASCII_LOADER_ID, title: ASCII_LOADER_TITLE, lead: ASCII_LOADER_LEAD, fact: 'Live', count: 2 },
  { id: ARMILLARY_ID, title: ARMILLARY_TITLE, lead: ARMILLARY_LEAD, fact: gifs(ARMILLARY_FILES.length), count: ARMILLARY_FILES.length },
  { id: RINGS_ID, title: RINGS_TITLE, lead: RINGS_LEAD, fact: gifs(RINGS_FILES.length), count: RINGS_FILES.length },
  { id: NESTED_ID, title: NESTED_TITLE, lead: NESTED_LEAD, fact: gifs(NESTED_FILES.length), count: NESTED_FILES.length },
  { id: SPHERE_ID, title: SPHERE_TITLE, lead: SPHERE_LEAD, fact: gifs(SPHERE_FILES.length), count: SPHERE_FILES.length },
  { id: STILL_ID, title: STILL_TITLE, lead: STILL_LEAD, fact: gifs(STILL_FILES.length), count: STILL_FILES.length },
  { id: GLOBE_ID, title: GLOBE_TITLE, lead: GLOBE_LEAD, fact: gifs(GLOBE_FILES.length), count: GLOBE_FILES.length },
  { id: PARTED_ID, title: PARTED_TITLE, lead: PARTED_LEAD, fact: gifs(PARTED_FILES.length), count: PARTED_FILES.length },
  { id: ASCII_ARMILLARY_ID, title: ASCII_ARMILLARY_TITLE, lead: ASCII_ARMILLARY_LEAD, fact: gifs(2), count: ASCII_ARMILLARY_FILES.length },
  { id: BUILD_ID, title: BUILD_TITLE, lead: BUILD_LEAD, fact: `${BUILD_PARTS.length} parts`, count: BUILD_PARTS.length },
];

/** The list under Knowledge > Marks > Armillary. */
const SECTIONS: readonly ShellSection[] = [
  {
    id: 'armillary-book',
    label: PAGE_NAMES.armillary.name,
    under: 'armillary',
    items: PARTS.map((part, i) => ({ id: part.id, n: pad2(i + 1), title: part.title })),
  },
];

export type ArmillaryFiles = {
  armillaryFiles: readonly GroundFile[];
  ringsFiles: readonly GroundFile[];
  nestedFiles: readonly GroundFile[];
  sphereFiles: readonly GroundFile[];
  stillFiles: readonly GroundFile[];
  globeFiles: readonly GroundFile[];
  partedFiles: readonly GroundFile[];
  asciiArmillaryFiles: readonly GroundFile[];
  /** the laps of the armillary's versions in seconds, the shortest and the longest, from scripts/build/armillary.json */
  laps: { min: number; max: number };
};

type BookProps = ArmillaryFiles & {
  sheetRef: RefObject<HTMLDivElement | null>;
  jumpRef: RefObject<(id: string) => void>;
  activeOut: RefObject<string>;
  updated: PageUpdated;
};

const LAP_MS = Math.round((GT_LOGO_ARMILLARY.beats.rest + GT_LOGO_ARMILLARY.beats.open + GT_LOGO_ARMILLARY.beats.swing + GT_LOGO_ARMILLARY.beats.close) * 1000);

function ArmillaryBook({ sheetRef, jumpRef, activeOut, updated, laps, ...files }: BookProps) {
  const { active, ready, select } = usePtShell();
  activeOut.current = active;

  const { jump, onContents } = useReadLine({ rootRef: sheetRef, selector: '.mf-sec', active, select, ready, smooth: true });
  jumpRef.current = jump;

  const fileCount = Object.values(files).reduce((n, set) => n + set.length, 0);

  const body = (id: string): ReactNode => {
    switch (id) {
      case LOADER_ID:
        return (
          <div className='ld-body'>
            <div className='ld-hero'>
              <figure className='ld-fig ld-stage'>
                <GtLogoArmillary size={200} label='The armillary loader, running' />
                <figcaption>
                  <h3>The armillary loader</h3>
                  <p>At 200 pixels, live. Its rest frame is the logo’s own path, so the lap starts and ends on the still logo.</p>
                </figcaption>
              </figure>
              <table className='ld-timing'>
                <caption>One lap takes {LAP_MS} ms and repeats while the page loads.</caption>
                <thead>
                  <tr>
                    <th scope='col'>Beat</th>
                    <th scope='col'>Time</th>
                    <th scope='col'>What moves</th>
                  </tr>
                </thead>
                <tbody>
                  {armillaryRows(GT_LOGO_ARMILLARY.beats).map((row) => (
                    <tr key={row.name}>
                      <th scope='row'>{row.name}</th>
                      <td>{row.ms} ms</td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className='ld-sizes'>
              {LOADER_SIZES.map(({ size, where }) => (
                <figure key={size} className='ld-fig ld-size'>
                  <div className='ld-size-box'>
                    <GtLogoArmillary size={size} label={`The armillary loader at ${size} pixels`} />
                  </div>
                  <figcaption>
                    <h3>{size} px</h3>
                    <p>{where}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      case ASCII_LOADER_ID:
        return (
          <div className='ld-body'>
            <div className='ld-ascii'>
              <figure className='ld-fig ld-stage'>
                <GtLogoAscii width={450} palette='image' label='The ASCII loader, running' />
                <figcaption>
                  <h3>On its own ground</h3>
                  <p>45 by 21 characters at 450 pixels, the ramp - = + * # % @, 24 frames a second.</p>
                </figcaption>
              </figure>
              <figure className='ld-fig ld-stage'>
                <GtLogoAscii width={450} palette='ink' label='The ASCII loader in the text color' />
                <figcaption>
                  <h3>In the text color</h3>
                  <p>The same frames in the page’s ink, lit at the upper left, on paper and on ink.</p>
                </figcaption>
              </figure>
            </div>
            <ul className='ld-notes'>
              {ASCII_LOADER_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        );
      case ARMILLARY_ID:
        return <InkGifs dir={FILES} files={files.armillaryFiles} alt='The logo as an armillary sphere, its pieces turning' />;
      case RINGS_ID:
        return <InkGifs dir={FILES} files={files.ringsFiles} alt='The logo as an armillary sphere, the meridian and the G turning round their own rings' />;
      case NESTED_ID:
        return <InkGifs dir={FILES} files={files.nestedFiles} alt='The armillary with its rings nested, parting and turning round the still T' />;
      case SPHERE_ID:
        return <InkGifs dir={FILES} files={files.sphereFiles} alt='The armillary with its rings nested on one sphere, turning round the still T' />;
      case STILL_ID:
        return <InkGifs dir={FILES} files={files.stillFiles} alt='The armillary with its rings nested, turning behind the T held as the logo draws it' />;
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
        title={PAGE_NAMES.armillary.name}
        lead={
          <>
            The logo read as an armillary sphere: its own flat lines turning on the sphere they are drawn on and landing on the logo. The armillary loader and the ASCII loader run live, then the laps as GIFs on ink and on paper. The logo built as a solid with its rings parted is on <Link href='/marks/gimbal'>Gimbal</Link>.
          </>
        }
        note={byline()}
        updated={updated}
        facts={[
          { icon: 'sync', key: 'Laps', value: laps.min === laps.max ? `${laps.min} s` : `${laps.min} to ${laps.max} s` },
          { icon: 'film', key: 'Loaders', value: 2 },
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

export type ArmillaryViewerProps = ArmillaryFiles & {
  /** the /marks/armillary entry in src/lib/updated.ts, from the server page */
  updated: PageUpdated;
};

/**
 * The armillary on the viewer shell: the armillary and ASCII loaders live, the armillary laps as GIFs and how they are built. The list
 * hangs under Marks > Armillary; flow keys, so Space and the arrows scroll.
 */
export default function ArmillaryViewer({ updated, ...files }: ArmillaryViewerProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(id: string) => void>(() => {});
  const activeOut = useRef<string>(PARTS[0].id);

  return (
    <ViewerShell
      id='armillary'
      title={PAGE_NAMES.armillary.name}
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
        <ArmillaryBook sheetRef={sheetRef} jumpRef={jumpRef} activeOut={activeOut} updated={updated} {...files} />
      </Sheet>
    </ViewerShell>
  );
}
