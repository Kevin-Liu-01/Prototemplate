import type { PageId } from '@/lib/page-names';
import type { ShellItem, ShellSection } from '@/lib/shell-data';
import { pad2 } from '@/lib/shell-data';

import type { Lab } from './videos';
import { ANTHROPIC, DATABRICKS_TRANSLATIONS, FEATURED, FILM, labTranslations, OPENAI, RAMP, RAMP_VERSIONS, VIDEOS } from './videos';

/**
 * The seven Transcreate pages and the shell's section they share, so every
 * route lists the same rows in the same order. The section opens under
 * Knowledge > Transcreate in the sidebar (`under`) as the row's run, newest
 * first: the overview with the Transcreate film and its featured films, then
 * the Databricks, OpenAI, Anthropic and Ramp pages with their videos after
 * each, then the videos page with the eight videos of October, and the
 * credits with the author after them. Each page's own row carries the page's
 * path, so the sidebar marks it as the page the reader is on. A video is
 * selected in place on its own page and is a link to its row there from the
 * other pages, whose shell reads the hash on mount. The id carries a
 * `transcreate-` prefix so it never matches a site map group.
 */

export type TranscreateRoute = 'overview' | 'videos' | 'databricks' | 'ramp' | 'openai' | 'anthropic' | 'credits';

export const ROUTE_PATH: Readonly<Record<TranscreateRoute, string>> = {
  overview: '/transcreate',
  videos: '/transcreate/videos',
  databricks: '/transcreate/databricks',
  ramp: '/transcreate/ramp',
  openai: '/transcreate/openai',
  anthropic: '/transcreate/anthropic',
  credits: '/transcreate/credits',
};

/** Each page's name in src/lib/page-names.ts. */
export const ROUTE_PAGE: Readonly<Record<TranscreateRoute, PageId>> = {
  overview: 'transcreate',
  videos: 'transcreateVideos',
  databricks: 'transcreateDatabricks',
  ramp: 'transcreateRamp',
  openai: 'transcreateOpenai',
  anthropic: 'transcreateAnthropic',
  credits: 'transcreateCredits',
};

/** The row ids of the overview's film and its grid, of the videos page's head, of the Databricks and Ramp pages' grids, and of the credits page's originals and author. */
export const FILM_ROW = FILM.slug;
export const GRID_ROW = 'all-eight';
export const VIDEOS_ROW = 'videos';
export const DATABRICKS_ROW = 'databricks';
export const RAMP_ROW = 'ramp';
export const OPENAI_ROW = 'openai';
export const ANTHROPIC_ROW = 'anthropic';
export const CREDITS_ROW = 'credits';
export const AUTHOR_ROW = 'author';

/** A video's row id on the videos page. */
export function videoRow(slug: string): string {
  return `video-${slug}`;
}

/** The section for one route: the pages' rows by their paths, and each video in place on its own page. */
export function transcreateSections(route: TranscreateRoute): readonly ShellSection[] {
  const on = (page: 'videos' | 'databricks' | 'ramp' | Lab['route'], slug: string): Pick<ShellItem, 'href' | 'inPlace'> =>
    route === page ? { inPlace: true } : { href: `${ROUTE_PATH[page]}#${videoRow(slug)}` };
  /* a lab's page row, then each of its translations in place on its page */
  const labRows = (lab: Lab, row: string, desc: string): ShellItem[] => [
    { id: row, title: lab.owner, href: ROUTE_PATH[lab.route], desc },
    ...labTranslations(lab).map((t, i) => ({
      id: videoRow(t.slug),
      n: pad2(i + 1),
      title: `${t.video.name}, ${t.language}`,
      desc: `${lab.owner}, English to ${t.language}`,
      ...on(lab.route, t.slug),
    })),
  ];
  return [
    {
      id: 'transcreate-pages',
      label: 'Transcreate',
      under: 'transcreate',
      items: [
        { id: GRID_ROW, title: 'Overview', href: ROUTE_PATH.overview, desc: 'The Transcreate film, the newest featured films and the eight videos in one frame' },
        {
          id: FILM_ROW,
          title: FILM.name,
          desc: 'A draft: each launch clip turns from English to Japanese',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${FILM_ROW}` }),
        },
        ...FEATURED.map((film, i) => ({
          id: film.slug,
          n: pad2(i + 1),
          title: film.name,
          desc: `${film.owner}, English to ${film.language}, ${film.sound === 'dub' ? `with a ${film.language} dub` : 'with the original music'}`,
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${film.slug}` }),
        })),
        { id: DATABRICKS_ROW, title: 'Databricks', href: ROUTE_PATH.databricks, desc: 'Four Databricks videos, English to Japanese and Chinese' },
        ...DATABRICKS_TRANSLATIONS.map((t, i) => ({
          id: videoRow(t.slug),
          n: pad2(i + 1),
          title: t.title,
          desc: `Databricks, English to ${t.language}`,
          ...on('databricks', t.slug),
        })),
        ...labRows(OPENAI, OPENAI_ROW, 'Three OpenAI videos, English to Japanese and Spanish'),
        ...labRows(ANTHROPIC, ANTHROPIC_ROW, 'Two Anthropic videos, English to Japanese'),
        { id: RAMP_ROW, title: 'Ramp', href: ROUTE_PATH.ramp, desc: 'Ramp Procurement in English, Spanish and Japanese' },
        ...RAMP_VERSIONS.map((version, i) => ({
          id: videoRow(`${RAMP.slug}-${version.key}`),
          n: pad2(i + 1),
          title: version.language,
          desc: version.translation ? `Ramp, English to ${version.language}` : 'Ramp, the original',
          ...on('ramp', `${RAMP.slug}-${version.key}`),
        })),
        { id: VIDEOS_ROW, title: 'October videos', href: ROUTE_PATH.videos, desc: 'The first eight videos, each side by side or stacked' },
        ...VIDEOS.map((entry, i) => ({
          id: videoRow(entry.slug),
          n: pad2(i + 1),
          title: entry.name,
          desc: 'English to Japanese',
          ...on('videos', entry.slug),
        })),
        { id: CREDITS_ROW, title: 'Credits', href: ROUTE_PATH.credits, desc: 'Each original video and the company it belongs to' },
        {
          id: AUTHOR_ROW,
          title: 'Author',
          desc: 'Kevin Liu designed and built Transcreate',
          ...(route === 'credits' ? { inPlace: true as const } : { href: `${ROUTE_PATH.credits}#${AUTHOR_ROW}` }),
        },
      ],
    },
  ];
}
