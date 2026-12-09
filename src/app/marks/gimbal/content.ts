/**
 * The words and the files of /marks/gimbal: the gimbal live first, the gimbal in 20 lines of text, then the plain gimbal's films in metal,
 * glyphs, dots and typed characters, its other films, and how they are built. The films are written by scripts/build/gimbal-films.mjs
 * into public/marks/gimbal, and the text by scripts/build/gimbal-ascii.mjs into public/ascii. The armillary's laps are on /marks/armillary.
 */
import type { MarkFile } from '../MarkBook';

/** The public folder of the page's files. */
export const FILES = '/marks/gimbal';

export const LIVE_ID = 'live';
export const LIVE_TITLE = 'The gimbal, live';
export const LIVE_LEAD =
  'The metal gimbal of the films below, drawn in the page by the same code. Logo brings it into the logo through the transition chosen and back again from whatever pose it is in, and a press on the gimbal does the same. Drag it to turn it.';

export const TEXT_ID = 'gimbal-text';
export const TEXT_TITLE = 'The gimbal in 20 lines';
export const TEXT_LEAD =
  'The gimbal as text for a terminal, a README or a page: the live mark’s rings parted, lit from the upper left and set in 44 characters by 20 lines, from - to @ by how much of each cell the rings cover and how much light reaches them. The lap turns the G and the meridian once each in six seconds. The logo lap opens on the flat logo, parts and turns the rings, and closes them back onto the logo. Copy either lap’s first frame as plain text or with grays for a dark terminal, or run the module with Node to print it or play it in place.';

/** The public folder of the gimbal's text files. */
export const TEXT_DIR = '/ascii';

/** The gimbal's text files: the still and the logo as plain text and with grays, and the module a terminal runs, with its types. */
export const TEXT_FILES: readonly Omit<MarkFile, 'bytes'>[] = [
  { file: 'gimbal.txt', label: 'The still as plain text' },
  { file: 'gimbal-ansi.txt', label: 'The still with ANSI grays' },
  { file: 'gimbal-logo.txt', label: 'The logo as plain text' },
  { file: 'gimbal-logo-ansi.txt', label: 'The logo with ANSI grays' },
  { file: 'gimbal.mjs', label: 'The module for a terminal' },
  { file: 'gimbal.d.mts', label: 'Its types' },
];

export const METAL_ID = 'gimbal-metal';
export const METAL_TITLE = 'The gimbal in metal';
export const METAL_LEAD =
  'The plain gimbal’s film with every detail of the solid: the frame engraved with a degree scale, and the axles and collars that hang each ring on the one outside it while they stand parted, in a smoother metal under brighter lights. The camera, the light and the turn into the logo are the same, its gaps and ends forming in the metal as the rings come to rest. A light passes over the logo and the room goes dark again.';

/** The metal gimbal's films, on ink and on paper. */
export const METAL_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-metal-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-metal-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const PLAIN_ID = 'gimbal-metal-plain';
export const PLAIN_TITLE = 'The plain gimbal in metal';
export const PLAIN_LEAD =
  'The gimbal built as a solid and filmed, reduced to its rings and the T: the meridian and the G as chrome rods, the frame a plain rod with no degree scale, the T as a brushed plate, and no axles or collars between the rings while they stand parted. A rim light finds the rods in the dark, the room’s light comes up, and the camera moves in close and low round the turning rings. As the rings close and the camera comes face on, the meridian and the G slow smoothly from their even turn to rest on the logo. Once the gimbal rests, a soft band of light crosses it from the bottom left to the top right and turns the metal it passes into the flat logo, which holds before the film loops.';

/** The plain metal gimbal's films, on ink and on paper. */
export const PLAIN_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-metal-plain-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-metal-plain-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const GLYPH_ID = 'gimbal-metal-glyph';
export const GLYPH_TITLE = 'The plain gimbal into glyphs';
export const GLYPH_LEAD =
  'The plain gimbal in metal with another ending. Once it rests on the logo, the metal gives way in soft patches to glyphs from eight scripts, Han, Arabic, Devanagari, Cyrillic, Hangul, Greek, Thai and Latin. They are set in three sizes on one sheet, packed edge to edge with none on another, and the logo’s outline cuts them out, so the glyphs at its edges are cut off. The glyphs change script inside their own boxes and slow, and the flat logo prints over them from the left, as the glyph field prints its word, then holds before the film loops.';

/** The glyph ending's films, on ink and on paper. */
export const GLYPH_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-metal-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-metal-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const LINE_ID = 'gimbal-line-glyph';
export const LINE_TITLE = 'The gimbal as a line drawing';
export const LINE_LEAD =
  'The glyph film on the same timeline and the same motion, drawn flat: every ring and the T in the logo’s own ink with no light or finish, drawn with no gaps while it moves, the logo’s gaps opening once as it settles, until the glyphs break it and print it back as the flat logo.';

/** The line drawing's films, on ink and on paper. */
export const LINE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-line-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-line-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const LINE_LOGO_ID = 'gimbal-line';
export const LINE_LOGO_TITLE = 'The line drawing into the logo';
export const LINE_LOGO_LEAD =
  'The same line drawing with no glyphs: the rings settle and hand over straight to the logo as its gaps open once, and it holds on the flat mark.';

/** The line drawing's films with no ending of their own, on ink and on paper. */
export const LINE_LOGO_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-line-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-line-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const DOTS_ID = 'gimbal-ascii-glyph';
export const DOTS_TITLE = 'The gimbal in dots';
export const DOTS_LEAD =
  'The glyph film again in the round dots of the ASCII header, one to a cell of the glyph ending’s grid, each dot as large as the metal is bright there. The glyphs take their own cells, and at rest a cell takes a full dot where the mark covers half of it.';

/** The dot gimbal's films, on ink and on paper. */
export const DOTS_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-ascii-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-ascii-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const CHARS_ID = 'gimbal-chars-glyph';
export const CHARS_TITLE = 'The gimbal in typed characters';
export const CHARS_LEAD =
  'The glyph film in typed characters, on the same cells as the dots. Each cell takes a character of the ASCII loader’s ramp, from - to @, by how bright the metal is there, set in Katagami Mono. As the glyphs print, the characters clear and the logo itself prints in.';

/** The ASCII gimbal's films, on ink and on paper. */
export const CHARS_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-gimbal-chars-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-gimbal-chars-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const BUILD_ID = 'build';
export const BUILD_TITLE = 'How it is built';
export const BUILD_LEAD = 'Two scripts write every file on this page and two components draw the gimbal live, all from the same pieces and numbers.';

export const BUILD_PARTS: readonly { term: string; body: string }[] = [
  {
    term: 'pnpm build:gimbal-films',
    body: 'Builds the gimbal’s pieces as detailed solids at the places the gimbal’s lap gives them, has three.js draw each frame in Chrome along a camera path and a lighting cue kept in armillary.json, settles the closing frames into the flat gimbal’s own, ends the plain films on the flat logo, one behind a sweep of light and one through a field of glyphs from the glyph field’s eight scripts, and encodes each film on both grounds with ffmpeg as H.264. It needs no server.',
  },
  {
    term: 'pnpm build:gimbal-ascii',
    body: 'Sets the live mark’s pieces with the rings parted, through its idle camera, in a 44 by 20 grid of characters: each ring a rod of the logo’s weight lit from the upper left, with the gap the metal cuts round a ring in front. The logo lap is the nested armillary GIF’s lap, the flat logo with its gaps through a turn back to the logo, cut into the same grid. It writes the frames for GimbalAscii and the text files and the module under public/ascii from scripts/build/gimbal-ascii.json, and --check fails when any is out of date. It needs no browser.',
  },
  {
    term: 'GimbalMetal',
    body: 'The live gimbal at the top of the page, src/components/brand/GimbalMetal.tsx. It builds and lights the solids with the films’ own scene (src/lib/gimbal/scene.ts), or draws the line variant flat with the line film’s own drawing (src/lib/gimbal/lines.ts), and moves them on the films’ own curves and endings (src/lib/gimbal/motion.ts). Its variant draws them as metal, as a flat line drawing, in dots or in typed characters, the same four renderings the films are drawn in. GimbalAscii (src/components/brand/GimbalAscii.tsx) shows the 20 lines. Both are documented with their props on /docs/components/gimbal.',
  },
];
