'use client';

import Link from 'next/link';
import type { ReactNode, RefObject } from 'react';
import { useRef, useState } from 'react';

import BrandFilm from '@/app/brand/BrandFilm';
import type { BookFact } from '@/components/viewer/BookView';
import { BookHead } from '@/components/viewer/BookView';
import { Icon } from '@/components/viewer/icons';
import { Seg } from '@/components/viewer/Seg';
import { Sheet } from '@/components/viewer/Sheet';
import { usePtShell } from '@/components/viewer/shell-context';
import { useReadLine } from '@/components/viewer/useReadLine';
import { ViewerShell } from '@/components/viewer/ViewerShell';
import { cn } from '@/lib/cn';
import { AUTHOR } from '@/lib/credit';
import { PAGE_NAMES } from '@/lib/page-names';
import type { PageUpdated } from '@/lib/page-updated';
import type { ShellMode } from '@/lib/shell-data';
import { pad2 } from '@/lib/shell-data';

import PairViewer from './PairViewer';
import type { TranscreateRoute } from './sections';
import {
  ANTHROPIC_ROW,
  AUTHOR_ROW,
  CREDITS_ROW,
  DATABRICKS_ROW,
  FILM_ROW,
  GRID_ROW,
  OPENAI_ROW,
  RAMP_ROW,
  ROUTE_PAGE,
  ROUTE_PATH,
  transcreateSections,
  videoRow,
} from './sections';
import type { Lab } from './videos';
import {
  ANTHROPIC,
  DATABRICKS,
  DATABRICKS_GRID,
  DATABRICKS_OWNER,
  DATABRICKS_TRANSLATIONS,
  FEATURED,
  FILM,
  GRID,
  LABS,
  labTranslations,
  MEDIA,
  OPENAI,
  OWNERS,
  PANEL_WIDTH,
  pairPath,
  RAMP,
  RAMP_GRID,
  RAMP_VERSIONS,
  VIDEO_COUNT,
  VIDEOS,
} from './videos';

import '../graphics/graphics.css';
import './transcreate.css';

const MODES: readonly ShellMode[] = ['book'];

/** One way to show a video: its file stem, its pixel size and where each language sits. */
type View = {
  key: string;
  label: string;
  file: string;
  width: number;
  height: number;
  /** where each language sits, the meta line's first words and the option's tooltip */
  layout: string;
  /** a frame taller than it is wide for its column, drawn narrower so it fits the window */
  narrow?: true;
};

/** One row: a video with the ways it can be shown. */
type Entry = {
  id: string;
  n: string;
  title: string;
  /** the label under the title */
  line: string;
  /** what a screen reader calls the video */
  name: string;
  views: readonly View[];
  seconds: number;
  /** true for a copy with the original's sound, which starts muted */
  sound: boolean;
  /** the slug of the film's packed pair (PAIR_FILMS), which opens in the compare viewer */
  pair?: string;
};

const RANGE = `Videos 01 to ${pad2(VIDEOS.length)}`;
const RAMP_RANGE = `Versions 01 to ${pad2(RAMP_VERSIONS.length)}`;

const FILM_ENTRY: Entry = {
  id: FILM_ROW,
  n: '01',
  title: FILM.name,
  line: 'A draft. Each launch clip plays in English, then turns to Japanese.',
  name: 'the Transcreate film',
  views: [{ key: 'film', label: 'Film', file: FILM.file, width: FILM.width, height: FILM.height, layout: 'English, then Japanese' }],
  seconds: FILM.seconds,
  sound: true,
};

const GRID_ENTRY: Entry = {
  id: GRID_ROW,
  n: '01',
  title: 'Eight videos in English and Japanese',
  line: 'Each cell holds one product video, labelled with its name.',
  name: 'the grid of all eight videos',
  views: [
    { key: 'side', label: 'Side by side', file: GRID.side.file, width: GRID.side.width, height: GRID.side.height, layout: 'English left, Japanese right in each cell' },
    { key: 'columns', label: 'Columns', file: GRID.columns.file, width: GRID.columns.width, height: GRID.columns.height, layout: 'English on top, Japanese below in each column' },
  ],
  seconds: GRID.seconds,
  sound: false,
};

const VIDEO_ENTRIES: readonly Entry[] = VIDEOS.map((video, i) => ({
  id: videoRow(video.slug),
  n: pad2(i + 1),
  title: video.name,
  line: 'English to Japanese',
  name: `the ${video.name} video`,
  views: [
    { key: 'side', label: 'Side by side', file: `${video.slug}-side`, width: 2 * PANEL_WIDTH, height: video.panelHeight, layout: 'English left, Japanese right' },
    { key: 'stacked', label: 'Stacked', file: `${video.slug}-stacked`, width: PANEL_WIDTH, height: 2 * video.panelHeight, layout: 'English on top, Japanese below', narrow: true },
  ],
  seconds: video.seconds,
  sound: true,
  pair: video.slug,
}));

const DATABRICKS_GRID_ENTRY: Entry = {
  id: DATABRICKS_ROW,
  n: '',
  title: 'Four Databricks videos in English and Japanese',
  line: 'Each column holds one video, the English original over the Japanese version.',
  name: 'the grid of the four Databricks videos',
  views: [
    {
      key: 'columns',
      label: 'Columns',
      file: DATABRICKS_GRID.file,
      width: DATABRICKS_GRID.width,
      height: DATABRICKS_GRID.height,
      layout: 'English on top, Japanese below in each column',
    },
  ],
  seconds: DATABRICKS_GRID.seconds,
  sound: false,
};

/** Each Databricks translation under the original or alone, with the original's sound. */
const DATABRICKS_ENTRIES: readonly Entry[] = DATABRICKS_TRANSLATIONS.map((t, i) => ({
  id: videoRow(t.slug),
  n: pad2(i + 1),
  title: t.title,
  line: `Databricks, English to ${t.language}`,
  name: `the Databricks ${t.video.name} video in ${t.language}`,
  views: [
    { key: 'stacked', label: 'Stacked', file: t.stacked, width: PANEL_WIDTH, height: 1440, layout: `English on top, ${t.language} below`, narrow: true },
    { key: t.key, label: t.language, file: t.file, width: PANEL_WIDTH, height: 720, layout: t.language },
  ],
  seconds: t.video.seconds,
  sound: true,
  pair: t.slug,
}));

const DATABRICKS_RANGE = `Translations 01 to ${pad2(DATABRICKS_ENTRIES.length)}`;

const RAMP_GRID_ENTRY: Entry = {
  id: RAMP_ROW,
  n: '',
  title: 'Ramp Procurement in English, Spanish and Japanese',
  line: 'The columns hold the English original, the Spanish version and the Japanese version.',
  name: 'the Ramp Procurement video in three languages',
  views: [
    {
      key: 'columns',
      label: 'Columns',
      file: RAMP_GRID.file,
      width: RAMP_GRID.width,
      height: RAMP_GRID.height,
      layout: 'English, Spanish and Japanese from left to right',
    },
  ],
  seconds: RAMP.seconds,
  sound: false,
};

/** The original alone, then each translation under the original or alone. */
const RAMP_ENTRIES: readonly Entry[] = RAMP_VERSIONS.map((version, i) => {
  const file = `${RAMP.slug}-${version.key}`;
  const alone: View = { key: version.key, label: version.language, file, width: RAMP.panel, height: RAMP.panel, layout: version.language };
  return {
    id: videoRow(file),
    n: pad2(i + 1),
    title: version.language,
    line: version.translation ? `Ramp Procurement, English to ${version.language}` : 'Ramp Procurement, the original',
    name: `the Ramp Procurement video in ${version.language}`,
    views: version.translation
      ? [
          {
            key: 'stacked',
            label: 'Stacked',
            file: `${file}-stacked`,
            width: RAMP.panel,
            height: 2 * RAMP.panel,
            layout: `English on top, ${version.language} below`,
            narrow: true,
          },
          alone,
        ]
      : [alone],
    seconds: RAMP.seconds,
    sound: false,
    pair: version.translation ? file : undefined,
  };
});

/** A lab's translations: each under the original or alone, with the original's sound. */
function labEntries(lab: Lab): readonly Entry[] {
  return labTranslations(lab).map((t, i) => ({
    id: videoRow(t.slug),
    n: pad2(i + 1),
    title: `${t.video.name}, ${t.language}`,
    line: `${lab.owner}, English to ${t.language}`,
    name: `the ${lab.owner} ${t.video.name} video in ${t.language}`,
    views: [
      { key: 'stacked', label: 'Stacked', file: `${t.slug}-stacked`, width: PANEL_WIDTH, height: 1440, layout: `English on top, ${t.language} below`, narrow: true },
      { key: t.key, label: t.language, file: t.slug, width: PANEL_WIDTH, height: 720, layout: t.language },
    ],
    seconds: t.video.seconds,
    sound: true,
    pair: t.slug,
  }));
}

const OPENAI_ENTRIES = labEntries(OPENAI);
const ANTHROPIC_ENTRIES = labEntries(ANTHROPIC);

/** The shortest and longest video of a lab, as a head's length fact. */
function labLength(lab: Lab): string {
  const seconds = lab.videos.map((video) => video.seconds);
  return `${Math.min(...seconds)} to ${Math.max(...seconds)} s each`;
}

/** The originals whose title and address are recorded: the eight's linked ones and every OpenAI and Anthropic video. */
const LINKED_ORIGINALS = VIDEOS.filter((video) => video.source).length + LABS.reduce((sum, lab) => sum + lab.videos.length, 0);

/** What each page's head says: its lead and its three facts. */
const HEAD: Readonly<Record<TranscreateRoute, { lead: string; facts: readonly [BookFact, BookFact, BookFact] }>> = {
  overview: {
    lead: 'Transcreate replaces the on-screen text of a product video with its translation. The new text follows every cut, animation and effect of the original.',
    facts: [
      { icon: 'film', key: 'Videos', value: VIDEO_COUNT },
      { icon: 'language', key: 'Languages', value: 'English, Japanese, Spanish, Chinese' },
      { icon: 'duration', key: 'Length', value: '15 to 125 s' },
    ],
  },
  videos: {
    lead: 'Each of the eight product videos plays from English to Japanese with its original sound.',
    facts: [
      { icon: 'film', key: 'Videos', value: VIDEOS.length },
      { icon: 'columns', key: 'Layouts', value: 'Side by side or stacked' },
      { icon: 'duration', key: 'Length', value: '29 to 30 s each' },
    ],
  },
  databricks: {
    lead: 'Four Databricks videos play from English to Japanese with their original sound, and the Databricks video also plays in Chinese.',
    facts: [
      { icon: 'film', key: 'Videos', value: DATABRICKS.length },
      { icon: 'columns', key: 'Layouts', value: 'Stacked or alone' },
      { icon: 'duration', key: 'Length', value: '80 to 125 s each' },
    ],
  },
  ramp: {
    lead: 'One Ramp video plays from English to Spanish and Japanese with no sound.',
    facts: [
      { icon: 'film', key: 'Versions', value: RAMP_VERSIONS.length },
      { icon: 'columns', key: 'Layouts', value: 'Stacked or alone' },
      { icon: 'duration', key: 'Length', value: `${RAMP.seconds} s` },
    ],
  },
  openai: {
    lead: 'Three OpenAI launch videos play from English to Japanese and Spanish with their original sound.',
    facts: [
      { icon: 'film', key: 'Translations', value: OPENAI_ENTRIES.length },
      { icon: 'language', key: 'Languages', value: 'Japanese, Spanish' },
      { icon: 'duration', key: 'Length', value: labLength(OPENAI) },
    ],
  },
  anthropic: {
    lead: 'Two Anthropic launch videos play from English to Japanese with their original sound.',
    facts: [
      { icon: 'film', key: 'Translations', value: ANTHROPIC_ENTRIES.length },
      { icon: 'language', key: 'Languages', value: 'Japanese' },
      { icon: 'duration', key: 'Length', value: labLength(ANTHROPIC) },
    ],
  },
  credits: {
    lead: 'Each original video belongs to its company. The eight product videos show 29 to 30 seconds of their originals.',
    facts: [
      { icon: 'film', key: 'Videos', value: VIDEO_COUNT },
      { icon: 'people', key: 'Companies', value: OWNERS.length },
      { icon: 'link', key: 'Linked originals', value: LINKED_ORIGINALS },
    ],
  },
};

/**
 * The meta line under a frame: where each language sits, the pixel size,
 * the running time and the sound. Every item but the first holds together
 * with no-break spaces, and each separator follows one, so a wrapped line
 * breaks between items and never starts with the dot.
 */
function metaLine(view: View, entry: Entry): string {
  const items = [`${view.width} by ${view.height}`, `${entry.seconds} s`, entry.sound ? 'starts muted' : 'no sound'];
  return [view.layout, ...items.map((item) => item.replaceAll(' ', ' '))].join(' · ');
}

/**
 * A row's video with the switch between its views above it, as the
 * language toggle sits above a film on /motion: the frame below changes
 * size with the view, and the switch keeps its place. The chosen view's
 * copy plays in BrandFilm, remounted per view so the poster and the play
 * button come back; a switch while it plays starts the new view at once.
 * A copy with sound starts muted, and a switch carries the reader's sound
 * state to the next view: the keyed wrapper's ref sets it before
 * BrandFilm's mount effect can start the video.
 */
function VideoFigure({ entry }: { entry: Entry }) {
  const first = entry.views[0];
  const [key, setKey] = useState(first?.key ?? '');
  const [autoStart, setAutoStart] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const muted = useRef(true);
  const startMuted = useRef((el: HTMLDivElement | null) => {
    const video = el?.querySelector('video');
    if (video) video.muted = muted.current;
  }).current;
  const view = entry.views.find((v) => v.key === key) ?? first;
  if (!view) return null;

  const choose = (next: string) => {
    if (next === key) return;
    const video = figureRef.current?.querySelector('video');
    setAutoStart(Boolean(video && !video.paused && !video.ended));
    if (video) muted.current = video.muted;
    setKey(next);
  };

  return (
    <>
      {entry.views.length > 1 || entry.pair ? (
        <div className='tc-tools'>
          {entry.views.length > 1 ? (
            <Seg
              className='tc-seg'
              label={`Layout of ${entry.name}`}
              options={entry.views.map((v) => ({ value: v.key, label: v.label, title: v.layout }))}
              value={view.key}
              onChange={choose}
            />
          ) : null}
          {entry.pair ? (
            <Link className='pt-ib tc-compare' href={pairPath(entry.pair)} title={`Open ${entry.title} in the compare viewer`}>
              <Icon name='compare' />
              <span className='pt-lb'>Compare</span>
            </Link>
          ) : null}
        </div>
      ) : null}
      <figure
        ref={figureRef}
        className={cn('tc-film', view.narrow && 'is-narrow')}
        style={{ '--tc-ratio': `${view.width} / ${view.height}` }}
      >
        <div key={view.key} ref={entry.sound ? startMuted : undefined}>
          <BrandFilm autoStart={autoStart} name={entry.name} poster={`${MEDIA}/${view.file}.jpg`} src={`${MEDIA}/${view.file}.mp4`} />
        </div>
      </figure>
      <p className='gx-line'>{metaLine(view, entry)}</p>
    </>
  );
}

/** The credits: each product's original, linked where its title and address are recorded. */
function Credits() {
  return (
    <dl className='tc-credits'>
      {FEATURED.filter((film) => !film.clip).map((film) => (
        <div key={film.slug}>
          <dt>{film.name}</dt>
          <dd>The original video belongs to {film.owner}.</dd>
        </div>
      ))}
      {DATABRICKS.map((video) => (
        <div key={video.slug}>
          <dt>{video.name}</dt>
          <dd>The original video belongs to {DATABRICKS_OWNER}.</dd>
        </div>
      ))}
      {LABS.flatMap((lab) =>
        lab.videos.map((video) => (
          <div key={video.slug}>
            <dt>{video.name}</dt>
            <dd>
              The original is &ldquo;
              <a href={video.source.url} rel='noreferrer' target='_blank'>
                {video.source.title}
              </a>
              &rdquo; by {lab.owner}.
            </dd>
          </div>
        ))
      )}
      <div key={RAMP.slug}>
        <dt>{RAMP.name}</dt>
        <dd>The original video belongs to {RAMP.owner}.</dd>
      </div>
      {VIDEOS.map((video) => (
        <div key={video.slug}>
          <dt>{video.name}</dt>
          <dd>
            {video.source ? (
              <>
                The original is &ldquo;
                <a href={video.source.url} rel='noreferrer' target='_blank'>
                  {video.source.title}
                </a>
                &rdquo; by {video.owner}.
              </>
            ) : (
              <>The original video belongs to {video.owner}.</>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The methods Kevin Liu devised for Transcreate, each with one sentence, in the order a video meets them. */
const METHODS: readonly { name: string; text: string }[] = [
  { name: 'Scene loop', text: 'Each scene gets one agent worker, and a second model that sees only the source and the output names the most visible difference.' },
  { name: 'Measured end', text: 'A scene ends only when two critic answers in a row name no difference that holds it and no measured check holds the scene.' },
  { name: 'End by kind', text: 'A minor critic answer ends a scene only when it concerns font or colour.' },
  { name: 'Flicker measure', text: "A claim of flicker holds only where the output changes beyond the source's own motion, read as optical flow." },
  { name: 'Letters check', text: 'Every frame of the output is read, and no frame may show a letter of the source text.' },
  { name: 'Wording ledger', text: 'One wording and one look of each text hold for the whole video, so every scene draws the text the same way.' },
  { name: 'Weight search', text: "The source's words are drawn back at each weight, and the weight whose strokes match the source is kept." },
  { name: 'Seams', text: 'A line that crosses a scene cut is drawn in order across the cut, and a check confirms that both sides agree.' },
  { name: 'Zoom record', text: 'A zoom that spans two scenes is measured once, and both scenes draw from that one record.' },
  { name: 'Filmed text', text: "The plan names each line as made by the video's makers, staged for the shot, or filmed in the real world. By default every text a viewer can read is translated, and a run option keeps filmed text as it was filmed." },
  { name: 'Fit ladder', text: 'A longer translation takes a shorter wording, then free room, then a size change no viewer notices, and never narrowed letters.' },
  { name: 'Layering', text: "What covers what at a text's place is measured, so what stood in front of the text stays in front." },
  { name: 'Images', text: 'An image that cannot be read natively is converted, and every pixel the work did not change keeps its source value.' },
];

/** Each of the author's methods with its sentence. */
function Methods() {
  return (
    <dl className='tc-credits'>
      {METHODS.map((method) => (
        <div key={method.name}>
          <dt>{method.name}</dt>
          <dd>{method.text}</dd>
        </div>
      ))}
    </dl>
  );
}

type RowProps = { id: string; n: string; active: string; children: ReactNode };

function Row({ id, n, active, children }: RowProps) {
  const on = id === active;
  return (
    <article id={id} className={cn('gx-row', on && 'is-active')} data-id={id} aria-current={on ? 'true' : undefined}>
      <div className='gx-n'>
        <b>{n}</b>
      </div>
      <div className='gx-body'>{children}</div>
    </article>
  );
}

function VideoRow({ entry, active }: { entry: Entry; active: string }) {
  return (
    <Row id={entry.id} n={entry.n} active={active}>
      <h3>{entry.title}</h3>
      <p>{entry.line}</p>
      <VideoFigure entry={entry} />
    </Row>
  );
}

/**
 * A featured film's row: its number, name and line, then the compare
 * viewer across the whole column, gutter included, so the film gets the
 * widest frame the book has.
 */
function FeatureRow({ film, n, active }: { film: (typeof FEATURED)[number]; n: number; active: string }) {
  const on = active === film.slug;
  return (
    <article id={film.slug} className={cn('gx-row', on && 'is-active')} data-id={film.slug} aria-current={on ? 'true' : undefined}>
      <div className='gx-n'>
        <b>{pad2(n)}</b>
      </div>
      <div className='gx-body'>
        <h3>{film.name}</h3>
        <p>{film.sound === 'dub' ? `English to ${film.language}, with a ${film.language} dub` : `English to ${film.language}, with the original music`}</p>
      </div>
      <PairViewer film={film} className='tc-feature-film' />
    </article>
  );
}

type PartProps = { index: number; id: string; label: string; fact: string; lead: string; children: ReactNode };

/** One section: its divider (`Section n`, one fact, the h2 and its lead), then its rows. */
function Part({ index, id, label, fact, lead, children }: PartProps) {
  return (
    <section className='pt-book-part gx-cat' aria-labelledby={`${id}-h`}>
      <div className='gx-sec pt-book-sec'>
        <small>
          <span>Section {index}</span>
          <span>{fact}</span>
        </small>
        <div>
          <h2 id={`${id}-h`}>{label}</h2>
          <p>{lead}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

type TranscreateBookProps = {
  route: TranscreateRoute;
  /** the flow sheet's scroll region */
  sheetRef: RefObject<HTMLDivElement | null>;
  /** receives the row jump, for a re-click on the active row in the list */
  jumpRef: RefObject<(id: string) => void>;
  /** the active row, read by the shell's onSelect outside this component */
  activeOut: RefObject<string>;
  /** the head's Updated row: the route's entry in src/lib/updated.ts */
  updated: PageUpdated;
};

/**
 * One Transcreate page read top to bottom inside the flow sheet, in the
 * graphics book's row grammar: the head, then the page's sections under
 * their dividers. The overview holds the six featured films (PairViewer) newest first, the film, the grid of all eight and a contents
 * list of the seven pages, the videos page each video, the Databricks page
 * its grid and each of its videos, the Ramp page its grid and each of its
 * versions, the OpenAI and Anthropic pages each translation, and the credits page the originals and the author's methods. The reading state is the shared read line
 * (useReadLine), with /motion's instant jumps: the row under the line is
 * selected through the shell, and a selection from anywhere else jumps the
 * sheet to its row.
 */
function TranscreateBook({ route, sheetRef, jumpRef, activeOut, updated }: TranscreateBookProps) {
  const { active, select } = usePtShell();
  activeOut.current = active;

  /* a page's own row (Videos on the videos page) has no row of its own: it returns the sheet to the head */
  const { jump, onContents } = useReadLine({ rootRef: sheetRef, selector: '.gx-row', active, select, topWhenMissing: true });
  jumpRef.current = jump;

  const head = HEAD[route];
  const book = ROUTE_PAGE[route];
  const title = PAGE_NAMES[book].name;

  return (
    <div className='gx-book pt-book-col'>
      <BookHead
        skill='gt-films'
        title={title}
        lead={head.lead}
        updated={updated}
        facts={head.facts}
        note={
          route === 'credits' ? (
            `${AUTHOR} designed and built Transcreate and devised the methods it runs on.`
          ) : (
            <p>
              {AUTHOR} designed and built Transcreate. <Link href={`${ROUTE_PATH.credits}#${AUTHOR_ROW}`}>The credits</Link> list the methods he devised.
            </p>
          )
        }
        contents={
          route === 'overview' ? (
            <nav className='gx-toc pt-book-toc' aria-label='Contents'>
              {FEATURED.map((film) => (
                <a key={film.slug} href={`#${film.slug}`} onClick={(e) => onContents(e, film.slug)}>
                  <span>{film.name}</span>
                  <small>{`${film.seconds} s`}</small>
                </a>
              ))}
              <a href={`#${FILM_ROW}`} onClick={(e) => onContents(e, FILM_ROW)}>
                <span>{FILM.name}</span>
                <small>{`${FILM.seconds} s`}</small>
              </a>
              <a href={`#${GRID_ROW}`} onClick={(e) => onContents(e, GRID_ROW)}>
                <span>All eight videos</span>
                <small>8 videos</small>
              </a>
              <Link href={ROUTE_PATH.databricks}>
                <span>Databricks</span>
                <small>{`${DATABRICKS.length} videos`}</small>
              </Link>
              <Link href={ROUTE_PATH.openai}>
                <span>OpenAI</span>
                <small>{`${OPENAI_ENTRIES.length} translations`}</small>
              </Link>
              <Link href={ROUTE_PATH.anthropic}>
                <span>Anthropic</span>
                <small>{`${ANTHROPIC_ENTRIES.length} translations`}</small>
              </Link>
              <Link href={ROUTE_PATH.ramp}>
                <span>Ramp</span>
                <small>{`${RAMP_VERSIONS.length} versions`}</small>
              </Link>
              <Link href={ROUTE_PATH.videos}>
                <span>The October videos</span>
                <small>{RANGE}</small>
              </Link>
              <Link href={ROUTE_PATH.credits}>
                <span>Credits</span>
                <small>{`${VIDEO_COUNT} originals`}</small>
              </Link>
            </nav>
          ) : undefined
        }
      />

      {route === 'overview' ? (
        <>
          <Part
            index={1}
            id='transcreate-featured'
            label='Featured films'
            fact={`${FEATURED.length} films`}
            lead='Each film plays beside its translation, and a film with speech has a dub in the language of its translation.'
          >
            {FEATURED.map((film, i) => (
              <FeatureRow key={film.slug} film={film} n={i + 1} active={active} />
            ))}
          </Part>
          <Part index={2} id='transcreate-film' label='The film' fact='Draft' lead='The film shows Transcreate on the launch films, one clip after another.'>
            <VideoRow entry={FILM_ENTRY} active={active} />
          </Part>
          <Part index={3} id='transcreate-all' label='All eight videos' fact='8 videos' lead='The eight videos play at once in one frame.'>
            <VideoRow entry={GRID_ENTRY} active={active} />
          </Part>
        </>
      ) : null}

      {route === 'videos' ? (
        <Part index={1} id='transcreate-each' label='Each video' fact={RANGE} lead='Each video starts muted, and its controls turn the sound on.'>
          {VIDEO_ENTRIES.map((entry) => (
            <VideoRow key={entry.id} entry={entry} active={active} />
          ))}
        </Part>
      ) : null}

      {route === 'databricks' ? (
        <>
          <Part index={1} id='transcreate-databricks-all' label='All four videos' fact={`${DATABRICKS.length} videos`} lead='The four videos play at once in one frame.'>
            <VideoRow entry={DATABRICKS_GRID_ENTRY} active={active} />
          </Part>
          <Part index={2} id='transcreate-databricks-each' label='Each translation' fact={DATABRICKS_RANGE} lead='Each translation plays under the original or alone, starts muted, and its controls turn the sound on.'>
            {DATABRICKS_ENTRIES.map((entry) => (
              <VideoRow key={entry.id} entry={entry} active={active} />
            ))}
          </Part>
        </>
      ) : null}

      {route === 'ramp' ? (
        <>
          <Part
            index={1}
            id='transcreate-ramp-all'
            label='All three versions'
            fact={`${RAMP_VERSIONS.length} versions`}
            lead='The English original and its two translations play at once in one frame.'
          >
            <VideoRow entry={RAMP_GRID_ENTRY} active={active} />
          </Part>
          <Part
            index={2}
            id='transcreate-ramp-each'
            label='Each version'
            fact={RAMP_RANGE}
            lead='The original plays alone, and each translation plays under the original or alone.'
          >
            {RAMP_ENTRIES.map((entry) => (
              <VideoRow key={entry.id} entry={entry} active={active} />
            ))}
          </Part>
        </>
      ) : null}

      {route === 'openai' ? (
        <Part
          index={1}
          id='transcreate-openai-each'
          label='Each translation'
          fact={`${OPENAI_ENTRIES.length} translations`}
          lead='Each translation plays under the original or alone, starts muted, and its controls turn the sound on.'
        >
          {OPENAI_ENTRIES.map((entry) => (
            <VideoRow key={entry.id} entry={entry} active={active} />
          ))}
        </Part>
      ) : null}

      {route === 'anthropic' ? (
        <Part
          index={1}
          id='transcreate-anthropic-each'
          label='Each translation'
          fact={`${ANTHROPIC_ENTRIES.length} translations`}
          lead='Each translation plays under the original or alone, starts muted, and its controls turn the sound on.'
        >
          {ANTHROPIC_ENTRIES.map((entry) => (
            <VideoRow key={entry.id} entry={entry} active={active} />
          ))}
        </Part>
      ) : null}

      {route === 'credits' ? (
        <>
          <Part
            index={1}
            id='transcreate-originals'
            label='Original videos'
            fact={`${VIDEO_COUNT} originals`}
            lead={`${LINKED_ORIGINALS} originals have a recorded title and address, and each title links to it.`}
          >
            <Row id={CREDITS_ROW} n='' active={active}>
              <h3>Sources</h3>
              <Credits />
            </Row>
          </Part>
          <Part
            index={2}
            id='transcreate-author'
            label='Author'
            fact={`${METHODS.length} methods`}
            lead={`${AUTHOR} designed and built Transcreate, and each method below is his.`}
          >
            <Row id={AUTHOR_ROW} n='' active={active}>
              <h3>{AUTHOR}</h3>
              <Methods />
            </Row>
          </Part>
        </>
      ) : null}
    </div>
  );
}

type TranscreateViewerProps = {
  route: TranscreateRoute;
  /** the route's entry in src/lib/updated.ts, from the server page */
  updated: PageUpdated;
};

/** Each route's sections, built once. */
const SECTIONS: Readonly<Record<TranscreateRoute, ReturnType<typeof transcreateSections>>> = {
  overview: transcreateSections('overview'),
  videos: transcreateSections('videos'),
  databricks: transcreateSections('databricks'),
  ramp: transcreateSections('ramp'),
  openai: transcreateSections('openai'),
  anthropic: transcreateSections('anthropic'),
  credits: transcreateSections('credits'),
};

/** The row each page opens on when the hash names none. */
const FIRST_ROW: Readonly<Record<TranscreateRoute, string>> = {
  overview: FEATURED[0]?.slug ?? FILM_ROW,
  videos: videoRow(VIDEOS[0]?.slug ?? ''),
  databricks: DATABRICKS_ROW,
  ramp: RAMP_ROW,
  openai: OPENAI_ENTRIES[0]?.id ?? OPENAI_ROW,
  anthropic: ANTHROPIC_ENTRIES[0]?.id ?? ANTHROPIC_ROW,
  credits: CREDITS_ROW,
};

/**
 * The Transcreate pages on the viewer shell: their rows open under
 * Knowledge > Transcreate in the list (sections.ts), and each page is ruled
 * rows inside the 1280px flow sheet. Flow keys, so Space and the arrows
 * scroll. The hash names the row in view. Every video waits for its play
 * button, and its poster loads lazily (BrandFilm), so a page fetches no
 * video it does not play.
 */
export default function TranscreateViewer({ route, updated }: TranscreateViewerProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const jumpRef = useRef<(id: string) => void>(() => {});
  const activeOut = useRef(FIRST_ROW[route]);

  return (
    <ViewerShell
      id='transcreate'
      title={PAGE_NAMES.transcreate.name}
      mark='pt'
      count={`${VIDEO_COUNT} videos`}
      sections={SECTIONS[route]}
      active={FIRST_ROW[route]}
      modes={MODES}
      thumb='row'
      surfaces='site'
      keys='flow'
      noun='video'
      onSelect={(id) => {
        /* re-clicking the active row brings it back to the read line */
        if (id === activeOut.current) jumpRef.current(id);
      }}
    >
      <Sheet variant='flow' scrollRef={sheetRef}>
        <TranscreateBook route={route} sheetRef={sheetRef} jumpRef={jumpRef} activeOut={activeOut} updated={updated} />
      </Sheet>
    </ViewerShell>
  );
}
