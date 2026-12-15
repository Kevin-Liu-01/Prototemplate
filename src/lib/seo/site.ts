/**
 * Who publishes the site and the ids the JSON-LD graph links by. The host
 * constants live in policy.ts, which a Node script can load; this file
 * re-exports the one most callers want.
 */
import { GT_URL, SITE_URL } from './policy';

export { SITE_URL };

export const SITE_NAME = 'Prototemplate';

/** The short site description: the root layout's default and the WebSite node's. Under 160 characters. */
export const SITE_DESCRIPTION =
  "Kevin Liu's hub for General Translation design work: the design lab, the brand book, the deck, the handbook, the curated skills and the docs.";

/** The public repository the site deploys from. */
export const REPO_URL = 'https://github.com/Kevin-Liu-01/Prototemplate';

/** The site's WebSite node. */
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** General Translation's site owns the Organization entity; this site refers to it by id with its name and url and publishes no Organization of its own. */
export const GT_ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${GT_URL}/#organization`,
  name: 'General Translation',
  url: GT_URL,
} as const;

/** The site's author: the one Person node Kevin's sites share, by its id on www.kevinliu.studio. */
export const KEVIN = {
  '@type': 'Person',
  '@id': 'https://www.kevinliu.studio/#kevin',
  name: 'Kevin Liu',
  url: 'https://www.kevinliu.studio',
  sameAs: ['https://github.com/Kevin-Liu-01', 'https://x.com/kevskgs', 'https://www.linkedin.com/in/kevin-liu-princeton'],
} as const;

/** X accounts on every card (Kevin, 2026-10-14): General Translation's account as the site, Kevin's as the creator. */
export const TWITTER_SITE = '@generaltxn';
export const TWITTER_CREATOR = '@kevskgs';

/** The tab icons: the Prototemplate mark on the hub, the logo on the General Translation design studies and the presenter. The logo's SVG icon is its drawn box in ink, white under a dark color scheme, and gt-globe-logo.ico holds 16, 32 and 48 px of the white logo on the ink ground for browsers that take no SVG icon, so no tab strip draws a black mark on black (pnpm build:logo writes both). */
const HUB_ICON = { url: '/pt-mark.svg', type: 'image/svg+xml' } as const;
export const GT_ICONS = [
  { url: '/brand/gt-globe-logo.ico', sizes: '48x48' },
  { url: '/brand/gt-globe-logo-icon.svg', type: 'image/svg+xml' },
] as const;

/** The hub mark's raster copies, in its dark-scheme ink on the dark ground: favicon.ico holds 16, 32 and 48 px for Google and older browsers, and apple-touch-icon.png is the 180 px home screen icon. */
const HUB_FAVICON = { url: '/favicon.ico', sizes: '48x48' } as const;
const HUB_APPLE_ICON = { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' } as const;

/** The hub's icon set, as the root layout and seoRoute write it. */
export const HUB_ICONS = { icon: [HUB_FAVICON, HUB_ICON], apple: [HUB_APPLE_ICON] };

/** The Search Console tokens, read from the home page's head as google-site-verification meta tags: one per URL-prefix property, the alias's first and www's second. */
export const GOOGLE_SITE_VERIFICATION: string[] = [
  'mvNROFtoLu1hm048arKrTbsx_md-cJS2mZL8L2sQjQ4',
  'RAJ6cY7lePKW8J5V_AwGZeUdQPDR-hHGkvno-vtMu7E',
];
