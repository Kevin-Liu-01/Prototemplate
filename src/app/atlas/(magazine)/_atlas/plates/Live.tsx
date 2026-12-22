'use client';

import { getLocaleDisplayName } from '@generaltranslation/locales/utils/display.js';
import { getLocaleDirection } from 'generaltranslation';
import { msg, useGT, useMessages } from 'gt-next';
import { useId, useMemo, useRef, useState, type CSSProperties } from 'react';

import type { TocRow } from '../content';
import { useMountEffect } from '../hooks';

import { dms, dmsPair, HOME, type LatLon } from '../coords';
import { easeInOut } from '../globe';
import type { Inline as InlineNode } from '../parse';
import Globe from '../ui/Globe';
import Inline from '../ui/Inline';
import StopSlider from '../ui/StopSlider';
import { EDITIONS, NATIVE, type Version } from './editions';
import { prefersReducedMotion } from '../motion';

/* The live stops that open a figure: each rebuilds in the page what the
   figure's recording shows, so the reader can work the thing the paragraph
   describes. */

/* ---------- the table of contents thumb ---------- */

const ROW = 30;
const NEST = 12;

function railPath(rows: TocRow[]): string {
  let d = '';
  rows.forEach((row, i) => {
    const x = 1 + row.level * NEST;
    const top = i * ROW;
    const prev = rows[i - 1];
    if (!prev) d += `M${x} ${top}`;
    else if (prev.level !== row.level)
      d += `L${1 + prev.level * NEST} ${top - 6}L${x} ${top + 6}`;
    d += `L${x} ${top + ROW}`;
  });
  return d;
}

export function TocDemo({
  rows,
  start = 4,
}: {
  rows: TocRow[];
  start?: number;
}) {
  const [active, setActive] = useState(Math.min(start, rows.length - 1));
  const [hover, setHover] = useState<number | null>(null);
  const mask = useId();
  const path = useMemo(() => railPath(rows), [rows]);
  const at = hover ?? active;
  const height = rows.length * ROW;
  return (
    <div className='gtp-toc' onPointerLeave={() => setHover(null)}>
      <svg
        className='gtp-toc-rail'
        viewBox={`0 0 ${NEST + 2} ${height}`}
        width={NEST + 2}
        height={height}
        aria-hidden='true'
      >
        <defs>
          <mask id={mask} maskUnits='userSpaceOnUse'>
            <rect
              className='gtp-toc-window'
              x='-4'
              y='0'
              width={NEST + 10}
              height={ROW}
              fill='#fff'
              style={{ transform: `translateY(${at * ROW}px)` }}
            />
          </mask>
        </defs>
        <path d={path} className='gtp-toc-line' />
        <path d={path} className='gtp-toc-thumb' mask={`url(#${mask})`} />
      </svg>
      <ol className='gtp-toc-list'>
        {rows.map((row, i) => (
          <li key={row.text} style={{ '--lvl': row.level } as CSSProperties}>
            <button
              type='button'
              data-on={i === active}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setActive(i)}
            >
              {row.text}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- corners ---------- */

const RADII = [
  { value: '999', label: 'Pill' },
  { value: '12', label: '12 px' },
  { value: '6', label: '6 px' },
  { value: '4', label: '4 px' },
  { value: '0', label: '0 px' },
];

export function CornersDemo() {
  const t = useGT();
  const [radius, setRadius] = useState('6');
  const pill = radius === '999';
  return (
    <div
      className='gtp-corners'
      data-pill={pill}
      style={{ '--r': `${radius}px` } as CSSProperties}
    >
      <div className='gtp-corners-specimen'>
        <span className='gtp-corners-search'>
          <svg viewBox='0 0 16 16' aria-hidden='true'>
            <circle
              cx='7'
              cy='7'
              r='4.5'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.25'
            />
            <path
              d='M10.5 10.5L14 14'
              stroke='currentColor'
              strokeWidth='1.25'
            />
          </svg>
          Search docs
          <kbd>⌘K</kbd>
        </span>
        <span className='gtp-corners-row'>
          <span className='gtp-corners-button'>Get a demo</span>
          <span className='gtp-corners-ghost'>Copy page</span>
        </span>
        <span className='gtp-corners-card'>
          <strong>Quickstart</strong>
          <span>Set up General Translation in a Next.js app.</span>
        </span>
        {pill ? (
          <span className='gtp-corners-strike' aria-hidden='true' />
        ) : null}
      </div>
      <p className='gtp-live-note'>
        {pill
          ? 'The pill is the shape the redesign removed.'
          : `Every box at ${radius} px.`}
      </p>
      <StopSlider
        stops={RADII}
        value={radius}
        onChange={setRadius}
        label={t`Corner radius`}
        tone='stage'
      />
    </div>
  );
}

/* ---------- the hit list ---------- */

const GROUPS: [label: string, count: number][] = [
  ['Clutter', 5],
  ['Language', 1],
  ['Navigation', 4],
];

export function HitListDemo({ items }: { items: InlineNode[][] }) {
  const [struck, setStruck] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) =>
    setStruck((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  let start = 0;
  return (
    <div className='gtp-hits'>
      <div className='gtp-hits-head'>
        <span className='gtp-hits-count'>
          {struck.size} of {items.length} struck
        </span>
        <button
          type='button'
          className='gtp-text-button'
          onClick={() =>
            setStruck(
              struck.size === items.length
                ? new Set()
                : new Set(items.map((_, i) => i))
            )
          }
        >
          {struck.size === items.length ? 'Reset' : 'Strike all'}
        </button>
      </div>
      {GROUPS.map(([label, count]) => {
        const from = start;
        start += count;
        return (
          <section key={label} className='gtp-hits-group'>
            <h4>{label}</h4>
            <ul>
              {items.slice(from, from + count).map((item, k) => {
                const i = from + k;
                return (
                  <li key={i}>
                    <button
                      type='button'
                      aria-pressed={struck.has(i)}
                      onClick={() => toggle(i)}
                    >
                      <span className='gtp-hits-mark' aria-hidden='true' />
                      <span className='gtp-hits-text'>
                        <Inline nodes={item} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ---------- the globe ---------- */

/* The figure's own languages: the story's title as each prints it, shown
   one at a time over a city that speaks it. The titles are what the figure
   depicts, as a picture's words are, so they stay as written in every
   locale; the cities' names are the page's own strings, from gt-next. */
type Sample = LatLon & {
  code: string;
  name: string;
  dir: 'ltr' | 'rtl';
  city: string;
  text: string;
};

const sample = (
  code: string,
  city: string,
  [lat, lon]: [number, number],
  text: string
): Sample => ({
  code,
  name: getLocaleDisplayName(code),
  dir: getLocaleDirection(code),
  city,
  lat,
  lon,
  text,
});

const SAMPLES: readonly Sample[] = [
  sample(
    'en',
    msg('San Francisco'),
    [HOME.lat, HOME.lon],
    'Designing docs for humans'
  ),
  sample(
    'es',
    msg('Mexico City'),
    [19.4326, -99.1332],
    'Diseñar documentación para personas'
  ),
  sample('zh', msg('Beijing'), [39.9042, 116.4074], '为人设计文档'),
  sample(
    'de',
    msg('Berlin'),
    [52.52, 13.405],
    'Dokumentation für Menschen gestalten'
  ),
  sample(
    'hi',
    msg('New Delhi'),
    [28.6139, 77.209],
    'इंसानों के लिए दस्तावेज़ डिज़ाइन करना'
  ),
  sample(
    'pt',
    msg('São Paulo'),
    [-23.5505, -46.6333],
    'Projetar documentação para pessoas'
  ),
  sample('ar', msg('Cairo'), [30.0444, 31.2357], 'تصميم التوثيق للبشر'),
  sample('ko', msg('Seoul'), [37.5665, 126.978], '사람을 위한 문서 디자인'),
  sample('ja', msg('Tokyo'), [35.6762, 139.6503], '人のためのドキュメント設計'),
];

export function GlobeDemo() {
  const t = useGT();
  const m = useMessages();
  const [code, setCode] = useState('en');
  const lang = SAMPLES.find((l) => l.code === code) ?? SAMPLES[0]!;
  return (
    <div className='gtp-globe-demo'>
      <Globe place={lang} className='gtp-globe-demo-globe' />
      <div className='gtp-globe-demo-text'>
        <p className='gtp-globe-demo-title' lang={lang.code} dir={lang.dir}>
          {lang.text}
        </p>
        <p className='gtp-globe-demo-meta'>
          {m(lang.city)} · {dmsPair(lang)}
        </p>
      </div>
      <StopSlider
        stops={SAMPLES.map((l) => ({
          value: l.code,
          label: l.name,
          lang: l.code,
        }))}
        value={code}
        onChange={setCode}
        label={t`Language`}
        tone='stage'
      />
    </div>
  );
}

/* ---------- dark and light ---------- */

export function ThemeWipe({
  dark,
  light,
  alt,
}: {
  dark: string;
  light: string;
  alt: string;
}) {
  const t = useGT();
  const [at, setAt] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const move = (clientX: number) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setAt(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={box}
      className='gtp-wipe'
      style={{ '--at': `${at}%` } as CSSProperties}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => {
        dragging.current = false;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the blog's own files */}
      <img src={dark} alt={alt} draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element -- the blog's own files */}
      <img
        className='gtp-wipe-light'
        src={light}
        alt=''
        aria-hidden='true'
        draggable={false}
      />
      <span className='gtp-wipe-handle' aria-hidden='true' />
      <span className='gtp-wipe-tag' data-side='dark'>
        Dark
      </span>
      <span className='gtp-wipe-tag' data-side='light'>
        Light
      </span>
      <input
        className='gtp-wipe-input'
        type='range'
        min={0}
        max={100}
        value={Math.round(at)}
        aria-label={t`Wipe between the dark and light pictures`}
        onChange={(e) => setAt(Number(e.currentTarget.value))}
      />
    </div>
  );
}

/* ---------- Euclid's first definitions, city by city ---------- */

/** The order the switch offers them: by the year each was made. */
const VERSIONS: readonly (Version & { key: string })[] = EDITIONS.map((v) => ({
  ...v,
  key: v.lang,
}));

/** A version as the figure names it: its language, a period, then its maker, city and year. 'Chinese. Ricci and Xu, Beijing, 1607' */
function titleOf(v: Version): string {
  const [language = v.language, maker] = v.language.split(/,\s*/);
  return `${language}. ${maker ? `${maker}, ` : ''}${v.city}, ${v.year}`;
}

/** A version's definitions, each numbered as its edition numbers them; as a sizer, unseen and unheard, holding the box's height. */
function VersionLines({
  version,
  className,
}: {
  version: Version;
  className?: string;
}) {
  return (
    <ol
      className={['gtp-version-lines', className].filter(Boolean).join(' ')}
      lang={version.lang}
      dir={getLocaleDirection(version.lang)}
      aria-hidden={className ? true : undefined}
    >
      {version.lines.map((line) => (
        <li key={line.n + line.text} className='gtp-version-line'>
          {line.n ? <span className='gtp-version-n'>{line.n}</span> : null}
          <span className='gtp-version-text'>{line.text}</span>
        </li>
      ))}
    </ol>
  );
}

/** How long each version stands before the next, while the reader leaves the switch alone; the turn below is part of it. */
const DWELL = 6000;

/** The globe's turn from one city to the next: slow, setting off and landing gently. */
const TURN = { ms: 3500, curve: easeInOut };

/* One version at a time: the globe turns to the city it was made in, the
   version's name and its coordinates change under it, and its eight
   definitions replace the last version's with a slow fade, each numbered
   as its edition numbers them. Every version is laid out, unseen, in the
   same place, so the box is always as tall as the longest and the switch
   never moves under the pointer from one script to the next. The first
   time it is shown it comes in part by part (plates.css). It steps through
   the versions on its own while it is shown, until the reader picks one
   from the switch or a dot. */
export function VersionsDemo() {
  const t = useGT();
  const [chosen, setChosen] = useState(0);
  const [held, setHeld] = useState(false);
  // null until mounted, so the figure is whole without script; false until it is first shown, then true
  const [shown, setShown] = useState<boolean | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const version = VERSIONS[chosen] ?? VERSIONS[0]!;

  const show = (i: number) => {
    setChosen(i);
  };
  // the reader's own choice, from the switch or a dot, stops the clock
  const pick = (i: number) => {
    setHeld(true);
    show(i);
  };

  // shown: on the book's stage when the stage turns to it, in a page when it scrolls well into view
  useMountEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    setShown(false);
    const item = el.closest<HTMLElement>('.gtp-print-stage-item');
    if (item) {
      const check = () => {
        if (item.dataset.shown === 'true') setShown(true);
      };
      const watch = new MutationObserver(check);
      watch.observe(item, {
        attributes: true,
        attributeFilter: ['data-shown'],
      });
      check();
      return () => watch.disconnect();
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setShown(true);
      },
      { rootMargin: '0px 0px -25% 0px' }
    );
    seen.observe(el);
    return () => seen.disconnect();
  });

  // the clock: each version stands a few seconds once shown, then the next, until the reader picks one
  useMountEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const item = el.closest<HTMLElement>('.gtp-print-stage-item');
    let visible = false;
    let since = 0;
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
    });
    observer.observe(el);
    const timer = window.setInterval(() => {
      const onScreen =
        visible &&
        el.dataset.shown === 'true' &&
        (!item || item.dataset.shown === 'true');
      if (!onScreen || el.dataset.held === 'true') {
        since = 0;
        return;
      }
      const now = performance.now();
      if (!since) since = now;
      else if (now - since >= DWELL) {
        since = now;
        show((Number(el.dataset.chosen ?? 0) + 1) % VERSIONS.length);
      }
    }, 250);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  });

  return (
    <div
      ref={root}
      className='gtp-versions'
      data-chosen={chosen}
      data-held={held}
      data-shown={shown ?? undefined}
    >
      <div className='gtp-versions-map'>
        <Globe
          place={version}
          cell={1}
          tilt={0}
          graticule
          label={false}
          turn={TURN}
          className='gtp-versions-globe'
        >
          {/* each city's dot chooses the version made there */}
          {VERSIONS.map((v, i) => (
            <button
              key={v.key}
              type='button'
              className='gtp-globe-mark'
              data-lat={v.lat}
              data-lon={v.lon}
              data-on={i === chosen}
              aria-pressed={i === chosen}
              aria-label={titleOf(v)}
              onClick={() => pick(i)}
            />
          ))}
        </Globe>
        <p className='gtp-version-meta'>{titleOf(version)}</p>
        <p
          className='gtp-versions-coords'
          aria-label={`${version.city}: ${dms(version.lat, 'lat')}, ${dms(version.lon, 'lon')}`}
        >
          <span>{dms(version.lat, 'lat')}</span>
          <span>{dms(version.lon, 'lon')}</span>
        </p>
      </div>
      <div className='gtp-versions-reader'>
        <StopSlider
          stops={VERSIONS.map((v) => ({
            value: v.key,
            label: NATIVE[v.key] ?? v.language,
            lang: v.lang,
          }))}
          value={version.key}
          onChange={(key) =>
            pick(
              Math.max(
                0,
                VERSIONS.findIndex((v) => v.key === key)
              )
            )
          }
          label={t`Version`}
        />
        <div className='gtp-version-stack'>
          {VERSIONS.map((v) => (
            <VersionLines
              key={v.key}
              version={v}
              className='gtp-version-sizer'
            />
          ))}
          <VersionLines key={version.key} version={version} />
        </div>
      </div>
    </div>
  );
}
