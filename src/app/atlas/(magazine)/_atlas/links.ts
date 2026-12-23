/* Atlas's own addresses, ported from gt-cloud's apps/atlas/src/app/_atlas/links.ts
   (scripts/lint/copies.json). gt-cloud serves Atlas at /<locale>/atlas;
   Prototemplate serves it at /atlas with no locale and in English only, so
   a page's address in any locale is its path, and the logo and the blog
   return link stay on this site. */

import { isSameLanguage } from 'generaltranslation';
import { getDefaultLocale, getLocales } from 'gt-next';

const SITE_HOSTNAME = 'generaltranslation.com';
export const SITE = `https://${SITE_HOSTNAME}`;

/** The locale an address with none is in (gt.config.json). */
export const DEFAULT_LOCALE = getDefaultLocale();

/** Every locale Atlas is built in, the default first (gt.config.json). */
export const LOCALES: readonly string[] = getLocales();

/** The front page's address with no locale, as gt-next's Link takes it. */
export const ATLAS = '/atlas';

/** A page's address in `locale`: its path, since Prototemplate's addresses carry no locale. */
export function localePath(_locale: string, path = ATLAS): string {
  return path;
}

/** Whether a locale is English (en-US, en-GB), whose pages print titles and dates in Atlas's English house style. */
export function isEnglish(locale: string): boolean {
  return isSameLanguage(locale, 'en');
}

export type LandingPath = '/home' | '/blog#atlas' | `/blog/authors/${string}`;

/** Where the logo and the blog return link go: Prototemplate's home and its blog; an author's page is on generaltranslation.com. */
export function landingHref(_locale: string, path: LandingPath, _hostname?: string): string {
  if (path === '/home') return '/';
  if (path === '/blog#atlas') return '/blog';
  return `${SITE}${path}`;
}

/** A story's address with no locale, as gt-next's Link takes it: /atlas/fuma-nama. */
export function storyHref(slug: string): string {
  return `${ATLAS}/${slug}`;
}

/** A path on this site, as opposed to a full URL or a protocol-relative one (//host/...). */
export function isLocalPath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}
