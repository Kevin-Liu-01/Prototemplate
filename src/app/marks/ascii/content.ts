/**
 * The words and the files of /marks/ascii: the dot-matrix header, as SVG,
 * PNG and plain text, and how it is built. Every file is written by
 * scripts/build/ascii-header.mjs into public/marks/ascii. The armillary and
 * the gimbal, which this page held until 2026-11-28, are on /marks/armillary
 * and /marks/gimbal.
 */
import type { MarkFile } from '../MarkBook';

/** The public folder of the page's files. */
export const FILES = '/marks/ascii';

export const HEADER_ID = 'header';
export const HEADER_TITLE = 'The header';
export const HEADER_LEAD =
  'The globe and the name on two lines, sampled onto one grid of round dots. The globe is the logo’s own path and the name is set in Katagami Text, so every dot comes from the brand’s drawings and the header changes only through its script.';

export const TEXT_TITLE = 'As plain text';
export const TEXT_CAPTION =
  'The same dots as ASCII for a terminal or a README, two rows of dots to a line: a colon for both, an apostrophe for the top one and a full stop for the bottom one, so the dots stay round in a terminal’s tall cells.';

/** The header's files, in the order the downloads list them. */
export const HEADER_FILES: readonly Omit<MarkFile, 'bytes'>[] = [
  { file: 'gt-ascii-header.svg', label: 'SVG, text color' },
  { file: 'gt-ascii-header-dark.svg', label: 'SVG on ink' },
  { file: 'gt-ascii-header-light.svg', label: 'SVG on paper' },
  { file: 'gt-ascii-header-dark.png', label: 'PNG on ink' },
  { file: 'gt-ascii-header-light.png', label: 'PNG on paper' },
  { file: 'gt-ascii-header.txt', label: 'Plain text' },
];

/** The header's grid, as the script lays it out (scripts/build/ascii-header.json). */
export const GRID_ROWS: readonly { term: string; body: string }[] = [
  { term: 'Globe', body: '32 dots across, sampled from public/brand/gt-globe-logo.svg. A cell takes a dot when half its samples fall inside the logo.' },
  { term: 'Name', body: 'Katagami Text 400 with its kerning, the capitals 12 dots tall and the two baselines 16 dots apart, centred on the globe.' },
  { term: 'Strokes', body: 'Verticals take 2 dots and horizontals 1, as the reference draws them: the letters are thickened across by a quarter dot each side, and each is sampled where the fewest cells are half covered.' },
  { term: 'Spacing', body: 'Each letter sits on a whole column at its own advance, with at least one empty column before the next, and 6 empty columns lie between the globe and the name.' },
];

export const BUILD_ID = 'build';
export const BUILD_TITLE = 'How it is built';
export const BUILD_LEAD = 'One script writes every file on this page, and none of it is drawn by hand.';

export const BUILD_PARTS: readonly { term: string; body: string }[] = [
  {
    term: 'pnpm build:ascii-header',
    body: 'Reads the globe’s path and the font, samples both onto the grid in scripts/build/ascii-header.json, and writes the three SVGs, the two PNGs and the plain text. It prints how many dots agree with the reference header: the globe agrees dot for dot.',
  },
];
