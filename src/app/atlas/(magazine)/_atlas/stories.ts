/* The press's catalog: which posts it carries and in what order, each
   title, and the live demos that join a figure's recorded frames; and the
   languages Atlas is built in, each with the cities the globe shows for it.
   Every title, city and map note is a gt-next message (msg), which the GT
   CLI translates for each locale (gt.config.json) and a page reads in its
   own (getMessages, useMessages). The text itself comes from the publication's MDX
   (content.ts). */

import { getLocaleDisplayName } from '@generaltranslation/locales/utils/display.js';
import { getLocaleDirection, isSameLanguage } from 'generaltranslation';
import { getLocaleProperties, msg } from 'gt-next';

import { HOME, type LatLon } from './coords';
import { isEnglish, LOCALES } from './links';

/** A city where a language is spoken (its name a message), with its locale ('es-MX'), whose region flies its flag. */
export type Place = LatLon & { city: string; locale: string };

export type Lang = LatLon & {
  /** The locale in gt.config.json and its address (/es/atlas). */
  code: string;
  /** The language's own name, as the site's language selector writes it: 'English (US)', 'Español'. */
  name: string;
  city: string;
  dir: 'ltr' | 'rtl';
  /** Major cities that speak it, the first being the language's own place above; the globe tours them. */
  places: readonly Place[];
};

const place = (
  city: string,
  locale: string,
  lat: number,
  lon: number
): Place => ({
  city,
  locale,
  lat,
  lon,
});

/** Where the globe stands for a locale with no cities below yet. */
const HOME_PLACE = place(msg('San Francisco'), 'en-US', HOME.lat, HOME.lon);

/** The cities the globe tours for each locale, the language's own first. Its keys are exactly gt.config.json's locales:
    a JSON import types them as plain strings, so stories.test.ts holds the two lists equal. */
export const PLACES: Readonly<Record<string, readonly Place[]>> = {
  'en-US': [
    HOME_PLACE,
    place(msg('New York'), 'en-US', 40.7128, -74.006),
    place(msg('Toronto'), 'en-CA', 43.6532, -79.3832),
  ],
  es: [
    place(msg('Mexico City'), 'es-MX', 19.4326, -99.1332),
    place(msg('Madrid'), 'es-ES', 40.4168, -3.7038),
    place(msg('Buenos Aires'), 'es-AR', -34.6037, -58.3816),
    place(msg('Bogotá'), 'es-CO', 4.711, -74.0721),
  ],
  fr: [
    place(msg('Paris'), 'fr-FR', 48.8566, 2.3522),
    place(msg('Montréal'), 'fr-CA', 45.5019, -73.5674),
    place(msg('Brussels'), 'fr-BE', 50.8503, 4.3517),
    place(msg('Dakar'), 'fr-SN', 14.7167, -17.4677),
  ],
  zh: [
    place(msg('Beijing'), 'zh-CN', 39.9042, 116.4074),
    place(msg('Shanghai'), 'zh-CN', 31.2304, 121.4737),
    place(msg('Taipei'), 'zh-TW', 25.033, 121.5654),
    place(msg('Singapore'), 'zh-SG', 1.3521, 103.8198),
  ],
  ja: [
    place(msg('Tokyo'), 'ja-JP', 35.6762, 139.6503),
    place(msg('Osaka'), 'ja-JP', 34.6937, 135.5023),
  ],
  it: [
    place(msg('Rome'), 'it-IT', 41.9028, 12.4964),
    place(msg('Milan'), 'it-IT', 45.4642, 9.19),
    place(msg('Lugano'), 'it-CH', 46.0037, 8.9511),
  ],
  ru: [
    place(msg('Moscow'), 'ru-RU', 55.7558, 37.6173),
    place(msg('Saint Petersburg'), 'ru-RU', 59.9311, 30.3609),
    place(msg('Almaty'), 'ru-KZ', 43.222, 76.8512),
  ],
  'en-GB': [
    place(msg('London'), 'en-GB', 51.5074, -0.1278),
    place(msg('Sydney'), 'en-AU', -33.8688, 151.2093),
    place(msg('Lagos'), 'en-NG', 6.5244, 3.3792),
  ],
};

/** A locale's language in its first city, with the others it is spoken in, named as the site's language selector names
    it. */
function lang(code: string): Lang {
  const places = PLACES[code] ?? [HOME_PLACE];
  const first = places[0]!;
  return {
    code,
    name: getLocaleDisplayName(code),
    dir: getLocaleDirection(code),
    city: first.city,
    lat: first.lat,
    lon: first.lon,
    places,
  };
}

/** Every locale Atlas is built in, in gt.config.json's order: the default, then the rest. */
export const LANGS: readonly Lang[] = LOCALES.map(lang);

/** A locale's code on the ring: its language (ES), or its region where another locale shares the language (US, GB). */
export function langLabel(code: string): string {
  const { languageCode, regionCode } = getLocaleProperties(code);
  const shared = LOCALES.some((l) => l !== code && isSameLanguage(l, code));
  return (shared ? regionCode : languageCode).toUpperCase();
}

/** A demo built in the page that joins a figure as its first stop. */
export type LiveKind =
  | 'toc'
  | 'corners'
  | 'hitlist'
  | 'globe'
  | 'wipe'
  | 'stops'
  | 'clerk';

/** How a story's pages are set: the docs reader, Fumadocs' own look for Fuma Nama, or a printed book for Euclid and The Nutcracker. */
export type Look = 'docs' | 'fuma' | 'book';

export type StoryEntry = {
  slug: string;
  /** The issue number, fixed when the story is published: a new story takes the next one and no other changes. */
  n: number;
  /** A blog post's English title, as a message the GT CLI translates; a story only Atlas publishes has its title in cards.json. */
  title?: string;
  /** Figure id -> the live demo that opens its stops. */
  live?: Record<string, LiveKind>;
  look?: Look;
};

export const STORIES: readonly StoryEntry[] = [
  {
    slug: 'the-nutcracker',
    n: 5,
    look: 'book',
  },
  {
    slug: 'translating-euclid',
    n: 1,
    live: { 'the-first-definitions-city-by-city': 'stops' },
    look: 'book',
  },
  {
    slug: 'designing-docs-for-humans',
    n: 2,
    title: msg('Designing docs for humans'),
    live: {
      'H0-cover-final': 'wipe',
      'designing-docs-toc-slide': 'toc',
      'ui-primitives': 'corners',
      'E5-localized': 'globe',
      'the-hit-list': 'hitlist',
    },
  },
  {
    slug: 'rewriting-our-docs',
    n: 3,
    title: msg('Rewriting docs for humans and agents'),
  },
  {
    slug: 'fuma-nama',
    n: 4,
    title: msg('Fuma Nama: The philosophy of an open-sourcerer'),
    live: { 'fumadocs-slider': 'clerk' },
    look: 'fuma',
  },
];

/** A place on a story's map sheet; `home` marks where the story was filed from or lived. */
export type SheetPlace = {
  name: string;
  lat: number;
  lon: number;
  home?: true;
};

/**
 * The map sheet printed inside a story's magazine, which the rack's lifted
 * corner shows (ui/MapSheet.tsx): its centre, how many degrees of longitude
 * it spans, its places in order, whether a route joins them, and the line
 * under its title.
 */
export type MapSheet = {
  lat: number;
  lon: number;
  span: number;
  places: readonly SheetPlace[];
  route?: string;
  note: string;
};

const SAN_FRANCISCO: SheetPlace = {
  name: 'San Francisco',
  ...HOME,
  home: true,
};

/** The sheet of a story with none of its own: General Translation's home. */
export const HOME_SHEET: MapSheet = {
  lat: 37.5,
  lon: -121,
  span: 24,
  note: msg('Filed from San Francisco'),
  places: [SAN_FRANCISCO],
};

export const SHEETS: Record<string, MapSheet> = {
  // the tale's road: Hoffmann's Berlin, Dumas's Paris and the Mariinsky
  'the-nutcracker': {
    lat: 53.5,
    lon: 16.5,
    span: 46,
    route: msg('The tale’s road, 1816–1892'),
    note: msg('Berlin to Saint Petersburg, 1816–1892'),
    places: [
      { name: 'Berlin', lat: 52.52, lon: 13.405, home: true },
      { name: 'Paris', lat: 48.8566, lon: 2.3522 },
      { name: 'Saint Petersburg', lat: 59.9343, lon: 30.3351 },
    ],
  },
  // Ricci's road from Macau to Peking, by the cities he stopped in
  'translating-euclid': {
    lat: 31,
    lon: 115.6,
    span: 26,
    route: msg('Ricci’s road, 1582–1601'),
    note: msg('Macau to Peking, 1582–1601'),
    places: [
      { name: 'Macau', lat: 22.1987, lon: 113.5439 },
      { name: 'Zhaoqing', lat: 23.0472, lon: 112.4651 },
      { name: 'Shaozhou', lat: 24.8104, lon: 113.5972 },
      { name: 'Nanchang', lat: 28.682, lon: 115.8579 },
      { name: 'Nanjing', lat: 32.0603, lon: 118.7969 },
      { name: 'Peking', lat: 39.9042, lon: 116.4074, home: true },
    ],
  },
  'designing-docs-for-humans': HOME_SHEET,
  'rewriting-our-docs': {
    lat: 34,
    lon: -112,
    span: 60,
    note: msg('Filed from San Francisco'),
    places: [SAN_FRANCISCO],
  },
  'fuma-nama': {
    lat: 22.8,
    lon: 113.8,
    span: 12,
    note: msg('Where Fuma Nama grew up'),
    places: [{ name: 'Hong Kong', lat: 22.3193, lon: 114.1694, home: true }],
  },
};

/** A story's name as a magazine's credit line carries it in English, where the title is too long for one line. */
const SHORT_TITLES: Record<string, string> = {
  'the-nutcracker': 'The Nutcracker',
  'translating-euclid': 'Translating Euclid',
};

/** A title with a colon, half-width or full-width (：), as its headline and the line under it; a title without one, null. */
export function splitTitle(title: string): [string, string] | null {
  const m = /^(.+?)\s*[:：]\s*(.+)$/.exec(title);
  return m?.[1] && m[2] ? [m[1], m[2]] : null;
}

/** A story's name as a magazine prints it on its credit line, spine and running head: on an English page (US or
    British), its short English name where it has one; otherwise the title before its colon. */
export function magazineName(
  slug: string,
  title: string,
  locale: string
): string {
  return (
    (isEnglish(locale) ? SHORT_TITLES[slug] : undefined) ??
    splitTitle(title)?.[0] ??
    title
  );
}

export function coverTitle(slug: string, title: string, locale: string) {
  const name = magazineName(slug, title, locale);
  const prefix =
    slug === 'the-nutcracker' && title.endsWith(name)
      ? title.slice(0, -name.length)
      : '';
  return { prefix, name };
}

export const AUTHORS: Record<string, string> = {
  kevin: 'Kevin Liu',
  taylor: 'Taylor Fang',
  archie: 'Archie McKenzie',
  'kevin-wu': 'Kevin Wu',
  gt: 'General Translation',
};

/** An author's page on the site, by the name a byline prints; the company itself has none. */
export function authorPath(name: string) {
  const slug = Object.keys(AUTHORS).find((key) => AUTHORS[key] === name);
  return slug && slug !== 'gt' ? (`/blog/authors/${slug}` as const) : undefined;
}

/** Who designed every story: the line that closes each article. */
export const DESIGNED_BY = 'Kevin Liu';
