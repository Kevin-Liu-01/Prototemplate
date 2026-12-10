'use client';

import Link from 'next/link';
import type { ReactNode, RefObject } from 'react';
import { useCallback, useRef } from 'react';

import { Icon } from '@/components/viewer/icons';
import { Sheet } from '@/components/viewer/Sheet';
import { usePtShell } from '@/components/viewer/shell-context';
import { useReadLine } from '@/components/viewer/useReadLine';
import { ViewerShell } from '@/components/viewer/ViewerShell';
import { ARCHIVE, ARCHIVE_DELETION, archiveDate, archiveDesc, archiveFull, archiveHost, archiveShot } from '@/lib/archive';
import type { ArchiveEntry } from '@/lib/archive';
import { cn } from '@/lib/cn';
import { DIRECTIONS, directionPageHref } from '@/lib/directions';
import type { ShellItem, ShellKeysProp, ShellMode, ShellSection } from '@/lib/shell-data';
import { useMountEffect } from '@/lib/use-mount-effect';

import { DirectionFrame, FRAME_H, FRAME_W } from './directions/DirectionFrame';
import { DIRECTION_ITEMS, DIRECTION_SECTIONS, directionTitle, EXPLORATIONS } from './directions/sections';

import './GalleryViewer.css';

/**
 * The gallery on the viewer shell. Three modes: the book (default) is the
 * home article full-bleed in the stage, with the sidebar tracking the
 * direction in view and nothing marked while the hero is on screen; the slide is one live 1440x900
 * exhibit of the active direction in the fixed sheet; the grid is every
 * capture at once. The shell draws the site map (Pages, Documents) around
 * the gallery's own sections (Shipped, Sites, Explorations, Archive), so
 * the one order holds on every route. Keys are paged only while the slide is up; in
 * the book and the grid the arrows and Space scroll. The archive rows can be
 * selected but are not counted: the count reads the 17 directions.
 */

const GALLERY_TITLE = 'Prototemplate';
const GALLERY_MODES: readonly ShellMode[] = ['book', 'slide', 'grid'];
/* the slide here is one live 1440 exhibit, so the seg says so */
const GALLERY_MODE_LABELS: Partial<Record<ShellMode, string>> = { slide: 'Live' };

/**
 * An archived version: one of the retired /d routes, kept viewable as its
 * captures after the code left the tree (decision 1). The list lives in
 * src/lib/archive.ts with one entry per route: the slug, the name, the
 * capture date, the source address, the capture sizes and the commit that
 * last held the code. Captures live at public/shots/archive/<slug>.jpg (the
 * 1440x900 crop) and <slug>-full.jpg (the full page).
 */

/** An archived version as an item: its row opens its own address on /archive; a hash naming it lands its sheet here; previewed as its surface. */
function archiveItem(entry: ArchiveEntry): ShellItem {
  return {
    id: entry.slug,
    n: '',
    title: entry.name,
    href: `/archive/${entry.slug}`,
    desc: archiveDesc(entry),
    shot: { light: archiveShot(entry) },
    surface: `archive-${entry.slug}`,
  };
}

/** The gallery's groups in the site map's order (directive 8.10): the direction groups shared with the direction pages (Shipped, Sites, Explorations), then the archive. */
const ALL_SECTIONS: readonly ShellSection[] = [
  ...DIRECTION_SECTIONS,
  { id: 'archive', label: 'Archive', items: ARCHIVE.map(archiveItem), paged: false },
];

const SECTIONS: readonly ShellSection[] = ALL_SECTIONS.filter((section) => section.items.length > 0);
const DIRECTION_BY_SLUG = new Map(DIRECTIONS.map((d) => [d.slug, d]));
const ARCHIVE_BY_SLUG = new Map(ARCHIVE.map((entry) => [entry.slug, entry]));

/** where the archive's Escape lands: the last direction before the archive */
const LAST_EXHIBIT = (EXPLORATIONS[EXPLORATIONS.length - 1] ?? DIRECTIONS[DIRECTIONS.length - 1]).slug;

/**
 * Where the article should open when it mounts: `top` from the Gallery row,
 * `archive` from the archive sheet's Escape, or the hash landing when null.
 * A ref, not state, because it is consumed once by the mount that follows.
 */
type MountIntent = 'top' | 'archive' | null;

/** The item id in the hash, decoded; empty when there is none. */
function readHash(): string {
  const raw = window.location.hash.replace(/^#/, '');
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
}

function DeepLink() {
  const { setMode, select } = usePtShell();

  useMountEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('d');
    if (!slug || !DIRECTION_BY_SLUG.has(slug)) return;
    setMode('slide');
    select(slug);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}#${encodeURIComponent(slug)}`);
    } catch {
      // a sandboxed document: the state moved, the address stays
    }
  });

  return null;
}

/**
 * Two rungs the gallery adds to the shell's Escape ladder. Registered from a
 * child of the shell, so this listener runs before the shell's and can claim
 * the key (the shell honors defaultPrevented). Presenting a live exhibit:
 * Escape leaves presentation mode and stays on the exhibit, where the shell
 * would return to the book first. An archived capture in the book: Escape
 * returns to the article at its Archive section.
 */
function GalleryEscape({ intent }: { intent: RefObject<MountIntent> }) {
  const shell = usePtShell();
  const shellRef = useRef(shell);
  shellRef.current = shell;

  useMountEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditable(e.target)) return;
      const s = shellRef.current;
      if (s.helpOpen || s.panelOpen) return;
      if (s.present && s.mode === 'slide') {
        if (document.fullscreenElement) return;
        e.preventDefault();
        s.setPresent(false);
        return;
      }
      if (s.mode === 'book' && !s.present && ARCHIVE_BY_SLUG.has(s.active)) {
        e.preventDefault();
        intent.current = 'archive';
        s.select(LAST_EXHIBIT);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  return null;
}

/**
 * Fills the ref the shell's Gallery row calls: the book comes back to its
 * top with nothing marked. From the slide, the grid or an archived capture
 * the article is about to mount, so it opens at the top instead of at the
 * hash.
 */
type HomeProps = {
  home: RefObject<() => void>;
  scrollRef: RefObject<HTMLDivElement | null>;
  intent: RefObject<MountIntent>;
};

function GalleryHome({ home, scrollRef, intent }: HomeProps) {
  const shell = usePtShell();
  home.current = () => {
    if (shell.mode !== 'book' || ARCHIVE_BY_SLUG.has(shell.active)) intent.current = 'top';
    else scrollRef.current?.scrollTo({ top: 0 });
    shell.select('');
    shell.setMode('book');
  };
  return null;
}

/** The toolbar slot (section 3): opens the marked direction's own page (its prototype, for the reference); the title names it. Absent while no direction is marked. */
function OpenPage() {
  const { active } = usePtShell();
  const direction = DIRECTION_BY_SLUG.get(active);
  if (!direction) return null;
  return (
    <Link
      className='pt-ib gv-open'
      href={directionPageHref(direction.slug)}
      title={`Open ${directionTitle(direction)} as its own page`}
    >
      <Icon name='open-page' />
      <span className='pt-lb'>Open page</span>
    </Link>
  );
}

/**
 * An archived version: its full-page capture in the reading column under the name,
 * the source address, the capture date and the commit that last held the
 * code. Shown whenever the active item is an archive entry, in the book and
 * the slide alike; Escape (GalleryEscape) or any sidebar item leaves it. The
 * same record opens on its own address at /archive/<slug>.
 */
function ArchiveSheet({ entry }: { entry: ArchiveEntry }) {
  return (
    <Sheet variant='flow'>
      <div className='gv-archive'>
        <div className='gv-archive-head'>
          <div>
            <h1>{entry.name}</h1>
            <p>
              Captured from{' '}
              <a href={entry.source} target='_blank' rel='noreferrer'>
                {archiveHost(entry)}
              </a>
            </p>
          </div>
          <dl className='gv-archive-meta'>
            <div>
              <dt>Captured</dt>
              <dd>{archiveDate(entry)}</dd>
            </div>
            <div>
              <dt>Last held in</dt>
              <dd>{entry.lastCommit}</dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>
                {entry.width} by {entry.fullHeight}
              </dd>
            </div>
          </dl>
        </div>
        <p className='gv-archive-note'>
          The page was captured at {entry.width} pixels wide in the light theme before its route was deleted.
          The code stays in the repository history under commit {entry.lastCommit}. The route was removed in the
          next commit, {ARCHIVE_DELETION.hash}, &ldquo;{ARCHIVE_DELETION.subject}&rdquo;, on branch{' '}
          {ARCHIVE_DELETION.branch}. Press Escape to return to the gallery.
        </p>
        <p className='gv-archive-static'>
          This is a static capture; nothing in it is live.{' '}
          <a href={archiveShot(entry)} target='_blank' rel='noreferrer'>
            Open the 1440 by 900 crop
          </a>
        </p>
        <img
          className='gv-archive-full'
          src={archiveFull(entry)}
          alt={`${entry.name}, the full page at ${entry.width} pixels wide`}
        />
      </div>
    </Sheet>
  );
}

type ArticleProps = {
  article: ReactNode;
  scrollRef: RefObject<HTMLDivElement | null>;
  intent: RefObject<MountIntent>;
};

/**
 * The book: the home article (src/app/home/Home.tsx, server markup) in the
 * stage's scroll region. The rows that stand for a direction carry
 * data-gv-id and the hero carries data-gv-top: the shared read line
 * (useReadLine) marks the row crossing it active through the shell, which
 * updates the hash without scrolling, and the top clears the mark. A
 * selection from anywhere else (the hash, the keys, a grid click that landed
 * in the book) scrolls its row to the read line. The archive rows sit in a
 * closed disclosure and are not spied.
 */
function GalleryArticle({ article, scrollRef, intent }: ArticleProps) {
  const { active, ready, select } = usePtShell();
  const root = useRef<HTMLDivElement>(null);
  const target = (id: string): HTMLElement | null =>
    root.current?.querySelector<HTMLElement>(`[data-gv-id="${CSS.escape(id)}"]`) ?? null;
  const { scrollTo } = useReadLine({
    rootRef: scrollRef,
    selector: '[data-gv-id], [data-gv-top]',
    active,
    select,
    ready,
    smooth: true,
    idOf: (el) => (el.dataset.gvTop !== undefined ? '' : el.dataset.gvId),
    find: target,
  });
  useMountEffect(() => {
    const want = intent.current;
    intent.current = null;
    if (want === 'archive') {
      scrollTo(root.current?.querySelector<HTMLElement>('[data-gv-anchor="archive"]') ?? null, 'instant');
    } else if (want !== 'top' && active && readHash() === active) {
      scrollTo(target(active), 'instant');
    }
  });
  return (
    <div ref={root} className='gv-article'>
      {article}
    </div>
  );
}

type StageProps = ArticleProps;

/**
 * What the stage holds for the current mode and item. The grid is drawn by
 * the shell over the stage, so nothing is mounted under it and the live
 * frame and the shader field release their contexts. An archived item shows
 * its capture sheet in either remaining mode; otherwise the book holds the
 * article and the slide holds the live exhibit (DirectionFrame, shared with
 * the direction pages), on a sheet keyed by the direction so the exhibit
 * that leaves fades while the next rises in from the side of the move
 * (directive 7.4).
 */
function GalleryStage({ article, scrollRef, intent }: StageProps) {
  const { mode, active } = usePtShell();
  if (mode === 'grid') return null;

  const archived = ARCHIVE_BY_SLUG.get(active);
  if (archived) return <ArchiveSheet entry={archived} />;

  if (mode === 'book') {
    return (
      <div ref={scrollRef} className='gv-flow pt-scroll'>
        <GalleryArticle article={article} scrollRef={scrollRef} intent={intent} />
      </div>
    );
  }

  const direction = DIRECTION_BY_SLUG.get(active);
  return (
    <Sheet variant='fixed' w={FRAME_W} h={FRAME_H} frame={false} itemKey={direction?.slug}>
      {direction ? (
        <DirectionFrame key={direction.slug} direction={direction} item={DIRECTION_ITEMS.get(direction.slug)} />
      ) : null}
    </Sheet>
  );
}

/* the shell's props that never change, as module constants so the memoized toolbar and list skip the gallery's renders */
const OPEN_PAGE = <OpenPage />;
const GALLERY_KEYS: ShellKeysProp = (mode) => (mode === 'slide' ? 'paged' : 'flow');

export type GalleryViewerProps = {
  /** the home article, rendered on the server */
  article: ReactNode;
};

export default function GalleryViewer({ article }: GalleryViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const intent = useRef<MountIntent>(null);
  const home = useRef<() => void>(() => {});
  const onCurrentPage = useCallback(() => home.current(), []);

  return (
    <ViewerShell
      id='gallery'
      title={GALLERY_TITLE}
      mark='pt'
      count={`${DIRECTIONS.length} directions`}
      sections={SECTIONS}
      active=''
      modes={GALLERY_MODES}
      thumb='shot'
      surfaces='site'
      keys={GALLERY_KEYS}
      noun='direction'
      modeLabels={GALLERY_MODE_LABELS}
      toolbarSlot={OPEN_PAGE}
      onCurrentPage={onCurrentPage}
    >
      <DeepLink />
      <GalleryEscape intent={intent} />
      <GalleryHome home={home} scrollRef={scrollRef} intent={intent} />
      <GalleryStage article={article} scrollRef={scrollRef} intent={intent} />
    </ViewerShell>
  );
}
