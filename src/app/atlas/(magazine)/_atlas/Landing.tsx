'use client';

import Link from 'gt-next/link';
import { useRouter } from 'next/navigation';
import { useGT, useLocale, useMessages } from 'gt-next';
import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import type { MagazineIssue, StoryCard } from './content';
import { dmsPair } from './coords';
import { useLayoutWork, useMountEffect } from './hooks';
import { ATLAS, localePath, storyHref } from './links';
import { LANGS, type Lang } from './stories';
import { bookTitle } from './titles';
import { landed, move, plainClick } from './transition';
import Book, { MAGAZINE_DEPTH } from './ui/Book';
import Flag from './ui/Flag';
import HallGuides from './ui/HallGuides';
import LanguageRing from './ui/LanguageRing';
import Globe from './ui/Globe';
import Locator from './ui/Locator';
import HomeMark from './ui/HomeMark';
import { ArrowIcon, CloseIcon } from './ui/icons';
import MagazineView, { prepareMagazine } from './riffle/MagazineView';
import ThemeSwitch from './ui/ThemeSwitch';
import ViewSwitch, { type View } from './ui/ViewSwitch';

// the rack and the magazine view are the front page's alone, so a story page never loads their styles
import './styles/front-page.css';
import './styles/magazine-view.css';

/** How long the pointer rests on a corner before its magazine is set ahead, so a pass over it costs nothing. */
const PREPARE_DWELL = 250;

const WHEEL_STEP = 40;
const WHEEL_REST = 420;
/** The gap between magazines lying in the stack. */
const STACK_GAP = 12;
/** How much thicker a magazine lies in the stack than it is drawn standing. */
const SHELF_DEPTH = 3.2;
/** How far a press has to travel before it counts as a drag and not a click. */
const DRAG_SLOP = 6;

/** Every language starts at its first place. */
const FIRST_PLACES = Object.fromEntries(
  LANGS.map((l) => [l.code, 0])
) as Record<string, number>;

/* A magazine lifts and turns while its hit area stays put. The cover opens the
   article and the folded corner opens the paginated edition. */
export default function Landing({
  catalog,
  issues,
}: {
  /** Each story's card, its title in the page's locale. */
  catalog: StoryCard[];
  issues: Record<string, MagazineIssue>;
}) {
  const router = useRouter();
  const t = useGT();
  const m = useMessages();
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<View>('row');
  const [pressed, setPressed] = useState<number | null>(null);
  /** The book under the pointer, or the one the arrow keys moved to. */
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  /** The page's language: its locale's entry on the globe's ring, English where it has none. */
  const lang: Lang = LANGS.find((l) => l.code === locale) ?? LANGS[0]!;
  const code = lang.code;
  /** Which of each language's places the globe shows. */
  const [places, setPlaces] = useState(FIRST_PLACES);
  /** The globe opened out into the locator. */
  const [globeOpen, setGlobeOpen] = useState(false);
  /** The language picked in the open languages, which the page moves to as they close; null while it is the page's own. */
  const [chosen, setChosen] = useState<string | null>(null);
  const pick: Lang = LANGS.find((l) => l.code === chosen) ?? lang;

  /** The magazine whose corner is lifted, and the one open over the hall. */
  const [peel, setPeel] = useState<number | null>(null);
  const [printedMaps, setPrintedMaps] = useState<Set<string>>(() => new Set());
  const [reading, setReading] = useState<number | null>(null);
  // the magazine set ahead, hidden, as its corner lifts, so a click only shows pages already laid out
  const [prepared, setPrepared] = useState<number | null>(null);
  // the pending dwell before a magazine is set ahead, and the idle callback that then mounts it
  const preparing = useRef({ dwell: 0, idle: 0 });
  /** The closed magazine's corner, which takes the focus back once the close has rendered. */
  const refocus = useRef<string | null>(null);
  /** Set by the press that closes the locator, so its click is swallowed. */
  const closing = useRef(false);
  const state = useRef({
    active: 0,
    mode: 'row' as View,
    globeOpen: false,
    reading: null as number | null,
    chosen: null as string | null,
  });
  state.current = { active, mode, globeOpen, reading, chosen };
  const wheel = useRef({ sum: 0, last: 0 });
  const drag = useRef({
    id: -1,
    x: 0,
    scroll: 0,
    moved: false,
    velocity: 0,
    time: 0,
    swallow: false,
  });
  const glide = useRef(0);
  const shelf = useRef<HTMLDivElement>(null);
  const globe = useRef<HTMLButtonElement>(null);
  // the hovered magazine's box, read once as the pointer arrives, and the frame its gloss is written in
  const gloss = useRef<{ box: DOMRect | null; frame: number }>({
    box: null,
    frame: 0,
  });
  const langs = useRef<HTMLElement>(null);

  function liftCorner(i: number, slug: string) {
    setPeel(i);
    setPrintedMaps((printed) =>
      printed.has(slug) ? printed : new Set(printed).add(slug)
    );
    prepare(i);
  }

  const n = catalog.length;
  const current = catalog[active];
  const magazineButton = useRef<HTMLButtonElement>(null);
  const fromButton = useRef(false);
  // the picked language's city: the globe turns to it, the locator and the dateline name it
  const place =
    pick.places[(places[pick.code] ?? 0) % pick.places.length] ??
    pick.places[0]!;
  // the language under the pointer on the globe's ring, whose city the globe turns to while it rests there
  const [peeked, setPeeked] = useState<string | null>(null);
  const peekLang = peeked ? LANGS.find((l) => l.code === peeked) : undefined;
  const seen = peekLang
    ? (peekLang.places[(places[peekLang.code] ?? 0) % peekLang.places.length] ??
      peekLang.places[0]!)
    : place;

  // the stack, first story on top: each magazine's centre height from the stack's middle, y down
  const depth = Math.round(MAGAZINE_DEPTH * SHELF_DEPTH);
  const heights = catalog.map(
    (_, i) => (i - (n - 1) / 2) * (depth + STACK_GAP)
  );

  /** Where in the scrolled row the stack centres: the middle of what the reader sees now. */
  const anchor = () => {
    const el = shelf.current;
    if (el)
      el.style.setProperty(
        '--anchor',
        `${el.scrollLeft + el.clientWidth / 2}px`
      );
  };

  const reveal = (i: number) => {
    cancelAnimationFrame(glide.current);
    const el = shelf.current;
    if (!el) return;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth';
    if (el.clientWidth >= 1000) {
      const range = el.scrollWidth - el.clientWidth;
      el.scrollTo({ left: (range * i) / Math.max(1, n - 1), behavior });
    } else {
      el.querySelectorAll<HTMLElement>('.gtp-shelf-item')[i]?.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior,
      });
    }
  };

  const browse = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    setActive(next);
    setHover(next);
    if (state.current.mode === 'row') reveal(next);
  };

  /** A language in the open languages: picked, the globe turns to its city and the page moves to it as they close
      (closeLangs); picked again, it moves on to its next city, so no language is pinned to one place. */
  const choose = (next: string) => {
    if (next === pick.code)
      setPlaces((p) => ({ ...p, [next]: (p[next] ?? 0) + 1 }));
    else setChosen(next === code ? null : next);
  };

  /** A language under the pointer on the ring: the globe turns to its city, and its front page is fetched ahead. */
  const peekAt = (next: string | null) => {
    setPeeked(next);
    if (next && next !== code) router.prefetch(localePath(next));
  };

  /** Lays the rack out as a row or a stack; the stack centres where the row was, read before the switch so the switch
      itself forces no layout. */
  const switchMode = (next: View) => {
    cancelAnimationFrame(glide.current);
    anchor();
    setMode(next);
  };

  /** Closes the languages, and moves the page to the language picked in them; focus inside them goes back to the globe
      that opened them. */
  const closeLangs = () => {
    setGlobeOpen(false);
    if (langs.current?.contains(document.activeElement)) globe.current?.focus();
    const next = state.current.chosen;
    if (next) router.push(localePath(next));
  };

  const toggleLangs = () => {
    if (state.current.globeOpen) {
      closeLangs();
      return;
    }
    setGlobeOpen(true);

    requestAnimationFrame(() =>
      langs.current?.querySelector<HTMLElement>('a[aria-current]')?.focus()
    );
  };

  /** Opens a story through the press's crossfade (transition.ts). */
  const open = (i: number) => {
    const s = catalog[i];
    if (s)
      move((href) => router.push(href), localePath(locale, storyHref(s.slug)));
  };

  /**
   * Sets a magazine ahead as its corner lifts: its article and faces now, and once the pointer has stayed a moment and
   * the browser is idle, the magazine itself, mounted hidden so its pages are laid out before a click. The lift's own
   * animation runs first, so the long layout never stalls it.
   */
  const prepare = (i: number) => {
    const s = catalog[i];
    if (!s) return;
    prepareMagazine(s);
    cancelPrepare();
    preparing.current.dwell = window.setTimeout(() => {
      const mount = () => {
        if (state.current.reading === null) setPrepared(i);
      };
      if (typeof requestIdleCallback === 'function')
        preparing.current.idle = requestIdleCallback(mount, { timeout: 600 });
      else mount();
    }, PREPARE_DWELL);
  };

  /** Drops a magazine not yet set ahead: the pointer or the focus left its corner before the dwell or the idle mount. */
  const cancelPrepare = () => {
    window.clearTimeout(preparing.current.dwell);
    if (typeof cancelIdleCallback === 'function')
      cancelIdleCallback(preparing.current.idle);
  };

  useMountEffect(() => cancelPrepare);

  /** Closes the open magazine and gives the focus back to the corner that opened it. */
  const closeMagazine = () => {
    cancelPrepare();
    refocus.current =
      state.current.reading === null
        ? null
        : (catalog[state.current.reading]?.slug ?? null);
    setReading(null);
    // the closed magazine goes, so the next opening starts at its cover; the corner's focus sets it ahead again
    setPrepared(null);
    setPeel(null);
  };

  // the focus goes back to the closed magazine's corner once the hall is no longer inert, after the close has rendered:
  // a close from the window's Escape is not one of React's events, so it renders after the next frame
  useLayoutWork(
    () => {
      const slug = refocus.current;
      if (reading !== null || !slug) return;
      refocus.current = null;
      if (fromButton.current) {
        fromButton.current = false;
        magazineButton.current?.focus();
        return;
      }
      shelf.current
        ?.querySelector<HTMLElement>(`.gtp-shelf-corner[data-slug="${slug}"]`)
        ?.focus();
    },
    { dependencies: [reading] }
  );

  useMountEffect(landed);

  useMountEffect(() => {
    const el = shelf.current;
    if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const chart = el.parentElement?.querySelector<SVGElement>('.gtp-guides');
    let last = el.scrollLeft;
    let previous = performance.now();
    let frame = 0;
    let lean = 0;
    let speed = 0;

    // Smooth the measured velocity, then let each cover settle when the row stops.
    const sway = (now: number) => {
      const elapsed = Math.max(1, Math.min(48, now - previous));
      previous = now;
      const distance = el.scrollLeft - last;
      last = el.scrollLeft;
      const range = el.scrollWidth - el.clientWidth;
      const moving = state.current.mode === 'row' && !reduced.matches;
      const target = moving
        ? Math.max(-1, Math.min(1, distance / elapsed / 1.8))
        : 0;
      speed += ((target - lean) * 0.00032 - speed * 0.029) * elapsed;
      lean += speed * elapsed;
      const rest =
        Math.abs(lean) < 0.002 && Math.abs(speed) < 0.0002 && !distance;
      el.style.setProperty('--sway', rest || !moving ? '0' : lean.toFixed(4));
      if (distance && chart && range > 0 && moving)
        chart.style.setProperty('--travel', (last / range).toFixed(4));
      frame = rest || !moving ? 0 : requestAnimationFrame(sway);
    };
    const scroll = () => {
      gloss.current.box = null;
      if (!frame) {
        previous = performance.now() - 16;
        frame = requestAnimationFrame(sway);
      }
    };
    const selectNearest = () => {
      if (state.current.mode !== 'row' || el.scrollWidth <= el.clientWidth)
        return;
      if (el.clientWidth >= 1000) {
        const progress = el.scrollLeft / (el.scrollWidth - el.clientWidth);
        setActive(Math.round((n - 1) * Math.min(1, Math.max(0, progress))));
        return;
      }
      const centre = el.scrollLeft + el.clientWidth / 2;
      let distance = Infinity;
      let nearest = 0;
      el.querySelectorAll<HTMLElement>('.gtp-shelf-item').forEach((item, i) => {
        const delta = Math.abs(item.offsetLeft + item.offsetWidth / 2 - centre);
        if (delta < distance) {
          distance = delta;
          nearest = i;
        }
      });
      setActive(nearest);
    };
    el.addEventListener('scroll', scroll);
    el.addEventListener('scrollend', selectNearest);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glide.current);
      el.removeEventListener('scroll', scroll);
      el.removeEventListener('scrollend', selectNearest);
    };
  });

  // below the wide screen the view's switch is hidden, so the row comes back there rather than leave a stack with no way out
  useMountEffect(() => {
    const narrow = matchMedia('(max-width: 999px)');
    const sync = () => {
      if (narrow.matches) setMode('row');
    };
    sync();
    narrow.addEventListener('change', sync);
    return () => narrow.removeEventListener('change', sync);
  });

  useMountEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const { active: a, globeOpen: g, reading: r } = state.current;
      // the open magazine takes the keys for its pages
      if (r !== null) return;
      if (e.key === 'Escape' && g) {
        closeLangs();
        return;
      }
      // a field, a group of radios, the language links and the browser's own shortcuts keep their keys, and while the
      // languages are open the rack takes none
      if (
        g ||
        target?.closest(
          'input, textarea, [role="radiogroup"], .gtp-ring, .gtp-langs'
        )
      )
        return;
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      const step =
        e.key === 'ArrowRight' || e.key === 'ArrowDown'
          ? 1
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
            ? -1
            : 0;
      if (step) {
        e.preventDefault();
        const next = Math.max(0, Math.min(n - 1, a + step));
        browse(next);
        // focus on the rack moves with the magazine lifted, so Enter opens the one shown
        if (target?.closest('.gtp-shelf'))
          shelf.current
            ?.querySelectorAll<HTMLElement>('.gtp-shelf-hit')
            [next]?.focus({ preventScroll: true });
      } else if (e.key === 'Enter' && (!target || target === document.body)) {
        open(a);
      }
    };
    addEventListener('keydown', onKey);
    const observer = new ResizeObserver(anchor);
    if (shelf.current) observer.observe(shelf.current);
    return () => {
      removeEventListener('keydown', onKey);
      observer.disconnect();
    };
  });

  /* a mouse wheel turns the row sideways; in the stack it steps through the spines */
  const onWheel = (deltaY: number, deltaX: number) => {
    const { mode: m, active: a } = state.current;
    if (m === 'row') {
      cancelAnimationFrame(glide.current);
      if (Math.abs(deltaY) > Math.abs(deltaX))
        shelf.current?.scrollBy({ left: deltaY });
      return;
    }
    const w = wheel.current;
    const now = performance.now();
    w.sum += deltaY;
    if (Math.abs(w.sum) < WHEEL_STEP || now - w.last < WHEEL_REST) return;
    browse(a + Math.sign(w.sum));
    w.sum = 0;
    w.last = now;
  };

  /* a mouse drags the row; a touch scrolls it natively */
  const dragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(glide.current);
    drag.current.swallow = false;
    if (
      e.pointerType !== 'mouse' ||
      e.button !== 0 ||
      state.current.mode !== 'row'
    )
      return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      scroll: e.currentTarget.scrollLeft,
      time: e.timeStamp,
      velocity: 0,
      moved: false,
      swallow: false,
    };
  };
  const dragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > DRAG_SLOP) {
      d.moved = true;
      setDragging(true);
      setHover(null);
      setPeel(null);
      cancelPrepare();
      setPressed(null);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      const position = d.scroll - dx;
      const dt = Math.max(8, e.timeStamp - d.time);
      const v = (position - e.currentTarget.scrollLeft) / dt;
      d.velocity = Math.max(-2.6, Math.min(2.6, d.velocity * 0.45 + v * 0.55));
      d.time = e.timeStamp;
      e.currentTarget.scrollLeft = position;
      // the row moves under the pointer, so the hovered magazine's box is read again
      gloss.current.box = null;
    }
  };
  const dragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    if (
      d.moved &&
      e.type === 'pointerup' &&
      e.timeStamp - d.time < 80 &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const el = e.currentTarget;
      const start = el.scrollLeft;
      const time = performance.now();
      const velocity = d.velocity;
      const coast = (now: number) => {
        const decay = Math.exp(-Math.max(0, now - time) / 165);
        el.scrollLeft = start + velocity * 165 * (1 - decay);
        if (
          Math.abs(velocity * decay) > 0.035 &&
          el.scrollLeft > 0 &&
          el.scrollLeft < el.scrollWidth - el.clientWidth
        )
          glide.current = requestAnimationFrame(coast);
      };
      glide.current = requestAnimationFrame(coast);
    }
    d.swallow = d.moved;
    // the drag is over: the next hover lifts and leans again (the click it ends on is still swallowed)
    d.moved = false;
    d.id = -1;
    setDragging(false);
  };

  // the story whose magazine is open, or set ahead and hidden
  const mounted = reading ?? prepared;
  const opened = mounted === null ? undefined : catalog[mounted];
  const openedIssue = opened ? issues[opened.slug] : undefined;

  return (
    <div
      className='gtp gtp-landing'
      data-edition='magazine'
      data-mode={mode}
      data-drag={dragging}
      data-langs={globeOpen}
      onPointerDown={(e) => {
        // a press anywhere off the locator closes it, and the click it ends in does nothing else
        closing.current =
          globeOpen &&
          e.target instanceof Element &&
          !e.target.closest('.gtp-langs, .gtp-globe-button');
        if (closing.current) closeLangs();
      }}
      onClickCapture={(e) => {
        if (!closing.current) return;
        closing.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <main className='gtp-hall' inert={reading !== null}>
        <HallGuides />
        <header className='gtp-hall-head' inert={globeOpen}>
          <div className='gtp-masthead'>
            <h1 className='gtp-nameplate'>Atlas</h1>
            <HomeMark />
          </div>
          <div className='gtp-hall-tools'>
            <ViewSwitch value={mode} onChange={switchMode} />
            <ThemeSwitch />
          </div>
        </header>

        <div
          ref={shelf}
          inert={globeOpen}
          className='gtp-shelf'
          onWheel={(e) => {
            // the row moves under the pointer, so the hovered magazine's box is read again
            gloss.current.box = null;
            onWheel(e.deltaY, e.deltaX);
          }}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={dragStart}
          onPointerMove={dragMove}
          onPointerUp={dragEnd}
          onPointerCancel={dragEnd}
          onLostPointerCapture={dragEnd}
          onClickCapture={(e) => {
            // a drag that ends over a book is not a click on it
            if (drag.current.swallow) {
              drag.current.swallow = false;
              e.stopPropagation();
              e.preventDefault();
            }
          }}
        >
          <ol className='gtp-shelf-track' style={{ '--n': n } as CSSProperties}>
            {catalog.map((s, i) => (
              <li
                key={s.slug}
                className='gtp-shelf-item'
                data-on={hover === i}
                data-pressed={pressed === i}
                data-peel={peel === i}
                style={
                  {
                    '--i': i,
                    '--stack-y': `${heights[i]}px`,
                    '--sbd': `${depth}px`,
                  } as CSSProperties
                }
                onPointerEnter={(e) => {
                  if (drag.current.moved || e.pointerType === 'touch') return;
                  setActive(i);
                  setHover(i);
                  // fetch the story while the pointer is on its book, so the move can start as soon as it is clicked
                  router.prefetch(localePath(locale, storyHref(s.slug)));
                }}
                onPointerMove={(e) => {
                  if (drag.current.moved) return;
                  const el = e.currentTarget;
                  const box = (gloss.current.box ??=
                    el.getBoundingClientRect());
                  const { clientX, clientY } = e;
                  cancelAnimationFrame(gloss.current.frame);
                  gloss.current.frame = requestAnimationFrame(() => {
                    el.style.setProperty(
                      '--hx',
                      ((clientX - box.left) / box.width - 0.5).toFixed(3)
                    );
                    el.style.setProperty(
                      '--hy',
                      ((clientY - box.top) / box.height - 0.5).toFixed(3)
                    );
                  });
                }}
                onPointerLeave={(e) => {
                  cancelAnimationFrame(gloss.current.frame);
                  gloss.current.box = null;
                  e.currentTarget.style.removeProperty('--hx');
                  e.currentTarget.style.removeProperty('--hy');
                  setPressed((p) => (p === i ? null : p));
                  setHover((h) => (h === i ? null : h));
                  setPeel((k) => (k === i ? null : k));
                }}
                onPointerDown={() => setPressed(i)}
                onPointerUp={() => setPressed(null)}
              >
                <Book
                  className='gtp-book-shelf'
                  decorative
                  issue={issues[s.slug]}
                  story={s}
                  title={s.title}
                  lang={lang}
                  preview={printedMaps.has(s.slug)}
                  on={hover === i}
                  style={{ '--bd': `${depth}px` } as CSSProperties}
                />
                <Link
                  className='gtp-shelf-hit'
                  draggable={false}
                  href={storyHref(s.slug)}
                  prefetch={false}
                  data-testid={`atlas-story-${s.slug}`}
                  aria-label={
                    s.slug === 'the-nutcracker'
                      ? s.title
                      : bookTitle(s.title, code)
                  }
                  onClick={(e: ReactMouseEvent<HTMLAnchorElement>) => {
                    if (!plainClick(e)) return;
                    e.preventDefault();
                    open(i);
                  }}
                  onFocus={() => {
                    setActive(i);
                    setHover(i);
                  }}
                  onBlur={() => setHover((h) => (h === i ? null : h))}
                />
                {issues[s.slug] ? (
                  // the corner that lifts: a pointer over it peels the page back, a click opens the magazine
                  <button
                    type='button'
                    className='gtp-shelf-corner'
                    data-slug={s.slug}
                    data-testid={`atlas-magazine-${s.slug}`}
                    aria-label={t`Open ${{ title: bookTitle(s.title, code) }} as a magazine`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'touch') return;
                      liftCorner(i, s.slug);
                    }}
                    onPointerLeave={() => {
                      setPeel((k) => (k === i ? null : k));
                      // a pass over the corner on the way elsewhere sets nothing ahead
                      cancelPrepare();
                    }}
                    onFocus={(e) => {
                      if (!e.currentTarget.matches(':focus-visible')) return;
                      setActive(i);
                      setHover(i);
                      liftCorner(i, s.slug);
                    }}
                    onBlur={() => {
                      setPeel((k) => (k === i ? null : k));
                      // focus that moves on before the dwell sets nothing ahead, as a pointer that leaves does
                      cancelPrepare();
                    }}
                    onClick={() => {
                      if (drag.current.swallow) return;
                      setActive(i);
                      setReading(i);
                    }}
                  />
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <section
          ref={langs}
          className='gtp-langs'
          data-open={globeOpen}
          aria-hidden={!globeOpen}
          inert={!globeOpen}
          aria-label={t`Languages`}
        >
          {globeOpen ? (
            <>
              <Locator place={place} className='gtp-langs-locator' />
              <nav className='gtp-langs-flags' aria-label={t`Language`}>
                {LANGS.map((l) => (
                  <Link
                    key={l.code}
                    href={ATLAS}
                    locale={l.code}
                    hrefLang={l.code}
                    // fetched ahead as the languages open (toggleLangs)
                    prefetch={false}
                    aria-current={l.code === pick.code ? 'true' : undefined}
                    aria-label={l.name}
                    data-testid={`atlas-flag-${l.code}`}
                    onClick={(e: ReactMouseEvent<HTMLAnchorElement>) => {
                      // a modified click opens the language in a tab, as a link does
                      if (!plainClick(e)) return;
                      e.preventDefault();
                      choose(l.code);
                    }}
                  >
                    <Flag locale={l.code} size={22} />
                    <span lang={l.code} dir={l.dir}>
                      {l.name}
                    </span>
                  </Link>
                ))}
              </nav>
            </>
          ) : null}
          <button
            type='button'
            className='gtp-close'
            onClick={closeLangs}
            aria-label={t`Close the languages`}
            data-testid='atlas-langs-close'
          >
            <CloseIcon />
          </button>
        </section>

        <div className='gtp-band'>
          <div className='gtp-instrument'>
            {/* the languages stand round the globe's dial, the chosen one at its right; a click on the globe opens the locator */}
            <LanguageRing onPeek={peekAt}>
              <button
                ref={globe}
                type='button'
                className='gtp-globe-button'
                aria-expanded={globeOpen}
                aria-label={t`Languages on the globe`}
                data-testid='atlas-globe'
                onClick={toggleLangs}
              >
                <Globe
                  place={seen}
                  className='gtp-instrument-globe'
                  cell={0.5}
                  graticule
                  label={false}
                />
              </button>
            </LanguageRing>
            <div className='gtp-dateline'>
              <span>{m(place.city)}</span>
              <small>{dmsPair(place, 0)}</small>
            </div>
          </div>
          <div className='gtp-browse' inert={globeOpen}>
            <button
              type='button'
              data-testid='atlas-prev'
              aria-label={t`Previous issue`}
              onClick={() => browse((active + n - 1) % n)}
            >
              <ArrowIcon size={19} />
            </button>
            <span className='gtp-sr' aria-live='polite'>
              {current?.title}
            </span>
            <button
              type='button'
              data-testid='atlas-next'
              aria-label={t`Next issue`}
              onClick={() => browse((active + 1) % n)}
            >
              <ArrowIcon size={19} />
            </button>
          </div>
          {current && issues[current.slug] ? (
            <button
              ref={magazineButton}
              inert={globeOpen}
              type='button'
              className='gtp-open-issue'
              aria-label={t`Open ${{ title: bookTitle(current.title, code) }} as a magazine`}
              data-testid='atlas-open-issue'
              onPointerEnter={() => prepare(active)}
              onPointerLeave={cancelPrepare}
              onClick={() => {
                fromButton.current = true;
                setReading(active);
              }}
            >
              <svg
                viewBox='0 0 36 32'
                fill='none'
                stroke='currentColor'
                aria-hidden='true'
              >
                <path d='M18 7Q11 2 2 4V27Q11 25 18 30Q25 25 34 27V4Q25 2 18 7V30M21 8L30 1V22L19 29' />
              </svg>
            </button>
          ) : null}
        </div>
      </main>
      {mounted !== null && opened && openedIssue ? (
        // keyed by its story and the page's locale, so a click on another corner than the one set ahead, or a magazine
        // set ahead before the language changed, mounts afresh with its pages in the page's locale
        <MagazineView
          key={`${locale}:${opened.slug}`}
          story={opened}
          issue={openedIssue}
          href={localePath(locale, storyHref(opened.slug))}
          open={reading !== null}
          onRead={() => open(mounted)}
          onClose={closeMagazine}
        />
      ) : null}
    </div>
  );
}
