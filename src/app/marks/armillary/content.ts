/**
 * The words and the files of /marks/armillary: the logo read as an armillary sphere. The armillary loader and the ASCII loader live, the
 * armillary laps as GIFs, the armillary on the dot grid, and how they are built. The GIFs and the dot text are written by
 * scripts/build/armillary-gif.mjs and scripts/build/ascii-armillary.mjs into public/marks/armillary.
 */
import type { MarkFile } from '../MarkBook';

/** The public folder of the page's files. */
export const FILES = '/marks/armillary';

export const LOADER_ID = 'armillary-loader';
export const LOADER_TITLE = 'The armillary loader';
export const LOADER_LEAD =
  'An exploration that no surface uses as a loading state. The logo read as an armillary sphere. The ring is the outer ring seen face on, the meridian and the latitude are rings turned about their own axes, and the stem and the bar are those rings seen edge on. Once a lap the meridian and the G draw back, both rings swing out of their hinges, a full turn and a half turn, passing over and under as the logo’s own crossings do, and the logo draws back on.';

/** The beats of the armillary as rows of its timing table, from GtLogoArmillary.geometry.ts. */
export const armillaryRows = (beats: { rest: number; open: number; swing: number; close: number }): readonly { name: string; ms: number; note: string }[] => [
  { name: 'Rest', ms: Math.round(beats.rest * 1000), note: 'The still logo, its own path.' },
  { name: 'Open', ms: Math.round(beats.open * 1000), note: 'The meridian draws back along its oval and the G back from its tip into the right node, on the loader’s own layers, to the stand: the ring, the bar and the stem.' },
  { name: 'Swing', ms: Math.round(beats.swing * 1000), note: 'Both rings grow out of their hinges, the meridian turns a full turn about the polar axis and the latitude a half turn about the node axis, easing in and out, and they shrink back. The stand holds still.' },
  { name: 'Close', ms: Math.round(beats.close * 1000), note: 'Open run backward, landing on the logo.' },
];

/** The armillary loader at the sizes it is made for; below 32 px the logo's own loader runs instead. */
export const LOADER_SIZES: readonly { size: number; where: string }[] = [
  { size: 56, where: 'A prototype’s frame' },
  { size: 32, where: 'The smallest size it is made for' },
];

export const ASCII_LOADER_ID = 'ascii-loader';
export const ASCII_LOADER_TITLE = 'The ASCII loader';
export const ASCII_LOADER_LEAD =
  'An exploration that no surface uses as a loading state. The logo turned on its sphere and set in a monospace grid, 45 characters by 21 lines, from - to @ by how much of each cell the lines cover and how much light reaches them. The rings turn once a lap and pass behind the globe.';

export const ASCII_LOADER_NOTES: readonly string[] = [
  'The still holds for a second, then the meridian and the latitude each turn once in 2.5 seconds at 24 frames a second, and the lap lands on the still again.',
  'Under reduced motion both loaders show their still, the logo and the turned logo in ASCII, with their labels, and start no clock.',
  'The frames are written ahead of time by pnpm build:logo-ascii from the same sphere as the armillary, so a frame is 21 rows of text and the still is the same rows in every place it shows.',
  'Each row is a line of monospace text with its letters spaced to the grid’s cells, so any monospace face keeps the grid. The dots are the brand’s 4 by 4 dither screen in the ring’s hole.',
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


export const NESTED_ID = 'nested';
export const NESTED_TITLE = 'The rings nested';
export const NESTED_LEAD =
  'The armillary with its rings nested. The rings part, the ring outside as the still frame and the G inside, and each turns once on the one around it: the meridian about the vertical, held by the frame at its poles, and the G about its bar, carried round by the meridian, while the T holds level at the centre. The lap starts and ends on the logo.';

/** The nested rings' GIFs, on ink and on paper. */
export const NESTED_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const SPHERE_ID = 'nested-sphere';
export const SPHERE_TITLE = 'The nested rings on one sphere';
export const SPHERE_LEAD =
  'The nested rings kept at the logo’s size, all on one sphere inside the still frame. The meridian turns about the vertical and the G about its bar, and where they cross the meridian passes over the G while it faces the viewer and under it while it faces away, as in the logo. The T draws in to sit clear inside them. The lap starts and ends on the logo.';

/** The nested rings' GIFs on one sphere, on ink and on paper. */
export const SPHERE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-sphere-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-sphere-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const STILL_ID = 'nested-still-t';
export const STILL_TITLE = 'The nested rings round a still T';
export const STILL_LEAD =
  'The nested rings on one sphere with the T held as the logo draws it for the whole lap, fixed to the still frame. The meridian and the G turn round it and pass behind it, so the T stays whole, and its bar stays joined to the meridian while the meridian is near its rest. The lap starts and ends on the logo.';

/** The GIFs of the nested rings round a still T, on ink and on paper. */
export const STILL_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-still-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-still-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const GLOBE_ID = 'globe';
export const GLOBE_TITLE = 'The globe of three rings';
export const GLOBE_LEAD =
  'The logo read as what it draws: a globe of three rings on the T as its axis. The frame and the T hold still while the meridian turns about the vertical and the G about the bar. Each ring passes in front of the T or behind it as it stands, every crossing keeps the logo’s gap, and the line underneath is cut straight across. Lines are drawn only in whole pieces, so a gap never leaves a sliver, and a ring turned to face the viewer goes under the outer ring. The lap starts and ends on the logo.';

/** The globe's GIFs, on ink and on paper. */
export const GLOBE_FILES: readonly (Omit<MarkFile, 'bytes'> & { ground: string })[] = [
  { file: 'gt-armillary-gimbal-globe-dark.gif', label: 'GIF on ink', ground: 'On ink' },
  { file: 'gt-armillary-gimbal-globe-light.gif', label: 'GIF on paper', ground: 'On paper' },
];


export const PARTED_ID = 'globe-parted';
export const PARTED_TITLE = 'The globe with its rings parted';
export const PARTED_LEAD =
  'The globe at the nested rings’ sizes. As the lap opens the outer ring grows, the G shrinks and the T draws in to sit inside the G, so the meridian and the G turn one inside the other within the still frame. The crossings follow the globe: each ring passes in front of the T or behind it as it stands, the meridian passes over the G where it faces the viewer, and every line is drawn in whole pieces. The rings close back onto the logo, so the lap starts and ends on it.';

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
export const BUILD_LEAD = 'Four scripts write the loaders’ numbers and every file on this page, from the logo’s own lines on its sphere, and the loaders draw on one shared clock.';

export const BUILD_PARTS: readonly { term: string; body: string }[] = [
  {
    term: 'pnpm build:logo-armillary',
    body: 'Writes the numbers the armillary loader draws its beats from, src/components/brand/GtLogoArmillary.geometry.ts, from the logo motion’s own courses, so the loader opens and closes as the logo’s loader does.',
  },
  {
    term: 'pnpm build:logo-ascii',
    body: 'Turns the logo’s lines on their sphere and sets each frame of the ASCII loader in its 45 by 21 grid, src/components/brand/GtLogoAscii.frames.ts, fitted to the reference rendering’s glyph map.',
  },
  {
    term: 'pnpm build:armillary-gif',
    body: 'Moves the logo’s pieces through each version’s lap in scripts/build/armillary.json, the axis turn, the ring turn, the nested rings and the globes, cuts each line where another passes over it as the logo does, has Chrome draw each frame or, for the nested rings, draws each pixel itself, and encodes each lap with ffmpeg in 16 grays and no dithering. At rest the pieces are the logo. It needs no server.',
  },
  {
    term: 'pnpm build:ascii-armillary',
    body: 'Has Chrome draw the armillary’s frames on the header’s grid, gives a cell a dot where the lines cover half of it, draws the dots as the header’s PNG does, and encodes the lap with ffmpeg. Frames at rest take the header’s own dots. It needs no server.',
  },
  {
    term: 'The armillary reading',
    body: 'The meridian oval is a ring of radius 96.26 turned 57.81 degrees about the polar axis, and the latitude oval a ring of radius 96.25 turned 57.93 degrees about the node axis. Seen edge on, the two rings lie within 0.3 units of the stem and the bar.',
  },
  {
    term: 'Over and under',
    body: 'The meridian passes over everything wherever it faces the viewer and under everything wherever it faces away, and the latitude passes over the bar and the stem and under the meridian’s near half. The line underneath is cut by the line on top widened by 5.75 units each side, the mean of the logo’s gaps. The ring is never cut.',
  },
  {
    term: 'Seams',
    body: 'Every seam of the armillary’s lap is the logo, the stand, or a ring 0 long at its hinge, so no hand-off moves a pixel: Open and Close move the loader’s own layers, and the rings start and end inside the stand.',
  },
  {
    term: 'Script',
    body: 'The armillary and the ASCII loader draw with script on one shared animation clock. Before it runs they show their still, they write only what changes, and they stop out of view and under reduced motion.',
  },
];
