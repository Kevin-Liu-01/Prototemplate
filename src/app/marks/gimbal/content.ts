/**
 * The words and the files of /marks/gimbal: the gimbal live first, then the
 * plain gimbal's films in metal, glyphs, dots and ASCII, its other films, the
 * armillary and gimbal laps as GIFs, and how they are built. Every file is written by a script (scripts/build/armillary-gif.mjs,
 * scripts/build/ascii-armillary.mjs and scripts/build/armillary-metal.mjs)
 * into public/marks/gimbal.
 */
import type { MarkFile } from '../MarkBook';

/** The public folder of the page's files. */
export const FILES = '/marks/gimbal';

export const LIVE_ID = 'live';
export const LIVE_TITLE = 'The gimbal, live';
export const LIVE_LEAD =
  'The metal gimbal of the films below, drawn in the page by the same code. Logo brings it into the logo through the transition chosen and back again from whatever pose it is in, and a press on the gimbal does the same. Drag it to turn it.';

export const METAL_ID = 'gimbal-metal';
export const METAL_TITLE = 'The gimbal in metal';
export const METAL_LEAD =
  'The plain gimbal’s film with every detail of the solid: the frame engraved with a degree scale, and the axles and collars that hang each ring on the one outside it while they stand parted, in a smoother metal under brighter lights. The camera, the light and the turn into the logo are the same, its gaps and ends forming in the metal as the rings come to rest. A light passes over the logo and the room goes dark again.';

/** The metal gimbal's films, on ink and on paper. */
export const METAL_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const PLAIN_ID = 'gimbal-metal-plain';
export const PLAIN_TITLE = 'The plain gimbal in metal';
export const PLAIN_LEAD =
  'The gimbal built as a solid and filmed, reduced to its rings and the T: the meridian and the G as chrome rods, the frame a plain rod with no degree scale, the T as a brushed plate, and no axles or collars between the rings while they stand parted. A rim light finds the rods in the dark, the room’s light comes up, and the camera moves in close and low round the turning rings. As the rings close and the camera comes face on, the meridian and the G slow smoothly from their even turn to rest on the logo. Once the gimbal rests, a soft band of light crosses it from the bottom left to the top right and turns the metal it passes into the flat logo, which holds before the film loops.';

/** The plain metal gimbal's films, on ink and on paper. */
export const PLAIN_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-plain-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-plain-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const GLYPH_ID = 'gimbal-metal-glyph';
export const GLYPH_TITLE = 'The plain gimbal into glyphs';
export const GLYPH_LEAD =
  'The plain gimbal in metal with another ending. Once it rests on the logo, the metal gives way in soft patches to glyphs from eight scripts, Han, Arabic, Devanagari, Cyrillic, Hangul, Greek, Thai and Latin. They are set in three sizes on one sheet, packed edge to edge with none on another, and the logo’s outline cuts them out, so the glyphs at its edges are cut off. The glyphs change script inside their own boxes and slow, and the flat logo prints over them from the left, as the glyph field prints its word, then holds before the film loops.';

/** The glyph ending's films, on ink and on paper. */
export const GLYPH_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];


export const LINE_ID = 'gimbal-line-glyph';
export const LINE_TITLE = 'The gimbal as a line drawing';
export const LINE_LEAD =
  'The glyph film on the same timeline and the same motion, drawn flat: every ring and the T in the logo’s own ink with no light or finish, drawn with no gaps while it moves, the logo’s gaps opening once as it settles, until the glyphs break it and print it back as the flat logo.';

/** The line drawing's films, on ink and on paper. */
export const LINE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-line-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-line-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const LINE_LOGO_ID = 'gimbal-line';
export const LINE_LOGO_TITLE = 'The line drawing into the logo';
export const LINE_LOGO_LEAD =
  'The same line drawing with no glyphs: the rings settle and hand over straight to the logo as its gaps open once, and it holds on the flat mark.';

/** The line drawing's films with no ending of their own, on ink and on paper. */
export const LINE_LOGO_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-line-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-line-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const DOTS_ID = 'gimbal-ascii-glyph';
export const DOTS_TITLE = 'The gimbal in dots';
export const DOTS_LEAD =
  'The glyph film again in the round dots of the ASCII header, one to a cell of the glyph ending’s grid, each dot as large as the metal is bright there. The glyphs take their own cells, and at rest a cell takes a full dot where the mark covers half of it.';

/** The dot gimbal's films, on ink and on paper. */
export const DOTS_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-ascii-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-ascii-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const CHARS_ID = 'gimbal-chars-glyph';
export const CHARS_TITLE = 'The gimbal in ASCII';
export const CHARS_LEAD =
  'The glyph film in typed characters, on the same cells as the dots. Each cell takes a character of the ASCII loader’s ramp, from - to @, by how bright the metal is there, set in Katagami Mono. As the glyphs print, the characters clear and the logo itself prints in.';

/** The ASCII gimbal's films, on ink and on paper. */
export const CHARS_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-chars-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-chars-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const ARMILLARY_ID = 'armillary';
export const ARMILLARY_TITLE = 'The armillary globe';
export const ARMILLARY_LEAD =
  'The logo as an armillary sphere. The ring holds still while the meridian turns about the poles, the G about the line of its bar and the T about its stem, each once and each starting half a second after the one before. The lap starts and ends on the logo, so the GIF loops with no seam.';

/** The armillary GIFs, on ink and on paper. */
export const ARMILLARY_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const RINGS_ID = 'ring-turn';
export const RINGS_TITLE = 'The ring turn';
export const RINGS_LEAD =
  'The armillary with its rings in place. The ring and the T hold still while the meridian and the G each turn once round their own rings, the meridian clockwise and the G the other way, so the meridian’s gap and the G’s mouth travel round them. The lap starts and ends on the logo.';

/** The ring turn's GIFs, on ink and on paper. */
export const RINGS_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-rings-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-rings-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const GIMBAL_ID = 'gimbal';
export const GIMBAL_TITLE = 'The gimbal';
export const GIMBAL_LEAD =
  'The armillary as a gimbal. The rings part, the ring outside as the still frame and the G inside, and each turns once on the one around it: the meridian about the vertical, hung on the frame at its poles, and the G about its bar on the axle the meridian carries, while the T holds level at the centre. The lap starts and ends on the logo.';

/** The gimbal's GIFs, on ink and on paper. */
export const GIMBAL_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const SPHERE_ID = 'gimbal-sphere';
export const SPHERE_TITLE = 'The gimbal on one sphere';
export const SPHERE_LEAD =
  'The gimbal with its rings kept at the logo’s size, all on one sphere inside the still frame. The meridian turns about the vertical and the G about its bar, and where they cross the meridian passes over the G while it faces the viewer and under it while it faces away, as in the logo. The T draws in to sit clear inside them. The lap starts and ends on the logo.';

/** The one-sphere gimbal's GIFs, on ink and on paper. */
export const SPHERE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-sphere-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-sphere-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const STILL_ID = 'gimbal-still-t';
export const STILL_TITLE = 'The gimbal round a still T';
export const STILL_LEAD =
  'The one-sphere gimbal with the T held as the logo draws it for the whole lap, fixed to the still frame. The meridian and the G turn round it and pass behind it, so the T stays whole, and its bar stays joined to the meridian while the meridian is near its rest. The lap starts and ends on the logo.';

/** The still-T gimbal's GIFs, on ink and on paper. */
export const STILL_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-still-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-still-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const GLOBE_ID = 'gimbal-globe';
export const GLOBE_TITLE = 'The gimbal as a globe';
export const GLOBE_LEAD =
  'The logo read as what it draws: a globe of three rings on the T as its axis. The frame and the T hold still while the meridian turns about the vertical and the G about the bar. Each ring passes in front of the T or behind it as it stands, every crossing keeps the logo’s gap, and the line underneath is cut straight across. Lines are drawn only in whole pieces, so a gap never leaves a sliver, and a ring turned to face the viewer goes under the outer ring. The lap starts and ends on the logo.';

/** The globe gimbal's GIFs, on ink and on paper. */
export const GLOBE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-globe-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-globe-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const PARTED_ID = 'gimbal-globe-parted';
export const PARTED_TITLE = 'The globe with its rings parted';
export const PARTED_LEAD =
  'The globe at the gimbal’s sizes. As the lap opens the outer ring grows, the G shrinks and the T draws in to sit inside the G, so the meridian and the G turn one inside the other within the still frame. The crossings follow the globe: each ring passes in front of the T or behind it as it stands, the meridian passes over the G where it faces the viewer, and every line is drawn in whole pieces. The rings close back onto the logo, so the lap starts and ends on it.';

/** The parted globe's GIFs, on ink and on paper. */
export const PARTED_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-globe-parted-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-globe-parted-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const ASCII_ARMILLARY_ID = 'ascii-armillary';
export const ASCII_ARMILLARY_TITLE = 'The ASCII armillary';
export const ASCII_ARMILLARY_LEAD =
  'The armillary globe above on the grid of round dots of the ASCII header, the globe 32 dots across, a dot wherever its lines cover half a cell. At rest it is the header’s globe dot for dot, and the lap loops with no seam.';

/** The ASCII armillary's files: dots on ink, dots on paper, and the still as text. */
export const ASCII_ARMILLARY_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-ascii-armillary-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-ascii-armillary-light.gif', label: 'GIF on paper', ground: 'On paper' },
  { file: 'gt-ascii-armillary.txt', label: 'The still as text', ground: '' },
];


export const BUILD_ID = 'build';
export const BUILD_TITLE = 'How it is built';
export const BUILD_LEAD = 'Three scripts write every file on this page and one component draws the gimbal live, all from the same pieces and numbers.';

export const BUILD_PARTS: readonly { term: string; body: string }[] = [
  {
    term: 'pnpm build:armillary-gif',
    body: 'Moves the logo’s pieces through each version’s lap in scripts/build/armillary.json, the axis turn, the ring turn and the five gimbals, cuts each line where another passes over it as the logo does, has Chrome draw each frame or, for the gimbals, draws each pixel itself, and encodes each lap with ffmpeg in 16 grays and no dithering. At rest the pieces are the logo. It needs no server.',
  },
  {
    term: 'pnpm build:ascii-armillary',
    body: 'Has Chrome draw the armillary’s frames on the header’s grid, gives a cell a dot where the lines cover half of it, draws the dots as the header’s PNG does, and encodes the lap with ffmpeg. Frames at rest take the header’s own dots. It needs no server.',
  },
  {
    term: 'pnpm build:armillary-metal',
    body: 'Builds the gimbal’s pieces as detailed solids at the places the gimbal’s lap gives them, has three.js draw each frame in Chrome along a camera path and a lighting cue kept in armillary.json, settles the closing frames into the flat gimbal’s own, ends the plain films on the flat logo, one behind a sweep of light and one through a field of glyphs from the glyph field’s eight scripts, and encodes each film on both grounds with ffmpeg as H.264. It needs no server.',
  },
  {
    term: 'GimbalMetal',
    body: 'The live gimbal at the top of the page, src/components/brand/GimbalMetal.tsx. It builds and lights the solids with the films’ own scene (src/lib/gimbal/scene.ts), or draws the line variant flat with the line film’s own drawing (src/lib/gimbal/lines.ts), and moves them on the films’ own curves and endings (src/lib/gimbal/motion.ts). Its variant draws them as metal, as a flat line drawing, in dots or in typed characters, the same four renderings the films are drawn in, and it is documented with its props on /docs/components/marks.',
  },
];
