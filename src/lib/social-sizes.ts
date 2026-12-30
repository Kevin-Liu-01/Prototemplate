/**
 * The seven sizes a social picture is posted in, each at half its master
 * (the masters are the ones in skills/gt-graphics/references/social-media.md),
 * with the area that stays visible everywhere the picture is shown. Type and
 * marks stay inside `safe`; `cuts` are the parts a platform trims or covers.
 * The picture maker on /socials draws from this list and the page's Safe
 * areas row prints it.
 */

export type Area = { x: number; y: number; w: number; h: number };

export type SocialSize = {
  id: 'x' | 'linkedin' | 'square' | 'card' | 'story' | 'x-banner' | 'linkedin-banner';
  label: string;
  /** half the master, in px */
  w: number;
  h: number;
  safe: Area;
  cuts: readonly (Area & { by: string })[];
};

export const SOCIAL_SIZES: readonly SocialSize[] = [
  { id: 'x', label: 'X, 16:9', w: 1920, h: 1080, safe: { x: 96, y: 96, w: 1728, h: 888 }, cuts: [] },
  {
    id: 'linkedin',
    label: 'LinkedIn, 4:5',
    w: 1080,
    h: 1350,
    safe: { x: 72, y: 72, w: 936, h: 1206 },
    cuts: [
      { x: 0, y: 0, w: 34, h: 1350, by: 'Instagram’s 3:4 grid' },
      { x: 1046, y: 0, w: 34, h: 1350, by: 'Instagram’s 3:4 grid' },
    ],
  },
  {
    id: 'square',
    label: 'Square, 1:1',
    w: 1080,
    h: 1080,
    safe: { x: 135, y: 72, w: 810, h: 936 },
    cuts: [
      { x: 0, y: 0, w: 135, h: 1080, by: 'Instagram’s 3:4 grid' },
      { x: 945, y: 0, w: 135, h: 1080, by: 'Instagram’s 3:4 grid' },
    ],
  },
  {
    id: 'card',
    label: 'Link card, 1.91:1',
    w: 1200,
    h: 630,
    safe: { x: 60, y: 60, w: 1080, h: 510 },
    cuts: [
      { x: 0, y: 0, w: 1200, h: 15, by: 'a 2:1 card' },
      { x: 0, y: 615, w: 1200, h: 15, by: 'a 2:1 card' },
    ],
  },
  {
    id: 'story',
    label: 'Story, 9:16',
    w: 1080,
    h: 1920,
    safe: { x: 60, y: 250, w: 900, h: 1220 },
    cuts: [
      { x: 0, y: 0, w: 1080, h: 250, by: 'the app’s header' },
      { x: 0, y: 1470, w: 1080, h: 450, by: 'the caption and reply bar' },
      { x: 960, y: 250, w: 120, h: 1220, by: 'the side buttons' },
    ],
  },
  {
    id: 'x-banner',
    label: 'X banner, 3:1',
    w: 1500,
    h: 500,
    safe: { x: 440, y: 56, w: 1000, h: 388 },
    cuts: [
      { x: 0, y: 0, w: 1500, h: 40, by: 'X on a phone' },
      { x: 0, y: 460, w: 1500, h: 40, by: 'X on a phone' },
      { x: 40, y: 334, w: 332, h: 126, by: 'the profile photo' },
    ],
  },
  {
    id: 'linkedin-banner',
    label: 'LinkedIn banner, 4:1',
    w: 1584,
    h: 396,
    safe: { x: 440, y: 40, w: 1012, h: 316 },
    cuts: [
      { x: 0, y: 0, w: 132, h: 396, by: 'LinkedIn on a phone' },
      { x: 1452, y: 0, w: 132, h: 396, by: 'LinkedIn on a phone' },
      { x: 132, y: 0, w: 308, h: 396, by: 'the profile photo' },
    ],
  },
];

/** A size's safe area as a sentence: the box, then who trims or covers the rest. */
export function safeText({ safe, cuts }: SocialSize): string {
  const by = [...new Set(cuts.map((cut) => cut.by))].join(', ');
  return `${safe.w} by ${safe.h} from x ${safe.x}, y ${safe.y}${by ? `; the rest is cut or covered by ${by}` : ''}`;
}
