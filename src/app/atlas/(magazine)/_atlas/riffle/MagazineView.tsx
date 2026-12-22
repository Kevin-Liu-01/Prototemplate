'use client';

import {
  T,
  useGT,
  useLocale,
  useMessages,
  n as pluralCount,
  part,
  plural,
} from 'gt-next';
import { useRef, useState } from 'react';

import type { MagazineIssue, StoryCard } from '../content';
import Cover from '../ui/Cover';
import { useLayoutWork, useMountEffect } from '../hooks';
import { plainClick } from '../transition';
import { magazineName } from '../stories';
import { CloseIcon } from '../ui/icons';
import ThemeSwitch from '../ui/ThemeSwitch';
import MapSheet from '../ui/MapSheet';
import type { Piece } from './article';
import { issuePages, openerOf, openingHead, type Words } from './pages';
import { paginate } from './paginate';
import { Flip } from './flip';
import { BASE, issueMonth, pad } from './print';

type Props = {
  story: StoryCard;
  /** The map sheet inside the magazine, which the rack's lifted corner shows and the magazine opens on. */
  issue: MagazineIssue;
  /** The story's web page, in the page's locale. */
  href: string;
  /** Shown over the hall. While false the magazine is set ahead, hidden and inert, as its corner lifts, so that opening
      it only shows pages already laid out. */
  open: boolean;
  /** Opens the web page, as a click on the magazine on the rack does. */
  onRead: () => void;
  onClose: () => void;
};

/** How far a wheel has to travel, and how long it rests, before it turns another page. */
const WHEEL_STEP = 40;
const WHEEL_REST = 300;

/* A story's magazine opened over the hall, its pages (issuePages) turned
   by riffle/flip.ts. A
   click on the right page turns it forward and a click on the left page
   turns it back, as do the arrows under the magazine, the arrow keys and a
   scroll. The
   pages hold the whole article (riffle/article.ts), fetched as the corner
   lifts and set into pages the magazine's size (riffle/paginate.ts). It
   opens past its cover, on the map sheet the rack's lifted corner showed. Esc or
   the close control goes back to the rack; "Read the story" opens the web
   page. */

/** Each story's article, fetched once for the visit (issue/[slug]), by its slug. */
const ARTICLES = new Map<string, Promise<Piece[]>>();

/** A story's article, the same in every locale; it rejects when the fetch fails, and a failed fetch is not kept, so
    the next opening asks again. */
function loadArticle(slug: string): Promise<Piece[]> {
  let article = ARTICLES.get(slug);
  if (!article) {
    const url = `${BASE}/issue/${slug}`;
    article = fetch(url)
      .then((response) =>
        response.ok
          ? (response.json() as Promise<Piece[]>)
          : Promise.reject(new Error(`${url}: ${response.status}`))
      )
      .catch((error) => {
        ARTICLES.delete(slug);
        throw error;
      });
    ARTICLES.set(slug, article);
  }
  return article;
}

/** Fetches a story's article ahead, as a corner lifts, so the magazine opens at once; one that fails is fetched again
    when the magazine opens, which then shows the failure. */
function prefetchArticle(slug: string): void {
  loadArticle(slug).catch(() => undefined);
}

/** The least width and height, in pixels, a page is set at. */
const MIN_PAGE = 160;

/** The width from which two pages show at once. */
const SPREAD = 760;

/**
 * The faces the pages are set in, the italics too, loaded before the pages are measured, so the measured page is the
 * shown one. Each comes with a sample of its letters: a face split by unicode-range loads only the files its sample
 * needs, so Euclid's Newsreader asks for its Latin Extended (ǐ, ě) and its Greek face for the Greek.
 */
type Face = [font: string, sample?: string];

const FACES: Face[] = [
  ['400 16px "Katagami Text"'],
  ['700 16px "Katagami Text"'],
  ['italic 400 16px "Katagami Text"'],
  ['400 16px "Katagami Serif"'],
  ['700 16px "Katagami Serif"'],
  ['italic 400 16px "Katagami Serif"'],
];

/** The book look's own faces, Newsreader and its Greek, which only a story in that look loads. */
const BOOK_FACES: Face[] = [
  ['400 16px "Atlas Text"', 'Aǐě'],
  ['700 16px "Atlas Text"', 'Aǐě'],
  ['italic 400 16px "Atlas Text"', 'Aǐě'],
  ['400 16px "Atlas Text Greek"', 'αβγ'],
];

/** Loads the faces a story's pages are set in; a face that fails to load leaves its fallback, as on the web page. */
const loadFaces = (look: StoryCard['look']) =>
  Promise.all(
    [...FACES, ...(look === 'book' ? BOOK_FACES : [])].map(([font, sample]) =>
      document.fonts.load(font, sample)
    )
  ).catch(() => []);

/** Readies one magazine as its corner lifts: its article, if not fetched yet, and the faces its pages are set in. */
export function prepareMagazine(story: StoryCard) {
  prefetchArticle(story.slug);
  void loadFaces(story.look);
}

export default function MagazineView({
  story,
  issue,
  href,
  open,
  onRead,
  onClose,
}: Props) {
  const t = useGT();
  const m = useMessages();
  const locale = useLocale();
  // the magazine's own words in the page's locale, which its pages print (pages.ts); a magazine is mounted afresh for
  // each page, so its locale never changes under it
  const words: Words = {
    locale,
    by: (names) => t`By ${{ names }}`,
    minutes: (n) =>
      t`${plural({ n }, { one: part`${pluralCount} minute`, other: part`${pluralCount} minutes` })}`,
    issue: (n) => t`Atlas No. ${{ n }}`,
    setIn: t`Set in Katagami Text and Katagami Serif. Compiled and published on the web by General Translation.`,
    filedFrom: (coordinates) => t`Filed from San Francisco, ${{ coordinates }}`,
    message: m,
  };
  const host = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  /** The map sheet drawn by React (with its translations), whose markup the pages print. */
  const artwork = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const turner = useRef<Flip | null>(null);
  // the window's keys and the stage's wheel turn pages only while the magazine shows
  const shown = useRef(open);
  shown.current = open;
  /** The spread showing and the last one, for the arrows. */
  const [at, setAt] = useState({ state: 0, max: 0 });
  /** The article could not be fetched, so there are no pages to turn. */
  const [failed, setFailed] = useState(false);

  // the focus goes to the close control as the magazine shows, where the keyboard starts
  useLayoutWork(
    () => {
      if (open) close.current?.focus();
    },
    { dependencies: [open] }
  );

  useMountEffect(() => {
    const el = host.current;
    if (!el) return;
    let sheet: Flip | null = null;
    let gone = false;
    const sync = () => {
      if (sheet) setAt({ state: sheet.state, max: sheet.max });
    };
    // the page size the article was set for; a resize to another sets it again, at the same place in the story
    let size = '';
    // each setting counts, so a slower one that finishes after a newer one never replaces its pages
    let made = 0;
    const make = async (place = 0) => {
      const mine = ++made;
      const loaded = await Promise.all([
        loadArticle(story.slug),
        loadFaces(story.look),
      ]).catch(() => null);
      if (gone || mine !== made) return;
      if (!loaded) {
        setFailed(true);
        return;
      }
      setFailed(false);
      const [pieces] = loaded;
      size = `${el.offsetWidth}x${el.offsetHeight}`;
      // the page's exact size, fractions and all, so the measured lines break where the shown ones do; a page with no
      // room yet (a hidden window) waits for the resize that gives it some, rather than setting a word a page
      const box = el.getBoundingClientRect();
      if (box.width < MIN_PAGE || box.height < MIN_PAGE) return;
      // on a spread the story opens on its own picture across the gutter, with the head under it; one page at a time, the
      // head sits over the first page's columns
      const spread = innerWidth >= SPREAD;
      const cover = pieces.find((p) => p.kind === 'cover');
      const opener =
        spread && cover?.kind === 'cover' && cover.ratio
          ? openerOf(cover.src, cover.ratio, box.width, box.height)
          : null;
      const body = pieces.filter((p) => p.kind !== 'cover');
      const laid = paginate(
        el.closest<HTMLElement>('.gtp-riffle') ?? el,
        box.width,
        box.height,
        opener ? '' : openingHead(story, words),
        body
      );
      sheet?.destroy();
      sheet = new Flip(el, {
        pages: issuePages(
          story,
          laid,
          spread,
          opener,
          map.current?.innerHTML ?? '',
          artwork.current?.innerHTML ?? '',
          words
        ),
        breakpoint: SPREAD,
        dur: 480,
        // the cover turned, on the map sheet under it
        start: 1,
        onChange: sync,
      });
      if (place) {
        sheet.state = Math.round(place * sheet.max);
        sheet.build();
      }
      turner.current = sheet;
      // every picture the pages hold is fetched and decoded now, while the magazine is set ahead or its cover shows,
      // so no page is drawn with a picture still arriving (pages out of reach sit in hidden leaves, where a lazy
      // picture would not load until the reader turned to it)
      for (const img of el.querySelectorAll('img'))
        void img.decode().catch(() => undefined);
      sync();
    };
    void make();

    const wheel = { sum: 0, last: 0 };
    const onWheel = (e: WheelEvent) => {
      // a pinch or Ctrl and the wheel zooms the page, as everywhere else
      if (!shown.current || e.ctrlKey) return;
      e.preventDefault();
      wheel.sum +=
        Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const now = performance.now();
      if (now - wheel.last < WHEEL_REST || Math.abs(wheel.sum) < WHEEL_STEP)
        return;
      if (wheel.sum > 0) sheet?.next();
      else sheet?.prev();
      wheel.sum = 0;
      wheel.last = now;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!shown.current) return;
      // Space on a button or a link presses it; the page turns only when nothing that takes Space has the focus
      if (
        e.key === ' ' &&
        e.target instanceof Element &&
        e.target.closest('button, a, input, textarea, select')
      )
        return;
      if (e.key === 'Escape') onClose();
      else if (e.altKey || e.metaKey || e.ctrlKey) return;
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        sheet?.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        sheet?.prev();
      }
    };
    let settle = 0;
    const onResize = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (`${el.offsetWidth}x${el.offsetHeight}` !== size)
          void make(sheet?.max ? sheet.state / sheet.max : 0);
        else {
          sheet?.build();
          sync();
        }
      }, 200);
    };
    const stage = el.parentElement;
    stage?.addEventListener('wheel', onWheel, { passive: false });
    addEventListener('keydown', onKey);
    addEventListener('resize', onResize);
    return () => {
      gone = true;
      sheet?.destroy();
      turner.current = null;
      stage?.removeEventListener('wheel', onWheel);
      window.clearTimeout(settle);
      removeEventListener('keydown', onKey);
      removeEventListener('resize', onResize);
    };
  });

  return (
    <div
      className='gtp-riffle'
      data-look={story.look}
      data-story={story.slug}
      role='dialog'
      aria-modal='true'
      aria-label={t`${{ title: story.title }}, as a magazine`}
      data-shown={open}
      aria-hidden={!open || undefined}
      inert={!open}
    >
      {/* first in the order the keyboard moves through, where the focus starts; the page behind is inert while it is open */}
      <button
        ref={close}
        type='button'
        className='gtp-close'
        onClick={onClose}
        aria-label={t`Close the magazine`}
        data-testid='atlas-magazine-close'
      >
        <CloseIcon />
      </button>
      <div ref={artwork} hidden>
        <Cover story={story} />
      </div>
      <div ref={map} hidden>
        <MapSheet
          sheet={issue.sheet}
          n={pad(story.n)}
          title={magazineName(story.slug, story.title, locale)}
          month={issueMonth(story.date, locale)}
        />
      </div>
      <div className='gtp-riffle-stage'>
        <div ref={host} className='gtp-riffle-mag' />
        {!at.max && !failed ? (
          <div className='gtp-riffle-loading' role='status'>
            <Cover story={story} />
            <span>{words.issue(pad(story.n))}</span>
          </div>
        ) : null}
        {failed ? (
          <p className='gtp-riffle-failed' role='alert'>
            <T>This magazine did not load.</T>
          </p>
        ) : null}
      </div>
      <p className='gtp-sr' aria-live='polite'>
        {at.max
          ? t`Page ${{ page: at.state + 1 }} of ${{ pages: at.max + 1 }}`
          : ''}
      </p>
      <div className='gtp-riffle-foot'>
        <button
          type='button'
          className='gtp-riffle-turn'
          onClick={() => turner.current?.prev()}
          disabled={at.state <= 0}
          aria-label={t`Previous page`}
          data-testid='atlas-magazine-prev'
        >
          <svg viewBox='0 0 20 20' aria-hidden='true'>
            <path d='M12.5 4.5 7 10l5.5 5.5' />
          </svg>
        </button>
        <a
          href={href}
          data-testid='atlas-magazine-read'
          onClick={(e) => {
            if (!plainClick(e)) return;
            e.preventDefault();
            onRead();
          }}
        >
          <T>Read the story</T>
        </a>
        <button
          type='button'
          className='gtp-riffle-turn'
          onClick={() => turner.current?.next()}
          disabled={at.state >= at.max}
          aria-label={t`Next page`}
          data-testid='atlas-magazine-next'
        >
          <svg viewBox='0 0 20 20' aria-hidden='true'>
            <path d='M7.5 4.5 13 10l-5.5 5.5' />
          </svg>
        </button>
      </div>
      <ThemeSwitch />
    </div>
  );
}
