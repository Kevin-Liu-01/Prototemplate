import { POSTS } from '@/app/blog/model';
import { DOCS_PAGES } from '@/components/docs/pages';
import { CATALOG } from '@/lib/marks';
import { MOTION_FILMS } from '@/lib/motion';
import { SKILLS } from '@/lib/skills';

import type { Pair } from './cells';

/**
 * What the home page routes to, read on the server from the registries the
 * pages themselves render from, so every count matches its page. The client
 * parts of the page receive these plain objects and never import the
 * registries (motion.ts alone is two thousand lines).
 */

export type Place = {
  id: string;
  name: string;
  href: string;
  /** one full sentence about the place */
  line: string;
  /** a real count from the place's registry, when it has one */
  count?: string;
  /** the 640x360 cut of its first fold, both themes */
  thumb: Pair;
};

const thumb = (stem: string): Pair => ({ light: `/shots/thumb/${stem}.webp`, dark: `/shots/thumb/${stem}-dark.webp` });

/** The eight places a visitor comes for, in the order the work runs: the identity, then the knowledge, then what it made. */
export const PLACES: readonly Place[] = [
  {
    id: 'brand',
    name: 'Brand',
    href: '/brand',
    line: 'The identity canon sets the name, the logo, color and type.',
    count: '14 sections',
    thumb: thumb('brand'),
  },
  {
    id: 'marks',
    name: 'Marks',
    href: '/marks',
    line: 'The logo and its state lead every family of marks drawn before them.',
    count: `${CATALOG.length} marks`,
    thumb: thumb('marks'),
  },
  {
    id: 'deck',
    name: 'Deck',
    href: '/deck',
    line: 'The brand deck sets out the identity in slides.',
    thumb: thumb('deck'),
  },
  {
    id: 'docs',
    name: 'Docs',
    href: '/docs',
    line: 'The handbook, the live component library and how this hub is built.',
    count: `${DOCS_PAGES.length} pages`,
    thumb: thumb('docs'),
  },
  {
    id: 'skills',
    name: 'Skills',
    href: '/skills',
    line: 'Each skill behind the work installs into any project.',
    count: `${SKILLS.length} skills`,
    thumb: thumb('skills'),
  },
  {
    id: 'graphics',
    name: 'Graphics',
    href: '/graphics',
    line: 'Every illustration of the blog, filed by series.',
    thumb: thumb('graphics'),
  },
  {
    id: 'motion',
    name: 'Motion',
    href: '/motion',
    line: 'Every film on the roster, with its status.',
    count: `${MOTION_FILMS.length} films`,
    thumb: thumb('motion'),
  },
  {
    id: 'blog',
    name: 'Blog',
    href: '/blog',
    line: 'The General Translation blog as published, with the changelog.',
    count: `${POSTS.length} posts`,
    thumb: thumb('blog'),
  },
];

/** The places that sit one level under the eight, linked by name. */
export const MORE: readonly Place[] = [
  { id: 'handbook', name: 'Handbook', href: '/docs/handbook', line: 'How the work is run, and the canon.', thumb: thumb('handbook') },
  { id: 'components', name: 'Components', href: '/components', line: 'Every component with its plate and source.', thumb: thumb('components') },
  { id: 'atlas', name: 'Atlas', href: '/atlas', line: 'The magazine, one issue a story.', thumb: thumb('atlas') },
  { id: 'socials', name: 'Socials', href: '/socials', line: 'The posts on X and LinkedIn and their sizes.', thumb: thumb('socials') },
  { id: 'ideas', name: 'Ideas', href: '/ideas', line: 'The references behind each surface.', thumb: thumb('ideas') },
  { id: 'transcreate', name: 'Transcreate', href: '/transcreate', line: 'Product videos translated to Japanese.', thumb: thumb('transcreate') },
  { id: 'present', name: 'Presenter', href: '/present', line: 'The presentation of the redesign.', thumb: thumb('present') },
  { id: 'compare', name: 'Compare', href: '/compare', line: 'Two directions side by side.', thumb: thumb('compare') },
];
