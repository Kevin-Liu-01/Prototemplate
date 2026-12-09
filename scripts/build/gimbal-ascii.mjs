#!/usr/bin/env node
/* oxlint-disable no-console -- a build step reporting to stdout. */
/**
 * Writes the gimbal in a 20-line character grid from scripts/build/gimbal-ascii.json: the live mark's gimbal (its pieces from
 * scripts/lib/armillary-pieces.mjs with the rings parted, seen through the live mark's idle camera from src/lib/gimbal/lines.ts) set as text
 * for a terminal and a page.
 *
 * Each solid is sampled as a rod of the logo's weight: the frame ring, the meridian and the G every 1.5 logo units along, the T as a plate
 * of points in the rings' plane. A cell samples a grid of points; a sample takes the nearest solid that covers it, unless another solid
 * nearer still passes within the json's halo of it, which leaves the gap the metal's hull cuts round a ring in front. The rod's normal
 * at the sample gives its light, so each ring reads round, lit from the upper left. A cell's glyph is the ASCII loader's ramp entry for
 * its ink share times its light.
 *
 * Frame 0 is the still, the idle mark's starting pose. The lap turns the G and the meridian a whole turn each, so it loops.
 *
 * The logo lap is the second: the flat logo, as the logo draws it with its gaps, held, then the nested GIF's own lap (the rings part, the
 * G and the meridian turn once each, the rings close) back onto the same logo. Its frames are the lap's flat ink coverage from
 * gimbalCoverage, the function the nested GIF is drawn with, cut into the same cells; the script stops unless its last frame is its first.
 *
 * It writes:
 *   src/components/brand/GimbalAscii.frames.ts   the frames of both laps for GimbalAscii, every distinct row once
 *   public/ascii/gimbal.txt                      the still as plain text
 *   public/ascii/gimbal-ansi.txt                 the still with 256-colour greys, for a dark terminal
 *   public/ascii/gimbal-logo.txt                 the logo as plain text, the logo lap's first frame
 *   public/ascii/gimbal-logo-ansi.txt            the logo with 256-colour greys
 *   public/ascii/gimbal.mjs                      a module with no dependencies that prints or turns the gimbal in a terminal
 *   public/ascii/gimbal.d.mts                    its types, for a CLI written in TypeScript
 *
 * Usage:
 *   node scripts/build/gimbal-ascii.mjs           (pnpm build:gimbal-ascii)
 *   node scripts/build/gimbal-ascii.mjs --check   exit 1 when a written file differs from what this writes
 *   node scripts/build/gimbal-ascii.mjs --print   print the still and the logo
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { helpIfAsked } from '../lib/help.mjs';
import { ROOT } from '../lib/root.mjs';

helpIfAsked(import.meta.url);

const CHECK = process.argv.includes('--check');
const C = JSON.parse(readFileSync(join(ROOT, 'scripts/build/gimbal-ascii.json'), 'utf8'));
const A = JSON.parse(readFileSync(join(ROOT, 'scripts/build/armillary.json'), 'utf8'));
const { angles, gimbalCoverage, pieces, SPHERE } = await import('../lib/armillary-pieces.mjs');
const { pose, track } = await import(new URL('../../src/lib/gimbal/motion.ts', import.meta.url).href);
const { cameraOf } = await import(new URL('../../src/lib/gimbal/lines.ts', import.meta.url).href);

const M = A.metal;
const V = A.versions[M.version];
const { cols: NC, rows: NR, aspect: ASPECT } = C.grid;
const [SX, SY] = C.grid.sample;
const W = SPHERE.weight;
const [yaw, pitch, roll, h, tx, ty, fov] = track(M.camera)(C.camera.at).map((v, i) => (i === 3 ? v * C.camera.widen : v));
const CAM = cameraOf({ yaw, pitch, roll, h, tx, ty, fov }, 1);
const L = (() => {
  const n = Math.hypot(...C.light);
  return C.light.map((v) => v / n);
})();
/** the T's normal, the world's z, on the screen's axes */
const T_NORMAL = [CAM.ax[2], CAM.ay[2], CAM.dir[2]];

/** Every solid of the gimbal at turns g and meridian as points on a canvas 1 across: place, depth, the rod's radius and its halo there. */
function solids(g, meridian) {
  const a = { ...angles(V, 0), g, meridian, nest: 1 };
  const f = pose(SPHERE, V.nest, pieces(A, 'gimbal', a, V.nest), a, false);
  const pts = [];
  const rod = (list, closed, solid) => {
    const m = list.length;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const [p, q] = [list[i], list[(i + 1) % m]];
      const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 1.5));
      /* an open line's last stretch takes its end point too */
      const end = !closed && i === m - 2 ? 1 : 0;
      for (let j = 0; j < n + end; j++) {
        const u = j / n;
        const s = CAM.project([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]);
        pts.push({ x: s.x, y: s.y, depth: s.depth, r: (W / 2) * s.k, halo: C.halo * s.k, solid, flat: false });
      }
    }
  };
  const ring = [];
  for (let i = 0; i < 720; i++) ring.push([f.ringR * Math.cos((i * Math.PI) / 360), f.ringR * Math.sin((i * Math.PI) / 360), 0]);
  rod(ring, true, 0);
  rod(f.meridian, false, 1);
  rod(f.g, false, 2);
  /* the T: a plate of points 2 units apart inside its outline */
  const T = f.t;
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = T.length - 1; i < T.length; j = i++) {
      const [xi, yi] = T[i];
      const [xj, yj] = T[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const xs = T.map((p) => p[0]);
  const ys = T.map((p) => p[1]);
  const step = 2;
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += step) {
    for (let y = Math.min(...ys); y <= Math.max(...ys); y += step) {
      if (!inside(x, y)) continue;
      const s = CAM.project([x, y, 0]);
      pts.push({ x: s.x, y: s.y, depth: s.depth, r: step * 0.75 * s.k, halo: (C.halo + step * 0.75) * s.k, solid: 3, flat: true });
    }
  }
  return pts;
}

/** The light at a sample on point p, offset (dx, dy) from it on the screen (y down). */
function light(p, dx, dy) {
  let n;
  if (p.flat) n = T_NORMAL[2] < 0 ? T_NORMAL.map((v) => -v) : T_NORMAL;
  else {
    const u = dx / p.r;
    const v = -dy / p.r;
    n = [u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))];
  }
  const nl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
  const spec = Math.max(0, 2 * nl * n[2] - L[2]) ** C.shine;
  return C.ambient + (1 - C.ambient) * (Math.max(0, nl) * C.diffuse + spec * C.specular);
}

/* the lap's turns, the still first */
const frames = Math.round(C.lap.seconds * C.lap.fps);
const turns = Array.from({ length: frames }, (_, i) => [C.still.g + (C.lap.turns.g * i) / frames, C.still.meridian + (C.lap.turns.meridian * i) / frames]);
const lap = turns.map(([g, m]) => solids(g, m));

/* scale the gimbal to reach the top and bottom rows over the whole lap, and centre it across */
let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
for (const pts of lap) {
  for (const p of pts) {
    x0 = Math.min(x0, p.x - p.r);
    x1 = Math.max(x1, p.x + p.r);
    y0 = Math.min(y0, p.y - p.r);
    y1 = Math.max(y1, p.y + p.r);
  }
}
const scale = (NR * ASPECT) / (y1 - y0);
const width = (x1 - x0) * scale;
if (width > NC) throw new Error(`build-gimbal-ascii: the gimbal is ${width.toFixed(1)} cells wide, more than the grid's ${NC}`);
const ox = (NC - width) / 2 - x0 * scale;
const oy = -y0 * scale;

/** One frame's rows from its points. */
function rowsOf(pts) {
  const B = 1;
  const grid = new Map();
  for (const p0 of pts) {
    const p = { ...p0, x: p0.x * scale + ox, y: p0.y * scale + oy, r: p0.r * scale, halo: p0.halo * scale };
    const key = `${Math.floor(p.x / B)},${Math.floor(p.y / B)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(p);
  }
  const rows = [];
  for (let r = 0; r < NR; r++) {
    let row = '';
    for (let c = 0; c < NC; c++) {
      let ink = 0;
      let lit = 0;
      for (let i = 0; i < SX; i++) {
        for (let j = 0; j < SY; j++) {
          const x = c + (i + 0.5) / SX;
          const y = (r + (j + 0.5) / SY) * ASPECT;
          let best = null;
          let near = null;
          const [bi, bj] = [Math.floor(x / B), Math.floor(y / B)];
          for (let di = -3; di <= 3; di++) {
            for (let dj = -3; dj <= 3; dj++) {
              for (const p of grid.get(`${bi + di},${bj + dj}`) ?? []) {
                const d = Math.hypot(x - p.x, y - p.y);
                if (d < p.r && (!best || p.depth < best.depth)) best = p;
                if (d < p.r + p.halo && (!near || p.depth < near.depth)) near = p;
              }
            }
          }
          if (!best) continue;
          /* the gap round a nearer solid */
          if (near && near.solid !== best.solid && near.depth < best.depth - 0.5) continue;
          ink++;
          lit += light(best, x - best.x, y - best.y);
        }
      }
      const share = ink / (SX * SY);
      if (share < C.floor) {
        row += ' ';
        continue;
      }
      const level = Math.min(1, (lit / ink) * Math.min(1, share * C.gain));
      row += C.ramp[C.cuts.filter((cut) => level >= cut).length];
    }
    rows.push(row);
  }
  return rows;
}

const all = lap.map(rowsOf);

/* the logo lap: the flat logo held, then the gimbal version's lap from the logo back to it, its coverage cut into the same cells */
const LOGO = C.logo;
const logoTimes = [
  ...Array.from({ length: Math.round(LOGO.hold * LOGO.fps) }, () => 0),
  ...Array.from({ length: Math.round(V.lap.seconds * LOGO.fps) }, (_, i) => i / LOGO.fps),
];
const LS = NR * SY;
const logoCols = LS / SX;
if (logoCols > NC || (NC - logoCols) % 2) throw new Error(`build-gimbal-ascii: the logo's ${logoCols} columns do not centre in ${NC}`);
const logoView = [128 - LOGO.side / 2, 128 - LOGO.side / 2, LOGO.side, LOGO.side];
const logoAll = logoTimes.map((s) => {
  const cov = gimbalCoverage(A, angles(V, s), V.nest, logoView, LS);
  const rows = [];
  for (let r = 0; r < NR; r++) {
    let row = ' '.repeat((NC - logoCols) / 2);
    for (let c = 0; c < logoCols; c++) {
      let sum = 0;
      for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) sum += cov[(r * SY + j) * LS + c * SX + i];
      const share = sum / (SX * SY);
      row += share < C.floor ? ' ' : C.ramp[C.cuts.filter((cut) => Math.min(1, share * C.gain) >= cut).length];
    }
    rows.push(row.padEnd(NC));
  }
  return rows;
});
if (logoAll.at(-1).join('\n') !== logoAll[0].join('\n')) throw new Error('build-gimbal-ascii: the logo lap does not end on its first frame');

/* rows are stored once each, for both laps, and frames as indices into them */
const table = [];
const index = new Map();
const idsOf = (frames) =>
  frames.map((rows) =>
    rows.map((row) => {
      if (!index.has(row)) {
        index.set(row, table.length);
        table.push(row);
      }
      return index.get(row);
    })
  );
const ids = idsOf(all);
const logoIds = idsOf(logoAll);

const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const still = all[0];
const trim = (rows) => rows.map((row) => row.trimEnd());
const sgr = (rows) =>
  rows
    .map((row) => {
      let out = '';
      let last = -1;
      for (const ch of row.trimEnd()) {
        const k = C.ramp.indexOf(ch);
        if (k >= 0 && k !== last) out += `\x1b[38;5;${C.ansi[k]}m`;
        if (k >= 0) last = k;
        out += ch;
      }
      return out + (last >= 0 ? '\x1b[0m' : '');
    })
    .join('\n');

const HEAD = 'Written by pnpm build:gimbal-ascii (scripts/build/gimbal-ascii.mjs) from scripts/build/gimbal-ascii.json. Do not edit by hand.';
const files = {};

files['src/components/brand/GimbalAscii.frames.ts'] = [
  `/* ${HEAD} */`,
  '',
  '/**',
  ` * The gimbal in a ${NC} by ${NR} character grid, its rings parted and lit from the upper left. \`table\` holds every distinct row once and`,
  ' * each of `frames` one frame as indices into it: frame 0 is the still, and the lap turns the G and the meridian a whole turn each at',
  ' * `fps`, its last frame running into its first. `logo` is the second lap at its own `fps`: the flat logo held, then the rings part,',
  ' * turn and close back onto the logo, its last frame its first. `ramp` runs from the least ink to the most, and `ansi` gives each of',
  ' * its glyphs a 256-colour grey for a dark terminal.',
  ' */',
  'export const GIMBAL_ASCII = {',
  `  cols: ${NC},`,
  `  rows: ${NR},`,
  `  fps: ${C.lap.fps},`,
  `  ramp: ${q(C.ramp)},`,
  `  ansi: [${C.ansi.join(', ')}] as readonly number[],`,
  `  table: [\n${table.map((row) => `    ${q(row)},`).join('\n')}\n  ] as readonly string[],`,
  `  frames: [\n${ids.map((f) => `    [${f.join(', ')}],`).join('\n')}\n  ] as readonly (readonly number[])[],`,
  '  logo: {',
  `    fps: ${LOGO.fps},`,
  `    frames: [\n${logoIds.map((f) => `      [${f.join(', ')}],`).join('\n')}\n    ] as readonly (readonly number[])[],`,
  '  },',
  '} as const;',
  '',
].join('\n');

files['public/ascii/gimbal.txt'] = `${trim(still).join('\n')}\n`;
files['public/ascii/gimbal-ansi.txt'] = `${sgr(still)}\n`;
files['public/ascii/gimbal-logo.txt'] = `${trim(logoAll[0]).join('\n')}\n`;
files['public/ascii/gimbal-logo-ansi.txt'] = `${sgr(logoAll[0])}\n`;

files['public/ascii/gimbal.mjs'] = `#!/usr/bin/env node
// The General Translation gimbal in ${NR} lines of text. ${HEAD}
//
//   node gimbal.mjs            print the still
//   node gimbal.mjs --color    print it in greys, for a dark terminal
//   node gimbal.mjs --spin     turn the rings in place until Ctrl-C (add --color for greys)
//   node gimbal.mjs --logo     the logo, then the rings part, turn and close back onto the logo, until Ctrl-C
//
// Or import it: frame(i) gives frame i's rows, text(i) and ansi(i) the frame as one string.
// Each takes the lap as a second argument: 'turn' (the default) or 'logo'.
// It has no dependencies.

export const GIMBAL = {
  cols: ${NC},
  rows: ${NR},
  fps: ${C.lap.fps},
  ramp: ${JSON.stringify(C.ramp)},
  ansi: ${JSON.stringify(C.ansi)},
  table: [
${table.map((row) => `    ${JSON.stringify(row)},`).join('\n')}
  ],
  logo: {
    fps: ${LOGO.fps},
    frames: [
${logoIds.map((f) => `      [${f.join(', ')}],`).join('\n')}
    ],
  },
  frames: [
${ids.map((f) => `    [${f.join(', ')}],`).join('\n')}
  ],
};

/** Frame i's rows of the lap, each GIMBAL.cols characters: in 'turn' frame 0 is the still, in 'logo' it is the logo. */
export function frame(i = 0, lap = 'turn') {
  const frames = lap === 'logo' ? GIMBAL.logo.frames : GIMBAL.frames;
  const n = frames.length;
  return frames[((i % n) + n) % n].map((id) => GIMBAL.table[id]);
}

/** Frame i of the lap as plain text, trailing spaces trimmed. */
export function text(i = 0, lap = 'turn') {
  return frame(i, lap).map((row) => row.trimEnd()).join('\\n');
}

/** Frame i of the lap with 256-colour greys, for a dark terminal. */
export function ansi(i = 0, lap = 'turn') {
  return frame(i, lap)
    .map((row) => {
      let out = '';
      let last = -1;
      for (const ch of row.trimEnd()) {
        const k = GIMBAL.ramp.indexOf(ch);
        if (k >= 0 && k !== last) out += \`\\x1b[38;5;\${GIMBAL.ansi[k]}m\`;
        if (k >= 0) last = k;
        out += ch;
      }
      return out + (last >= 0 ? '\\x1b[0m' : '');
    })
    .join('\\n');
}

const run = typeof process !== 'undefined' && process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (run) {
  const color = process.argv.includes('--color');
  const lap = process.argv.includes('--logo') ? 'logo' : 'turn';
  const fps = lap === 'logo' ? GIMBAL.logo.fps : GIMBAL.fps;
  const draw = (i) => (color ? ansi : text)(i, lap);
  if (!(lap === 'logo' || process.argv.includes('--spin')) || !process.stdout.isTTY) {
    process.stdout.write(draw(0) + '\\n');
  } else {
    let i = 0;
    const out = process.stdout;
    const stop = () => {
      clearInterval(timer);
      out.write('\\x1b[?25h\\n');
      process.exit(0);
    };
    out.write('\\x1b[?25l' + draw(0).split('\\n').map((row) => row + '\\x1b[K').join('\\n'));
    const timer = setInterval(() => {
      i += 1;
      out.write(\`\\r\\x1b[\${GIMBAL.rows - 1}A\` + draw(i).split('\\n').map((row) => row + '\\x1b[K').join('\\n'));
    }, 1000 / fps);
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
  }
}
`;

files['public/ascii/gimbal.d.mts'] = `// The types of gimbal.mjs. ${HEAD}
export declare const GIMBAL: {
  cols: number;
  rows: number;
  fps: number;
  ramp: string;
  ansi: number[];
  table: string[];
  frames: number[][];
  logo: { fps: number; frames: number[][] };
};
/** 'turn' turns the parted rings from the still; 'logo' holds the logo, turns the rings and lands on the logo. */
export type Lap = 'turn' | 'logo';
/** Frame i's rows of the lap, each GIMBAL.cols characters: in 'turn' frame 0 is the still, in 'logo' it is the logo. */
export declare function frame(i?: number, lap?: Lap): string[];
/** Frame i of the lap as plain text, trailing spaces trimmed. */
export declare function text(i?: number, lap?: Lap): string;
/** Frame i of the lap with 256-colour greys, for a dark terminal. */
export declare function ansi(i?: number, lap?: Lap): string;
`;

let stale = false;
for (const [rel, text] of Object.entries(files)) {
  const path = join(ROOT, rel);
  let old = null;
  try {
    old = readFileSync(path, 'utf8');
  } catch {
    old = null;
  }
  if (old === text) continue;
  if (CHECK) {
    console.error(`build-gimbal-ascii: ${rel} is stale; run pnpm build:gimbal-ascii`);
    stale = true;
    continue;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  console.log(`build-gimbal-ascii: wrote ${rel}`);
}
console.log(
  `build-gimbal-ascii: ${NC} by ${NR}, the gimbal ${width.toFixed(1)} cells wide; ${frames} frames, the logo lap ${logoAll.length}, ${table.length} distinct rows`
);
if (process.argv.includes('--print')) console.log([still, logoAll[0]].map((rows) => rows.map((row) => `|${row}|`).join('\n')).join('\n\n'));
if (stale) process.exit(1);
