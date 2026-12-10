/**
 * The site's pages by their plain names: the one source for a page's book
 * head title, its window title (the layout's template adds `, Prototemplate`)
 * and its row in the sidebar's Pages and Knowledge groups (surfaces.ts).
 * A name is the page's noun in sentence case (DESIGN.md section 4, The book
 * page). `short` is the sidebar label where the 208px column needs one.
 */

export type PageId =
  | 'gallery'
  | 'brand'
  | 'docs'
  | 'deck'
  | 'press'
  | 'atlas'
  | 'present'
  | 'compare'
  | 'skills'
  | 'components'
  | 'handbook'
  | 'marks'
  | 'graticule'
  | 'loading'
  | 'ascii'
  | 'gimbal'
  | 'armillary'
  | 'blog'
  | 'graphics'
  | 'socials'
  | 'ideas'
  | 'motion'
  | 'raise'
  | 'archive'
  | 'transcreate'
  | 'transcreateVideos'
  | 'transcreateDatabricks'
  | 'transcreateRamp'
  | 'transcreateOpenai'
  | 'transcreateAnthropic'
  | 'transcreateCredits'
  | 'signIn';

export type PageName = { name: string; short?: string };

export const PAGE_NAMES: Readonly<Record<PageId, PageName>> = {
  gallery: { name: 'Gallery' },
  brand: { name: 'Brand' },
  docs: { name: 'Documentation', short: 'Docs' },
  deck: { name: 'Deck' },
  press: { name: 'Atlas' },
  atlas: { name: 'Magazine' },
  present: { name: 'Presenter' },
  compare: { name: 'Compare' },
  skills: { name: 'Skills' },
  components: { name: 'Components' },
  handbook: { name: 'Handbook' },
  marks: { name: 'Marks' },
  graticule: { name: 'Graticule' },
  loading: { name: 'Loading' },
  ascii: { name: 'ASCII' },
  gimbal: { name: 'Gimbal' },
  armillary: { name: 'Armillary' },
  blog: { name: 'Blog' },
  graphics: { name: 'Graphics' },
  socials: { name: 'Socials' },
  ideas: { name: 'Ideas' },
  motion: { name: 'Motion' },
  raise: { name: 'Raise' },
  archive: { name: 'Archive' },
  transcreate: { name: 'Transcreate' },
  transcreateVideos: { name: 'Transcreate videos', short: 'Videos' },
  transcreateDatabricks: { name: 'Transcreate Databricks', short: 'Databricks' },
  transcreateRamp: { name: 'Transcreate Ramp', short: 'Ramp' },
  transcreateOpenai: { name: 'Transcreate OpenAI', short: 'OpenAI' },
  transcreateAnthropic: { name: 'Transcreate Anthropic', short: 'Anthropic' },
  transcreateCredits: { name: 'Transcreate credits', short: 'Credits' },
  signIn: { name: 'Sign in' },
};

/** The sidebar's label for a page: its short form where it has one. */
export function pageLabel(id: PageId): string {
  const page = PAGE_NAMES[id];
  return page.short ?? page.name;
}
