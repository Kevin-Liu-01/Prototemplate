import type { PageId } from '@/lib/page-names';
import type { ShellItem, ShellSection } from '@/lib/shell-data';
import { pad2 } from '@/lib/shell-data';

import type { Lab } from './videos';
import { ANTHROPIC, CANVA, DATABRICKS_TRANSLATIONS, FILM, GENIE, labTranslations, OPENAI, PROFOUND, RAMP, RAMP_VERSIONS, STRIPE, THEO, VIDEOS, VISUAL } from './videos';

/**
 * The seven Transcreate pages and the shell's section they share, so every
 * route lists the same rows in the same order. The section opens under
 * Knowledge > Transcreate in the sidebar (`under`) as the row's run: the
 * overview, the six featured films on it, the videos page with its eight videos after it, the Databricks
 * page with its four videos after it, the Ramp page with its three versions
 * after it, the OpenAI and Anthropic pages with their translations after
 * each, and the credits with the author after them. Each page's own row
 * carries the page's path, so the sidebar marks it as the page the reader
 * is on. A video is selected in place on its own page and is a link to its
 * row there from the other pages,
 * whose shell reads the hash on mount. The id carries a `transcreate-`
 * prefix so it never matches a site map group.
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

/** The row ids of the overview's film, its six featured films and its grid, of the videos page's head, of the Databricks and Ramp pages' grids, and of the credits page's originals and author. */
export const FILM_ROW = FILM.slug;
export const PROFOUND_ROW = PROFOUND.slug;
export const CANVA_ROW = CANVA.slug;
export const VISUAL_ROW = VISUAL.slug;
export const GENIE_ROW = GENIE.slug;
export const STRIPE_ROW = STRIPE.slug;
export const THEO_ROW = THEO.slug;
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
        { id: GRID_ROW, title: 'Overview', href: ROUTE_PATH.overview, desc: 'The eight videos in one frame, English and Japanese' },
        {
          id: FILM_ROW,
          title: FILM.name,
          desc: 'A draft: each launch clip turns from English to Japanese',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${FILM_ROW}` }),
        },
        {
          id: PROFOUND_ROW,
          title: PROFOUND.name,
          desc: 'The featured film in English and Japanese, with a Japanese dub',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${PROFOUND_ROW}` }),
        },
        {
          id: CANVA_ROW,
          title: CANVA.name,
          desc: 'The second featured film in English and Japanese, with a Japanese dub',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${CANVA_ROW}` }),
        },
        {
          id: VISUAL_ROW,
          title: VISUAL.name,
          desc: 'The third featured film in English and Japanese, with its original music',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${VISUAL_ROW}` }),
        },
        {
          id: GENIE_ROW,
          title: GENIE.name,
          desc: 'The fourth featured film in English and Japanese, with a Japanese dub',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${GENIE_ROW}` }),
        },
        {
          id: STRIPE_ROW,
          title: STRIPE.name,
          desc: 'The fifth featured film in English and Spanish, with a Spanish dub',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${STRIPE_ROW}` }),
        },
        {
          id: THEO_ROW,
          title: THEO.name,
          desc: 'The sixth featured film in English and Japanese, with a Japanese dub in the speaker\'s cloned voice',
          ...(route === 'overview' ? { inPlace: true as const } : { href: `${ROUTE_PATH.overview}#${THEO_ROW}` }),
        },
        { id: VIDEOS_ROW, title: 'Videos', href: ROUTE_PATH.videos, desc: 'Each video side by side or stacked' },
        ...VIDEOS.map((entry, i) => ({
          id: videoRow(entry.slug),
          n: pad2(i + 1),
          title: entry.name,
          desc: 'English to Japanese',
          ...on('videos', entry.slug),
        })),
        { id: DATABRICKS_ROW, title: 'Databricks', href: ROUTE_PATH.databricks, desc: 'Four Databricks videos, English to Japanese and Chinese' },
        ...DATABRICKS_TRANSLATIONS.map((t, i) => ({
          id: videoRow(t.slug),
          n: pad2(i + 1),
          title: t.title,
          desc: `Databricks, English to ${t.language}`,
          ...on('databricks', t.slug),
        })),
        { id: RAMP_ROW, title: 'Ramp', href: ROUTE_PATH.ramp, desc: 'Ramp Procurement in English, Spanish and Japanese' },
        ...RAMP_VERSIONS.map((version, i) => ({
          id: videoRow(`${RAMP.slug}-${version.key}`),
          n: pad2(i + 1),
          title: version.language,
          desc: version.translation ? `Ramp, English to ${version.language}` : 'Ramp, the original',
          ...on('ramp', `${RAMP.slug}-${version.key}`),
        })),
        ...labRows(OPENAI, OPENAI_ROW, 'Three OpenAI videos, English to Japanese and Spanish'),
        ...labRows(ANTHROPIC, ANTHROPIC_ROW, 'Two Anthropic videos, English to Japanese'),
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
