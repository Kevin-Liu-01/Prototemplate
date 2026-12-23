/* The reader and magazine share one MDX file per story. Atlas keeps
   its own art, including light twins and recordings, under public/atlas.
   Ported from gt-cloud's apps/atlas/src/app/_atlas/content.ts: only where
   the stories are read from differs. */

import fs from 'node:fs';
import path from 'node:path';

import { cache } from 'react';

import { readAtlasCards } from '@generaltranslation/ui/lib/atlas-cards';
import { parseMarkdownInline } from '@generaltranslation/ui/lib/markdown-inline';
import {
  markdownInlineText as plain,
  type MarkdownInline as Inline,
} from '@generaltranslation/ui/lib/markdown-inline-text';

import { HOME, type LatLon } from './coords';
import { DEFAULT_LOCALE, LOCALES, isLocalPath, SITE, storyHref } from './links';
import {
  parseBody,
  splitFrontmatter,
  wordCount,
  type Block,
  type Figure,
  type Frame,
} from './parse';
import {
  AUTHORS,
  HOME_SHEET,
  SHEETS,
  STORIES,
  type LiveKind,
  type Look,
  type MapSheet,
} from './stories';

/* Prototemplate keeps gt-cloud's posts in content/blog and the Atlas
   stories in content/atlas/<locale> (scripts/lint/copies.json mirrors both
   from apps/landing/publications). */
const PUBLICATIONS = path.join(process.cwd(), 'content');
const POSTS = path.join(PUBLICATIONS, 'blog');
const EXCLUSIVES = path.join(PUBLICATIONS, 'atlas', DEFAULT_LOCALE);
const PUBLIC = path.join(process.cwd(), 'public');
/** Where Atlas's files are, on the site and in the public folder. */
const BASE = '/atlas';

export type TocRow = { text: string; level: 0 | 1 };

/** The live demos add examples of nested links under the essay's real headings. */
const DEMO_LINKS: Record<string, string[]> = {
  'drawing-the-eye': ['Icons', 'Separators', 'Type'],
  'a-unique-general-translation-flair': [
    'The table of contents',
    'The sidebar',
  ],
  'a-black-box-and-a-compiler': ['Content', 'Core', 'UI', 'CLI'],
};

function tocRows(blocks: Block[]): TocRow[] {
  return blocks.flatMap((block): TocRow[] => {
    if (block.kind !== 'heading') return [];
    const children = DEMO_LINKS[block.id] ?? [];
    return [
      { text: block.text, level: 0 },
      ...children.map((text): TocRow => ({ text, level: 1 })),
    ];
  });
}

export type PlateFigure = Figure & {
  /** 1-based figure number in the story. */
  n: number;
  live: LiveKind | null;
  toc?: TocRow[];
  /** The light-theme twin of the first frame, when the blog has one. */
  light: string | null;
};

export type Story = {
  bodyLocale: string;
  slug: string;
  n: number;
  title: string;
  /** The title as the frontmatter writes it, with any **bold** or *italics* it marks, for the page's own heading; `title` is its plain text, for the page's name, its metadata and every list. */
  titleInline: Inline[];
  look: Look;
  summary: string;
  date: string;
  authors: string[];
  cover: string;
  words: number;
  minutes: number;
  dateline: LatLon;
  blocks: Block[];
  figures: PlateFigure[];
};

export type StoryCard = Omit<Story, 'blocks' | 'figures'>;

/** A picture's file in the public folder, from the path the page asks for, with or without /atlas. */
export function publicFile(src: string): string {
  const clean = src.split('?')[0] ?? src;
  return path.join(
    PUBLIC,
    clean.startsWith(`${BASE}/`) ? clean : `${BASE}${clean}`
  );
}

/** Where the reader's browser asks for a picture: the posts' under /atlas, as Atlas's own already are. */
function served(src: string): string {
  return src.startsWith('/static/') ? `${BASE}${src}` : src;
}

/** A frame as the browser asks for it, its picture and its video under /atlas. */
function fromSite(frame: Frame): Frame {
  return {
    ...frame,
    src: served(frame.src),
    ...(frame.video ? { video: served(frame.video) } : {}),
  };
}

function exists(src: string): boolean {
  return fs.existsSync(publicFile(src));
}

/** The same file with -light before its extension, if that file exists. */
export function lightTwin(src: string): string | null {
  const clean = src.split('?')[0] ?? src;
  const twin = clean.replace(/(\.[a-z0-9]+)$/i, '-light$1');
  return twin !== clean && exists(twin) ? twin : null;
}

/** A GIF with an MP4 beside it plays as video. */
function videoFor(src: string): string | undefined {
  const clean = src.split('?')[0] ?? src;
  if (!clean.endsWith('.gif')) return undefined;
  const mp4 = clean.replace(/\.gif$/, '.mp4');
  return exists(mp4) ? mp4 : undefined;
}

/** A link to another story stays in Atlas; a link to another page of the site goes to the site. */
const BLOG_POST =
  /generaltranslation\.com\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?blog\/([a-z0-9-]+)\/?(#[^\s)]*)?/;

function relink(href: string): string {
  const m = BLOG_POST.exec(href);
  if (m?.[1] && STORIES.some((s) => s.slug === m[1]))
    return `${storyHref(m[1])}${m[2] ?? ''}`;
  return isLocalPath(href) ? `${SITE}${href}` : href;
}

/** Every link in a run of inline text through `to`, inside bold, italics and other links too. */
function mapLinks(nodes: Inline[], to: (href: string) => string): Inline[] {
  return nodes.map((node) =>
    node.t === 'link'
      ? { ...node, href: to(node.href), c: mapLinks(node.c, to) }
      : node.t === 'strong' || node.t === 'em'
        ? { ...node, c: mapLinks(node.c, to) }
        : node
  );
}

/** A block's links through `to`, wherever its text is: paragraphs, lists, rules, notes, captions and credits. */
function relinkBlock(block: Block, to: (href: string) => string): Block {
  const run = (nodes: Inline[]) => mapLinks(nodes, to);
  switch (block.kind) {
    case 'para':
    case 'footnote':
      return { ...block, inline: run(block.inline) };
    case 'list':
      return { ...block, items: block.items.map(run) };
    case 'rules':
      return {
        ...block,
        items: block.items.map((r) => ({ ...r, inline: run(r.inline) })),
      };
    case 'note':
      return { ...block, paras: block.paras.map(run) };
    case 'side':
      return {
        ...block,
        caption: run(block.caption),
        credit: run(block.credit),
      };
    case 'figure': {
      const { caption, credit } = block.figure;
      return {
        ...block,
        figure: {
          ...block.figure,
          ...(caption ? { caption: run(caption) } : {}),
          ...(credit ? { credit: run(credit) } : {}),
        },
      };
    }
    default:
      return block;
  }
}

/** A frontmatter value as a list: a list as it is, one value as a list of one, nothing as none. */
function listOf(value: string | string[] | undefined): string[] {
  return Array.isArray(value) ? value : value ? [value] : [];
}

/** Only curated slugs may name a file. A missing issue must fail the build. */
function storyFile(slug: string): string | null {
  if (!STORIES.some((s) => s.slug === slug)) return null;
  const files = [POSTS, EXCLUSIVES]
    .map((dir) => path.join(dir, `${slug}.mdx`))
    .filter((file) => fs.existsSync(file));
  const [file] = files;
  if (!file || files.length !== 1)
    throw new Error(`Expected one MDX file for ${slug} in blog or atlas`);
  return file;
}

/** Which stories have one is set by the MDX files in gt.config.json. */
function translatedFile(slug: string, locale: string) {
  if (locale === DEFAULT_LOCALE || !LOCALES.includes(locale)) return null;
  const file = path.join(PUBLICATIONS, 'atlas', locale, `${slug}.mdx`);
  return fs.existsSync(file) ? file : null;
}

export function storyLocales(slug: string) {
  return LOCALES.filter(
    (locale) => locale === DEFAULT_LOCALE || translatedFile(slug, locale)
  );
}

// Here “Sources” means a bibliography. The standalone heading otherwise translates as “origins” or “source code”.
const bibliographyTitles: Record<string, string> = {
  es: 'Fuentes',
  it: 'Fonti',
  ja: '参考文献',
  zh: '参考文献',
};

/** Keep section links and the Russian epigraph stable across translations. */
function translatedBlocks(file: string, source: Block[], locale: string) {
  const { body } = splitFrontmatter(fs.readFileSync(file, 'utf8'));
  const blocks = parseBody(body, videoFor);
  const headings = source.filter((b) => b.kind === 'heading');
  let index = 0;
  for (const block of blocks) {
    if (block.kind === 'heading') {
      const original = headings[index++];
      if (!original) throw new Error(`Extra heading in ${file}`);
      block.id = original.id;
      if (block.id === 'sources')
        block.text = bibliographyTitles[locale] ?? block.text;
    }
    if (block.kind === 'note' && block.name === 'Epigraph') {
      const original = source[0];
      if (original?.kind === 'note' && original.paras[0])
        block.paras[0] = original.paras[0];
    }
  }
  if (index !== headings.length) throw new Error(`Missing headings in ${file}`);
  return blocks;
}

const atlasCards = cache((locale: string) =>
  readAtlasCards(PUBLICATIONS, locale, DEFAULT_LOCALE)
);

const load = cache((slug: string, locale = DEFAULT_LOCALE): Story | null => {
  const entry = STORIES.find((s) => s.slug === slug);
  const file = storyFile(slug);
  if (!entry || !file) return null;
  const { data, body } = splitFrontmatter(fs.readFileSync(file, 'utf8'));
  const source = parseBody(body, videoFor);
  const translation = translatedFile(slug, locale);
  const blocks = (
    translation ? translatedBlocks(translation, source, locale) : source
  ).map((block) => relinkBlock(block, relink));

  let count = 0;
  const figures: PlateFigure[] = [];
  for (const block of blocks) {
    if (block.kind !== 'figure') continue;
    count += 1;
    const first = block.figure.frames[0]?.src ?? '';
    const light = lightTwin(first);
    const live = entry.live?.[block.figure.id] ?? null;
    figures.push({
      ...block.figure,
      frames: block.figure.frames.map(fromSite),
      n: count,
      live,
      ...(live === 'toc' || live === 'clerk' ? { toc: tocRows(blocks) } : {}),
      light: light && served(light),
    });
  }

  const images = listOf(data.images);
  const firstBlock = blocks.find((b) => b.kind === 'figure');
  const cover =
    images[0] ??
    (firstBlock?.kind === 'figure'
      ? firstBlock.figure.frames[0]?.src
      : undefined) ??
    '';
  const words = wordCount(source);
  const authors = listOf(data.authors).map((a) => AUTHORS[a] ?? a);
  const card = atlasCards(DEFAULT_LOCALE).get(slug);
  const title = card?.title ?? data.title;
  if (!title) throw new Error(`No title for ${slug}`);
  const titleInline = parseMarkdownInline(String(title));
  return {
    slug,
    bodyLocale: translation ? locale : DEFAULT_LOCALE,
    n: entry.n,
    title: plain(titleInline),
    titleInline,
    look: entry.look ?? 'docs',
    summary: card?.summary ?? String(data.summary ?? ''),
    date: String(data.date ?? ''),
    authors,
    cover: served(cover.split('?')[0] ?? cover),
    words,
    minutes: Math.max(1, Math.round(words / 230)),
    dateline: HOME,
    blocks: blocks.map((b) =>
      b.kind === 'figure'
        ? {
            ...b,
            figure: { ...b.figure, frames: b.figure.frames.map(fromSite) },
          }
        : b
    ),
    figures,
  };
});

export function getStory(slug: string, locale = DEFAULT_LOCALE): Story | null {
  return load(slug, locale);
}

export function getCatalog(locale = DEFAULT_LOCALE): StoryCard[] {
  return STORIES.map((entry) => load(entry.slug))
    .filter((story): story is Story => story !== null)
    .map(({ blocks: _blocks, figures: _figures, ...card }) => ({
      ...card,
      bodyLocale: translatedFile(card.slug, locale) ? locale : DEFAULT_LOCALE,
    }));
}

/**
 * A story, or its card, as a page in `locale` shows it: its title as gt-next
 * translates it (`m`, from getMessages), with its marks. The default locale
 * keeps the frontmatter's title. The reader loads the body separately.
 */
export function inLocale<T extends StoryCard>(
  story: T,
  m: (message: string) => string,
  locale: string
): T {
  if (locale === DEFAULT_LOCALE) return story;
  const card = atlasCards(locale).get(story.slug);
  const message = STORIES.find((s) => s.slug === story.slug)?.title;
  const titleInline = card
    ? parseMarkdownInline(card.title)
    : message
      ? parseMarkdownInline(m(message))
      : story.titleInline;
  return {
    ...story,
    title: plain(titleInline),
    titleInline,
    summary: card?.summary ?? story.summary,
  };
}

/** Whether a story is a post on the GT blog, which is then its canonical page. */
export function isBlogPost(slug: string): boolean {
  const file = storyFile(slug);
  return file !== null && path.dirname(file) === POSTS;
}

export function storySlugs(): string[] {
  return STORIES.map((s) => s.slug);
}

/** A story that prints as a magazine, with the map sheet inside it that the rack's lifted corner shows (ui/MapSheet.tsx). The magazine view fetches the whole article (riffle/article.ts). */
export type MagazineIssue = { sheet: MapSheet };

/* Every story that loads prints as a magazine, its inside page the map sheet of its place, or of General Translation's
   home where it has none of its own. */
export function getMagazineIssues(): Record<string, MagazineIssue> {
  const issues: Record<string, MagazineIssue> = {};
  STORIES.forEach((entry) => {
    if (load(entry.slug))
      issues[entry.slug] = { sheet: SHEETS[entry.slug] ?? HOME_SHEET };
  });
  return issues;
}
