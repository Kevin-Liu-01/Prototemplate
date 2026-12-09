'use client';

import Link from 'next/link';
import type { CSSProperties, MouseEvent, ReactNode, RefObject } from 'react';
import { useRef } from 'react';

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

import { Downloads, Section, sectionsIn, Terms } from '../MarkBook';
import type { MarkFile } from '../MarkBook';
import { BUILD_ID, BUILD_LEAD, BUILD_PARTS, BUILD_TITLE, FILES, GRID_ROWS, HEADER_FILES, HEADER_ID, HEADER_LEAD, HEADER_TITLE, TEXT_CAPTION, TEXT_TITLE } from './content';

const MODES: readonly ShellMode[] = ['book'];

type Part = { id: string; title: string; lead: string; fact: string; count: number };

/** The page's sections in order: the header, then how it is built. */
const PARTS: readonly Part[] = [
  { id: HEADER_ID, title: HEADER_TITLE, lead: HEADER_LEAD, fact: `${HEADER_FILES.length} files`, count: HEADER_FILES.length },
  { id: BUILD_ID, title: BUILD_TITLE, lead: BUILD_LEAD, fact: `${BUILD_PARTS.length} script`, count: BUILD_PARTS.length },
];

/** The list under Knowledge > Marks > ASCII. */
const SECTIONS: readonly ShellSection[] = [
  {
    id: 'ascii-book',
    label: PAGE_NAMES.ascii.name,
    under: 'ascii',
    items: PARTS.map((part, i) => ({ id: part.id, n: pad2(i + 1), title: part.title })),
  },
];

type Files = {
  headerFiles: readonly MarkFile[];
  /** the header as plain text */
  text: string;
  /** the header's grid in dots, from its SVG's viewBox */
  grid: { cols: number; rows: number };
};

type BookProps = Files & {
  sheetRef: RefObject<HTMLDivElement | null>;
  jumpRef: RefObject<(id: string) => void>;
  activeOut: RefObject<string>;
  updated: PageUpdated;
};

function AsciiBook({ sheetRef, jumpRef, activeOut, updated, headerFiles, text, grid }: BookProps) {
  const { active, ready, select } = usePtShell();
  activeOut.current = active;

  const { jump, onContents } = useReadLine({ rootRef: sheetRef, selector: '.mf-sec', active, select, ready, smooth: true });
  jumpRef.current = jump;

  const body = (id: string): ReactNode => {
    if (id === HEADER_ID)
      return (
        <div className='mf-body'>
          <figure className='mf-fig'>
            {/* the currentColor SVG as a mask, so the dots take the page's ink on either ground */}
            <div className='mf-header' role='img' aria-label='General Translation, the globe and the name drawn in round dots' style={{ aspectRatio: `${grid.cols} / ${grid.rows}`, maskImage: `url(${FILES}/gt-ascii-header.svg)`, WebkitMaskImage: `url(${FILES}/gt-ascii-header.svg)` }} />
            <Downloads dir={FILES} files={headerFiles} />
          </figure>
          <Terms items={GRID_ROWS} />
          <figure className='mf-fig mf-text'>
            <pre aria-label='The header as plain text' style={{ '--mf-cols': grid.cols } as CSSProperties}>
              {text}
            </pre>
            <figcaption>
              <h3>{TEXT_TITLE}</h3>
              <p>{TEXT_CAPTION}</p>
            </figcaption>
          </figure>
        </div>
      );
    return (
      <div className='mf-body'>
        <Terms items={BUILD_PARTS} />
      </div>
    );
  };

  return (
    <div className='pt-book-col'>
      <BookHead
        skill='gt-brand'
        title={PAGE_NAMES.ascii.name}
        lead={
          <>
            The General Translation header as a terminal draws it, the globe and the name on one grid of round dots, with its files. The gimbal in 20 lines of text is on <Link href='/marks/gimbal#gimbal-text'>Gimbal</Link>, and the armillary in dots on <Link href='/marks/armillary#ascii-armillary'>Armillary</Link>.
          </>
        }
        note={byline()}
        updated={updated}
        facts={[
          { icon: 'grid', key: 'Grid', value: `${grid.cols} by ${grid.rows} dots` },
          { icon: 'globe', key: 'Globe', value: '32 dots across' },
          { icon: 'attachment', key: 'Files', value: headerFiles.length },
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

export type AsciiViewerProps = Files & {
  /** the /marks/ascii entry in src/lib/updated.ts, from the server page */
  updated: PageUpdated;
};

/**
 * The dot-matrix header on the viewer shell, its files and how it is built. The list hangs under Marks > ASCII; flow keys, so Space and the
 * arrows scroll.
 */
export default function AsciiViewer({ updated, headerFiles, text, grid }: AsciiViewerProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(id: string) => void>(() => {});
  const activeOut = useRef<string>(HEADER_ID);

  return (
    <ViewerShell
      id='ascii'
      title={PAGE_NAMES.ascii.name}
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
        <AsciiBook sheetRef={sheetRef} jumpRef={jumpRef} activeOut={activeOut} updated={updated} headerFiles={headerFiles} text={text} grid={grid} />
      </Sheet>
    </ViewerShell>
  );
}
