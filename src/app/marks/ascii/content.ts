/**
 * The words and the files of /marks/ascii: the dot-matrix header first,
 * then the armillary in dots, then the armillary in ink, then its other
 * versions, the ring turn and the gimbals, then how they are built. Every file is written by a script
 * (scripts/build/ascii-header.mjs, scripts/build/ascii-armillary.mjs,
 * scripts/build/armillary-gif.mjs and scripts/build/armillary-metal.mjs)
 * into public/marks/ascii.
 */

/** The public folder of the page's files. */
export const FILES = '/marks/ascii';

/** One file of the page, with its size in bytes, read by the server page. */
export type AsciiFile = { file: string; label: string; bytes: number };

export const LEAD =
  'The General Translation header as a terminal draws it, the globe and the name on one grid of round dots, then the logo as an armillary sphere whose pieces each turn on their own axis, in dots and in ink, and in nine more versions, each in both themes with its files: six as GIFs and three as films.';

export const HEADER_ID = 'header';
export const HEADER_TITLE = 'The header';
export const HEADER_LEAD =
  'The globe and the name on two lines, sampled onto one grid of round dots. The globe is the logo’s own path and the name is set in Katagami Text, so every dot comes from the brand’s drawings and the header changes only through its script.';

export const TEXT_TITLE = 'As plain text';
export const TEXT_CAPTION =
  'The same dots as ASCII for a terminal or a README, two rows of dots to a line: a colon for both, an apostrophe for the top one and a full stop for the bottom one, so the dots stay round in a terminal’s tall cells.';

/** The header's files, in the order the downloads list them. */
export const HEADER_FILES: readonly Omit<AsciiFile, 'bytes'>[] = [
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

export const ASCII_ARMILLARY_ID = 'ascii-armillary';
export const ASCII_ARMILLARY_TITLE = 'The ASCII armillary';
export const ASCII_ARMILLARY_LEAD =
  'The armillary below on the header’s grid of round dots, the globe 32 dots across, a dot wherever its lines cover half a cell. At rest it is the header’s globe dot for dot, and the lap loops with no seam.';

/** The ASCII armillary's files: dots on ink, dots on paper, and the still as text. */
export const ASCII_ARMILLARY_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-ascii-armillary-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-ascii-armillary-light.gif', label: 'GIF on paper', ground: 'On paper' },
  { file: 'gt-ascii-armillary.txt', label: 'The still as text', ground: '' },
];

export const ARMILLARY_ID = 'armillary';
export const ARMILLARY_TITLE = 'The armillary globe';
export const ARMILLARY_LEAD =
  'The logo as an armillary sphere. The ring holds still while the meridian turns about the poles, the G about the line of its bar and the T about its stem, each once and each starting half a second after the one before. The lap starts and ends on the logo, so the GIF loops with no seam.';

/** The armillary GIFs, on ink and on paper. */
export const ARMILLARY_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const RINGS_ID = 'ring-turn';
export const RINGS_TITLE = 'The ring turn';
export const RINGS_LEAD =
  'The armillary with its rings in place. The ring and the T hold still while the meridian and the G each turn once round their own rings, the meridian clockwise and the G the other way, so the meridian’s gap and the G’s mouth travel round them. The lap starts and ends on the logo.';

/** The ring turn's GIFs, on ink and on paper. */
export const RINGS_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-rings-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-rings-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const GIMBAL_ID = 'gimbal';
export const GIMBAL_TITLE = 'The gimbal';
export const GIMBAL_LEAD =
  'The armillary as a gimbal. The rings part, the ring outside as the still frame and the G inside, and each turns once on the one around it: the meridian about the vertical, hung on the frame at its poles, and the G about its bar on the axle the meridian carries, while the T holds level at the centre. The lap starts and ends on the logo.';

/** The gimbal's GIFs, on ink and on paper. */
export const GIMBAL_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const METAL_ID = 'gimbal-metal';
export const METAL_TITLE = 'The gimbal in metal';
export const METAL_LEAD =
  'The gimbal built as a solid and filmed: the meridian and the G as chrome rods, the frame engraved with a degree scale, the T as a brushed plate, and the axles and collars that hang each ring on the one outside it while they stand parted. A rim light finds the rods in the dark, the room’s light comes up, and the camera moves in close and low round the turning rings. As the rings close and the camera comes face on, the meridian and the G slow smoothly from their even turn to rest on the logo, its gaps and ends forming in the metal as they do. A light passes over the logo and the room goes dark again.';

/** The metal gimbal's films, on ink and on paper. */
export const METAL_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const PLAIN_ID = 'gimbal-metal-plain';
export const PLAIN_TITLE = 'The plain gimbal in metal';
export const PLAIN_LEAD =
  'The same film with the gimbal reduced to its rings and the T: the frame is a plain rod with no degree scale, no axles or collars join the rings while they stand parted, and the metal is a little rougher and the studio’s lights a little lower, so it shines less. The camera, the light and the turn into the logo are the same. Once the gimbal rests, a soft band of light crosses it from the bottom left to the top right and turns the metal it passes into the flat logo, which holds before the film loops.';

/** The plain metal gimbal's films, on ink and on paper. */
export const PLAIN_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-plain-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-plain-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const GLYPH_ID = 'gimbal-metal-glyph';
export const GLYPH_TITLE = 'The plain gimbal into glyphs';
export const GLYPH_LEAD =
  'The plain gimbal in metal with another ending. Once it rests on the logo, the metal gives way in soft patches to a field of glyphs from eight scripts, Han, Arabic, Devanagari, Cyrillic, Hangul, Greek, Thai and Latin, set on the logo’s own shape. The glyphs change script and slow, and the flat logo prints over them from the left, as the glyph field prints its word, then holds before the film loops.';

/** The glyph ending's films, on ink and on paper. */
export const GLYPH_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-metal-glyph-dark.mp4', label: 'MP4 on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-metal-glyph-light.mp4', label: 'MP4 on paper', ground: 'On paper' },
];

export const SPHERE_ID = 'gimbal-sphere';
export const SPHERE_TITLE = 'The gimbal on one sphere';
export const SPHERE_LEAD =
  'The gimbal with its rings kept at the logo’s size, all on one sphere inside the still frame. The meridian turns about the vertical and the G about its bar, and where they cross the meridian passes over the G while it faces the viewer and under it while it faces away, as in the logo. The T draws in to sit clear inside them. The lap starts and ends on the logo.';

/** The one-sphere gimbal's GIFs, on ink and on paper. */
export const SPHERE_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-sphere-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-sphere-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const STILL_ID = 'gimbal-still-t';
export const STILL_TITLE = 'The gimbal round a still T';
export const STILL_LEAD =
  'The one-sphere gimbal with the T held as the logo draws it for the whole lap, fixed to the still frame. The meridian and the G turn round it and pass behind it, so the T stays whole, and its bar stays joined to the meridian while the meridian is near its rest. The lap starts and ends on the logo.';

/** The still-T gimbal's GIFs, on ink and on paper. */
export const STILL_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-still-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-still-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const GLOBE_ID = 'gimbal-globe';
export const GLOBE_TITLE = 'The gimbal as a globe';
export const GLOBE_LEAD =
  'The logo read as what it draws: a globe of three rings on the T as its axis. The frame and the T hold still while the meridian turns about the vertical and the G about the bar. Each ring passes in front of the T or behind it as it stands, every crossing keeps the logo’s gap, and the line underneath is cut straight across. Lines are drawn only in whole pieces, so a gap never leaves a sliver, and a ring turned to face the viewer goes under the outer ring. The lap starts and ends on the logo.';

/** The globe gimbal's GIFs, on ink and on paper. */
export const GLOBE_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-globe-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-globe-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const PARTED_ID = 'gimbal-globe-parted';
export const PARTED_TITLE = 'The globe with its rings parted';
export const PARTED_LEAD =
  'The globe at the gimbal’s sizes. As the lap opens the outer ring grows, the G shrinks and the T draws in to sit inside the G, so the meridian and the G turn one inside the other within the still frame. The crossings follow the globe: each ring passes in front of the T or behind it as it stands, the meridian passes over the G where it faces the viewer, and every line is drawn in whole pieces. The rings close back onto the logo, so the lap starts and ends on it.';

/** The parted globe's GIFs, on ink and on paper. */
export const PARTED_FILES: readonly (Omit<AsciiFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-globe-parted-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-globe-parted-light.gif', label: 'GIF on paper', ground: 'On paper' },
];

export const BUILD_ID = 'build';
export const BUILD_TITLE = 'How it is built';
export const BUILD_LEAD = 'Four scripts write every file on this page, and none draws anything by hand.';

export const BUILD_PARTS: readonly { term: string; body: string }[] = [
  {
    term: 'pnpm build:ascii-header',
    body: 'Reads the globe’s path and the font, samples both onto the grid in scripts/build/ascii-header.json, and writes the three SVGs, the two PNGs and the plain text. It prints how many dots agree with the reference header: the globe agrees dot for dot.',
  },
  {
    term: 'pnpm build:ascii-armillary',
    body: 'Has Chrome draw the armillary’s frames on the header’s grid, gives a cell a dot where the lines cover half of it, draws the dots as the header’s PNG does, and encodes the lap with ffmpeg. Frames at rest take the header’s own dots. It needs no server.',
  },
  {
    term: 'pnpm build:armillary-gif',
    body: 'Moves the logo’s pieces through each version’s lap in scripts/build/armillary.json, the axis turn, the ring turn and the five gimbals, cuts each line where another passes over it as the logo does, has Chrome draw each frame or, for the gimbals, draws each pixel itself, and encodes each lap with ffmpeg in 16 grays and no dithering. At rest the pieces are the logo. It needs no server.',
  },
  {
    term: 'pnpm build:armillary-metal',
    body: 'Builds the gimbal’s pieces as detailed solids at the places the gimbal’s lap gives them, has three.js draw each frame in Chrome along a camera path and a lighting cue kept in armillary.json, settles the closing frames into the flat gimbal’s own, ends the plain films on the flat logo, one behind a sweep of light and one through a field of glyphs from the glyph field’s eight scripts, and encodes each film on both grounds with ffmpeg as H.264. It needs no server.',
  },
];

/** The toolbar's count of the page's sections. */
export const sectionsIn = (n: number) => `${n} ${n === 1 ? 'section' : 'sections'}`;

/** A file's size for a download link. */
export const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
