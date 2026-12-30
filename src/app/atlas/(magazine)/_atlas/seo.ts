import { msg } from 'gt-next';

import { markdownInlineText as plain } from '@generaltranslation/ui/lib/markdown-inline-text';

import { isBlogPost, storyLocales, type Story } from './content';
import {
  ATLAS,
  DEFAULT_LOCALE,
  LOCALES,
  localePath,
  SITE,
  storyHref,
} from './links';

/* What Atlas tells search engines and answer engines about its pages: the
   front page's address in each locale, each story's description, its
   canonical page, and its Article data for the page's JSON-LD. Shared by
   the pages, the sitemap and llms.txt. */

/** What the magazine is, in one sentence. */
export const ATLAS_DESCRIPTION = msg(
  'Atlas, the General Translation magazine: each story is an issue with its own cover, its own art, and its own palette.'
);

/** A page's full address on the site in a locale: https://generaltranslation.com/es/atlas/fuma-nama. */
export function atlasUrl(locale: string, path?: string): string {
  return `${SITE}${localePath(locale, path)}`;
}

/** Atlas's address with no locale, which the site sends to the reader's (proxy.ts). */
export const ATLAS_HOME = `${SITE}${ATLAS}`;

/** A share card in public/atlas/og; raise the version whenever a card changes, as X keeps the image it first saw at an
    address. */
export function shareImage(name: string): string {
  return `${ATLAS_HOME}/og/${name}.png?v=2`;
}

/** The front page in every locale, for its hreflang alternates and the sitemap; the default is the address with no
    locale, as it is for every page of the site (apps/landing/src/lib/locale-alternates.ts). */
export function frontPageLanguages(): Record<string, string> {
  return Object.fromEntries([
    ...LOCALES.map((locale) => [locale, atlasUrl(locale)]),
    ['x-default', ATLAS_HOME],
  ]);
}

/** The summary when it reads as one; otherwise the opening paragraph, cut at a word inside 160 characters. */
export function describeStory(story: Story): string {
  if (story.summary.trim() && story.summary.length <= 160) return story.summary;
  const first = story.blocks.find((b) => b.kind === 'para');
  const text = first?.kind === 'para' ? plain(first.inline) : story.summary;
  if (text.length <= 160) return text;
  const cut = text.slice(0, 159);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** A GT blog post's address as the post names it in its own canonical tag, in the default locale (the blog's address
    with no locale redirects there): https://generaltranslation.com/en-US/blog/fuma-nama. */
export function blogUrl(slug: string): string {
  return `${SITE}${localePath(DEFAULT_LOCALE, `/blog/${slug}`)}`;
}

/** A story that is a post on the GT blog takes the post as its canonical page; a story only Atlas carries takes its own. */
export function canonicalOf(slug: string, locale = DEFAULT_LOCALE): string {
  return isBlogPost(slug) ? blogUrl(slug) : atlasUrl(locale, storyHref(slug));
}

export function storyLanguages(slug: string) {
  const locales = storyLocales(slug);
  if (locales.length < 2) return undefined;
  return Object.fromEntries([
    ...locales.map((locale) => [locale, canonicalOf(slug, locale)]),
    ['x-default', ATLAS_HOME + '/' + slug],
  ]);
}

export function articleJsonLd(story: Story, locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    description: describeStory(story),
    ...(story.date ? { datePublished: story.date } : {}),
    author: story.authors.map((name) => ({ '@type': 'Person', name })),
    publisher: {
      '@type': 'Organization',
      name: 'General Translation',
      url: SITE,
    },
    image: shareImage(story.slug),
    url: atlasUrl(locale, storyHref(story.slug)),
    mainEntityOfPage: canonicalOf(story.slug, story.bodyLocale),
    isPartOf: { '@type': 'Periodical', name: 'Atlas', url: atlasUrl(locale) },
    inLanguage: story.bodyLocale,
  };
}
