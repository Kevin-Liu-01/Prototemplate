/**
 * The metal gimbal's motion and its endings: the curves its camera and
 * light run on, the even turn that slows on a smoothstep into the logo, the
 * same turn run backwards out of it, the pose that sets the gimbal's pieces
 * in three.js's axes, the two endings of the films that turn the resting
 * metal into the flat logo, the live gimbal's own transitions (LIVE), and
 * the carry that bends any move round from the speed on screen. One source for pnpm build:armillary-metal, which draws the
 * endings pixel by pixel, and the live GimbalMetal, which draws them on a
 * canvas. It imports nothing at run time, so Node loads it as written; the
 * glyphs come in from the glyph field's inventory (src/lib/glyph-inventory.ts).
 *
 * The light sweep: a soft band of light crosses the logo from the bottom
 * left to the top right on a smoothstep, and behind it the metal is the flat
 * logo; the band glows on the mark alone.
 *
 * The glyphs, as a sheet of type cut out by the logo: the whole frame is
 * packed with square boxes of three sizes that never overlap (glyphSheet),
 * each holding one glyph fitted inside it (src/lib/gimbal/sheet.ts), and the
 * logo's outline cuts the sheet, so a glyph at the logo's edge is cut off
 * and never moved or shrunk. Over break the metal gives way in soft patches
 * as each box's glyph appears; the glyphs change script, quickly and then
 * slower, each on its own phase, inside their own boxes; over print a front
 * crosses the mark from the left, laying the flat logo down and taking the
 * glyphs it passes. The ASCII styles keep one glyph to a cell of their grid
 * (glyphCells and glyphsAt), which drift a fraction of a cell and back.
 */
import type { GimbalFrame, Vec3 } from './scene';

/**
 * How far a line drawing has changed at `v` (0 to 1) of a change a lit gimbal fades through: a line takes no grey, so it switches over a
 * short middle stretch, and a fade never shows two drawings at once.
 */
export const crisp = (v: number) => smooth(0.46, 0.54, v);

export const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/**
 * A curve through the keys [[t, v1, v2, ...], ...]: each column a monotone
 * cubic (Fritsch and Carlson), so a value moves smoothly through its keys
 * and never overshoots between them.
 */
export function track(keys: number[][]): (t: number) => number[] {
  const ts = keys.map((k) => k[0]);
  const cols = keys[0].length - 1;
  const slopes = Array.from({ length: cols }, (_, c) => {
    const v = keys.map((k) => k[c + 1]);
    const d = ts.slice(1).map((t, i) => (v[i + 1] - v[i]) / (t - ts[i]));
    const m = v.map((_, i) => (i === 0 ? d[0] : i === v.length - 1 ? d[d.length - 1] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < d.length; i++) {
      if (d[i] === 0) {
        m[i] = m[i + 1] = 0;
        continue;
      }
      const [a, b] = [m[i] / d[i], m[i + 1] / d[i]];
      const h = Math.hypot(a, b);
      if (h > 3) [m[i], m[i + 1]] = [(3 * a * d[i]) / h, (3 * b * d[i]) / h];
    }
    return m;
  });
  return (t) => {
    if (t <= ts[0]) return keys[0].slice(1);
    if (t >= ts[ts.length - 1]) return keys[keys.length - 1].slice(1);
    const i = ts.findIndex((x, j) => t >= x && t <= ts[j + 1]);
    const h = ts[i + 1] - ts[i];
    const u = (t - ts[i]) / h;
    return slopes.map((m, c) => {
      const [p, q] = [keys[i][c + 1], keys[i + 1][c + 1]];
      return (2 * u ** 3 - 3 * u ** 2 + 1) * p + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * q + (u ** 3 - u ** 2) * h * m[i + 1];
    });
  };
}

/** How far a turn at `speed` that slows on 1 - smoothstep over `brake` seconds has gone `u` (0 to 1) of the way through: speed and slowing both end at 0. */
export const braked = (speed: number, brake: number, u: number) => speed * brake * (u - u ** 3 + u ** 4 / 2);

/** How far a turn from rest that gathers speed on a smoothstep over `ramp` seconds to `speed` has gone at `t`: the brake run backwards. */
export const ramped = (speed: number, ramp: number, t: number) => {
  if (t <= 0) return 0;
  if (t >= ramp) return speed * (t - ramp / 2);
  const u = t / ramp;
  return speed * ramp * (u ** 3 - u ** 4 / 2);
};

/**
 * One ring's turn in degrees at second `t`: `deg` in all, at one speed from `from`, then over the last `brake` seconds before `to` at that speed
 * times 1 - smoothstep, so it ends at rest with no speed and no slowing left. 0 from `to` on, the logo.
 */
export function turnAt(deg: number, from: number, to: number, brake: number, t: number) {
  const speed = deg / (to - from - brake / 2);
  if (t >= to) return 0;
  if (t <= to - brake) return speed * Math.max(0, t - from);
  return speed * (to - brake - from) + braked(speed, brake, (t - (to - brake)) / brake);
}

/**
 * How far (0 to 1) a ring has gone `u` (0 to 1) of the way through a settle that sets off at slope `s0` (its speed times the settle's seconds
 * over its distance, 0 to 3) and comes to rest with no speed and no slowing left, as the films' brake does: the quartic with those ends, which
 * never runs past its end while s0 is 3 or less.
 */
export const settle = (s0: number, u: number) => {
  const v = Math.min(1, Math.max(0, u));
  return s0 * v + (6 - 3 * s0) * v ** 2 + (3 * s0 - 8) * v ** 3 + (3 - s0) * v ** 4;
};

/**
 * The settle that brings a ring turning at `speed` degrees a second, now at `angle`, to rest on the logo (a whole number of turns) in `seconds`:
 * the degrees left, always the way it turns and far enough that it never has to speed past three times its own speed's share.
 */
export function settleTo(angle: number, speed: number, seconds: number) {
  const dir = Math.sign(speed) || 1;
  const at = (((angle * dir) % 360) + 360) % 360;
  let left = (360 - at) % 360;
  while (left < (Math.abs(speed) * seconds) / 3) left += 360;
  return { degrees: left * dir, s0: left ? (Math.abs(speed) * seconds) / left : 0 };
}

/**
 * What a move that sets off at `v0` units a second adds to a plan that starts at rest, `t` seconds in: 0 at both ends, its slope `v0` at the
 * start and 0 from `tau` on. Added to every channel of a new plan, it carries the speed on screen into the plan, so a press in the middle of
 * a move bends the move round and never jumps or steps its speed.
 */
export const carry = (v0: number, tau: number, t: number) => (t <= 0 || t >= tau ? 0 : v0 * t * (1 - t / tau) ** 2);

/** How far a turn going at `v0` a second has gone at `t` when its speed changes to `v1` on a smoothstep over `ramp` seconds: ramped from any speed. */
export const respeed = (v0: number, v1: number, ramp: number, t: number) => v0 * t + ramped(v1 - v0, ramp, Math.max(0, t));

/**
 * The live gimbal's own transitions, on the 0.5 s beat. `turn`: the rings settle one at a time, the frame ring first and the G inside it after
 * a rest. `trace`: a hairline `hair` CSS px wide runs round each of the logo's outlines at once and rests on the beat, then thickens inward until
 * the ink fills the logo, its half on the ground narrowing into the outline. `dither`: the metal turns to ink cell by cell in the order of the 8 by 8 Bayer screen, on one grid, as a 1-bit tone mix, `cell` CSS px
 * a cell.
 */
export const LIVE = {
  turn: { rest: 0.25, seconds: [1.6, 2.6] as const },
  trace: { draw: [0, 1] as const, fill: [1.5, 2] as const, hair: 2 },
  dither: { mix: [0, 1] as const, cell: 2 },
};

type Point = { x: number; y: number; z: number };
type Sphere = { centre: readonly [number, number]; meridian: { r: number }; ring: number };
type Nest = { ring?: number; meridian?: number };

/**
 * The gimbal's pieces (armillary-pieces.mjs) set in three.js's axes for the scene, with the axles that hang the meridian on the frame at its poles
 * and the G on the meridian, where the G crosses its bar's level, while the rings stand parted.
 */
export function pose(S: Sphere, nest: Nest, P: { meridian: Point[]; g: Point[]; t: Point[] }, a: { nest: number }, axles: boolean): Pick<GimbalFrame, 'meridian' | 'g' | 't' | 'axles' | 'nest' | 'ringR'> {
  const [CX, CY] = S.centre;
  const map = (p: Point): Vec3 => [p.x - CX, -(p.y - CY), p.z];
  const merR = S.meridian.r + (nest.meridian ?? 0) * a.nest;
  const ringR = S.ring + (nest.ring ?? 0) * a.nest;
  const g = P.g.map(map);
  const out: [Vec3, Vec3][] = [];
  if (axles && a.nest > 0) {
    for (const y of [1, -1]) out.push([[0, y * merR, 0], [0, y * ringR, 0]]);
    const at = g.reduce((b, p) => (Math.abs(p[1]) < Math.abs(b[1]) ? p : b));
    const r = Math.hypot(at[0], at[2]);
    for (const k of [1, -1]) out.push([[k * at[0], 0, k * at[2]], [(k * at[0] * merR) / r, 0, (k * at[2] * merR) / r]]);
  }
  return { meridian: P.meridian.map(map), g, t: P.t.map(map), axles: out, nest: a.nest, ringR };
}


/** The light sweep's numbers: its seconds, its band's width along the diagonal and its glow. */
export type SweepEnding = { sweep: [number, number]; band: number; glow: number };

/** The glyph ending's numbers, its pitch and size in px of a film `size` px across. */
export type GlyphEnding = {
  break: [number, number];
  print: [number, number];
  turns: number;
  drift: number;
  pitch: number;
  size: number;
  patch: number;
  /** the sheet the logo cuts its glyphs from (glyphSheet) */
  sheet: GlyphSheet;
};

/**
 * The glyph sheet, in px of a film `size` px across: `unit` is the side of its largest boxes, `whole` the share of those left whole, and
 * `fine` the share of the half boxes cut again into quarters.
 */
export type GlyphSheet = { unit: number; whole: number; fine: number };

/** One box of the glyph sheet: its top left corner and its side in px, and its number, which picks its glyphs. */
export type SheetBox = { x: number; y: number; s: number; k: number };

/** how far a point lies along the sweep's diagonal of a square `side` across, 0 at the bottom left corner and 1 at the top right */
export const alongAt = (x: number, y: number, side: number) => (x + (side - 1 - y)) / (2 * (side - 1));

/**
 * The sweep at second `t`, for a mark that runs from `lo` to `hi` along the diagonal: the front's place, the glow's strength, and for a point
 * `along` the diagonal how far it is flat and how much light it takes.
 */
export function sweepAt(F: SweepEnding, t: number, lo: number, hi: number) {
  const pos = lo - F.band + smooth(F.sweep[0], F.sweep[1], t) * (hi - lo + 2 * F.band);
  const glow = F.glow * smooth(F.sweep[0], F.sweep[0] + 0.3, t) * (1 - smooth(F.sweep[1] - 0.3, F.sweep[1], t));
  return {
    pos,
    glow,
    flat: (along: number) => 1 - smooth(pos - F.band / 2, pos + F.band / 2, along),
    light: (along: number) => glow * Math.exp(-(((along - pos) / (F.band * 0.6)) ** 2)),
  };
}

/** a number in [0, 1) for the integers given, the same on every run */
export const hash = (...n: number[]) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ (v | 0), 16777619) ^ (h >>> 13);
  return ((h >>> 0) % 100003) / 100003;
};

/** smooth value noise in [0, 1], one value per whole coordinate, eased between them */
export function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((w) => w * w * (3 - 2 * w));
  const a = hash(i, j, 11) + (hash(i + 1, j, 11) - hash(i, j, 11)) * u;
  const b = hash(i, j + 1, 11) + (hash(i + 1, j + 1, 11) - hash(i, j + 1, 11)) * u;
  return a + (b - a) * v;
}

export type GlyphCell = { i: number; j: number; cx: number; cy: number };

/**
 * The cells a glyph stands on, row by row, in a square `side` px across that films `G` would draw `film` px across: each cell whose centre and
 * the points half a glyph (less a quarter cell) round it lie on the mark, as the field insets its edge glyphs by half a glyph.
 */
export function glyphCells(G: GlyphEnding, side: number, film: number, on: (x: number, y: number) => boolean): { cells: GlyphCell[]; pitch: number; size: number } {
  const pitch = (G.pitch * side) / film;
  const size = (G.size * side) / film;
  const inset = size / 2 - pitch / 4;
  const cols = Math.ceil(side / pitch);
  const cells: GlyphCell[] = [];
  for (let j = 0; j * pitch < side; j++)
    for (let i = 0; i < cols; i++) {
      const [cx, cy] = [i * pitch + pitch / 2, j * pitch + pitch / 2];
      if (
        ![
          [0, 0],
          [inset, 0],
          [-inset, 0],
          [0, inset],
          [0, -inset],
        ].every(([dx, dy]) => on(cx + dx, cy + dy))
      )
        continue;
      cells.push({ i, j, cx, cy });
    }
  return { cells, pitch, size };
}

/**
 * The glyph ending's clock at second `t` over a mark that runs from `left` to `right` px, for glyphs on a grid `pitch` px apart: how far a
 * glyph whose patch breaks at `r` has appeared, the order the patches break in, how far a point is printed flat, the turns of script so far
 * and how far a glyph has drifted.
 */
function endingClock(G: GlyphEnding, t: number, pitch: number, left: number, right: number) {
  const u = (t - G.break[0]) / (G.break[1] - G.break[0]);
  const appear = (r: number) => smooth(0, 1, (u - r * 0.75) / 0.25);
  /* the order the mark breaks in: a soft noise some cells across, so the metal gives way in soft patches and never in squares */
  const order = (x: number, y: number) => noise(x / (G.patch * pitch), y / (G.patch * pitch));
  const band = 3 * pitch;
  const front = left - band + smooth(G.print[0], G.print[1], t) * (right - left + 2 * band);
  const printed = (x: number) => 1 - smooth(front - band, front + band, x);
  /* the scripts change quickly at first and slower until the print begins, each glyph on its own phase, so they never all change at once */
  const settle = Math.min(1, Math.max(0, (t - G.break[0]) / (G.print[0] - G.break[0])));
  const turned = G.turns * (1 - (1 - settle) ** 3);
  const reach = G.drift * pitch * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - G.break[0]) / (G.print[1] - G.break[0]))));
  return { appear, order, printed, turned, reach, gone: (x: number, y: number) => appear(order(x, y)) };
}

/**
 * The ASCII styles' glyph ending at second `t` over a mark that runs from `left` to `right` px: each glyph as [x, y, character, alpha], one
 * to a cell, how far a point is printed flat, and how far the metal at a point has given way.
 */
export function glyphsAt(G: GlyphEnding, t: number, cells: GlyphCell[], pitch: number, left: number, right: number, inventory: readonly string[]) {
  const { appear, order, printed, turned, reach, gone } = endingClock(G, t, pitch, left, right);
  const list: [number, number, string, number][] = [];
  for (const { i, j, cx, cy } of cells) {
    const a = appear(Math.min(1, order(cx, cy) + 0.12 * hash(i, j))) * (1 - printed(cx));
    if (a < 0.01) continue;
    const angle = hash(i, j, 7) * 2 * Math.PI;
    const ch = inventory[Math.floor(hash(i, j, Math.floor(turned + hash(i, j, 3))) * inventory.length)];
    list.push([cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach, ch, a]);
  }
  return { list, printed, gone };
}

/**
 * The glyph sheet over a square `side` px across that films `G` would draw `film` px across: the frame packed with square boxes that never
 * overlap, each a unit box left whole or cut into four halves, and each half left whole or cut into four quarters, so the sheet holds three
 * sizes packed edge to edge. Only the boxes that `touches` (a box's corners, in px) finds on the mark are kept, since the logo cuts away the
 * rest.
 */
export function glyphSheet(S: GlyphSheet, side: number, film: number, touches: (x0: number, y0: number, x1: number, y1: number) => boolean): SheetBox[] {
  const unit = (S.unit * side) / film;
  const boxes: SheetBox[] = [];
  const keep = (x: number, y: number, s: number) => {
    if (touches(x, y, x + s, y + s)) boxes.push({ x, y, s, k: boxes.length });
  };
  const cols = Math.ceil(side / unit);
  for (let j = 0; j < cols; j++)
    for (let i = 0; i < cols; i++) {
      const [x, y] = [i * unit, j * unit];
      if (hash(i, j, 21) < S.whole) {
        keep(x, y, unit);
        continue;
      }
      for (let q = 0; q < 4; q++) {
        const [hx, hy, h] = [x + (q % 2) * (unit / 2), y + Math.floor(q / 2) * (unit / 2), unit / 2];
        if (hash(i, j, 22 + q) >= S.fine) {
          keep(hx, hy, h);
          continue;
        }
        for (let r = 0; r < 4; r++) keep(hx + (r % 2) * (h / 2), hy + Math.floor(r / 2) * (h / 2), h / 2);
      }
    }
  return boxes;
}

/**
 * The sheet's glyphs at second `t` over a mark that runs from `left` to `right` px: each as [x, y, side, character, alpha], the box it is
 * fitted into, with how far a point is printed flat and how far the metal at a point has given way. A glyph never leaves its box.
 */
export function sheetAt(G: GlyphEnding, t: number, boxes: readonly SheetBox[], pitch: number, left: number, right: number, inventory: readonly string[]) {
  const { appear, order, printed, turned, gone } = endingClock(G, t, pitch, left, right);
  const list: [number, number, number, string, number][] = [];
  for (const { x, y, s, k } of boxes) {
    const [cx, cy] = [x + s / 2, y + s / 2];
    const a = appear(Math.min(1, order(cx, cy) + 0.12 * hash(k, 5))) * (1 - printed(cx));
    if (a < 0.01) continue;
    const ch = inventory[Math.floor(hash(k, 9, Math.floor(turned + hash(k, 3))) * inventory.length)];
    list.push([x, y, s, ch, a]);
  }
  return { list, printed, gone };
}

/** The faces the glyphs are set in: Katagami Text and its companions, then the system's faces for any script they lack. */
export const GLYPH_FAMILY = 'KT, KTA, KTD, KSC, KKR, "Hiragino Sans", "Apple SD Gothic Neo", Thonburi, "Kohinoor Devanagari", "Geeza Pro", sans-serif';
/** Katagami Text and its companions by the names GLYPH_FAMILY gives them, each a file under public/fonts/katagami. */
export const GLYPH_FACES: readonly [string, string][] = [
  ['KT', 'KatagamiText.woff2'],
  ['KTA', 'KatagamiText-arabic.woff2'],
  ['KTD', 'KatagamiText-devanagari.woff2'],
  ['KSC', 'KatagamiCJKSC-press.woff2'],
  ['KKR', 'KatagamiCJKKR-press.woff2'],
];

/** One cell of the ASCII gimbal as the grid samples it: the light of the metal there, how far it has turned flat, and how much of it the mark covers. */
export type CellSample = { tone: number; flat: number; mark: number; weight?: number; near?: boolean };

/**
 * The typed gimbal's hand-over to the vector mark. A character cell near the mark (markReach) clears over the first `clear` of its turn to
 * flat, and the vector mark inks in over the rest, from `ink`, so a character and the mark never stand in one place and no character shows
 * past the mark's edges. `margin` is how far past its cell, as a share of the pitch, a character's box is taken to reach: a typed character
 * is set a little over the pitch, and the margin leaves a clear gap round the strokes.
 */
export const HANDOVER = { clear: 0.4, ink: 0.35, margin: 0.25 };
/** How much of a near cell's character is left at `flat`. */
export const clearAt = (flat: number) => 1 - smooth(0, HANDOVER.clear, flat);
/** How far the vector mark has inked in at `flat`. */
export const inkAt = (flat: number) => smooth(HANDOVER.ink, 1, flat);

/**
 * Whether a box, by its corners in px, holds any pixel the mark covers to at least `floor` (0 to 1), in a square `side` px across. `alpha`
 * is the mark's cover at a pixel; a summed table of the covered pixels answers each box at once.
 */
export function touchesOf(alpha: (x: number, y: number) => number, side: number, floor: number) {
  const n = side + 1;
  const sum = new Uint32Array(n * n);
  for (let y = 0; y < side; y++) {
    let row = 0;
    for (let x = 0; x < side; x++) {
      row += alpha(x, y) >= floor ? 1 : 0;
      sum[(y + 1) * n + x + 1] = sum[y * n + x + 1] + row;
    }
  }
  const clamp = (v: number) => Math.max(0, Math.min(side, Math.round(v)));
  return (x0: number, y0: number, x1: number, y1: number) => {
    const [a, b, c, d] = [clamp(x0), clamp(y0), clamp(x1), clamp(y1)];
    return sum[d * n + c] - sum[b * n + c] - sum[d * n + a] + sum[b * n + a] > 0;
  };
}

/**
 * Whether each cell of the ASCII grid lies near the mark: true where the cell's box, grown by the hand-over's margin, touches the mark, so its
 * character clears as the mark inks in. `alpha` is the mark's cover at a pixel, 0 to 1, and touchesOf answers each box.
 */
export function markReach(alpha: (x: number, y: number) => number, side: number, pitch: number) {
  const any = touchesOf(alpha, side, 0.02);
  const cols = Math.ceil(side / pitch);
  const g = HANDOVER.margin;
  const near = new Uint8Array(cols * cols);
  for (let j = 0; j < cols; j++) for (let i = 0; i < cols; i++) near[j * cols + i] = any((i - g) * pitch, (j - g) * pitch, (i + 1 + g) * pitch, (j + 1 + g) * pitch) ? 1 : 0;
  return (x: number, y: number) => near[Math.min(cols - 1, Math.floor(y / pitch)) * cols + Math.min(cols - 1, Math.floor(x / pitch))] === 1;
}

/**
 * The ASCII gimbal: the frame cut into cells at the glyph field's pitch (the glyph ending's own cells), each drawn as one round dot in the
 * family of the dot-matrix header (scripts/build/ascii-header.json: `dot` is a full dot's diameter as a share of the pitch, `threshold` the
 * share of a cell the mark must cover to take one). A dot's area follows the metal's light in its cell, a flat cell takes a full dot where the
 * mark covers it and none where it does not, and a cell a glyph of the ending stands on shows the glyph instead, so the glyphs land in the dots'
 * own cells. Returns the dots as [x, y, radius] and the glyphs as [x, y, character, alpha], each at its cell's centre.
 *
 * Given `ramp`, each cell is a typed character instead of a dot, as the ASCII loader sets them (scripts/build/logo-ascii.json): a cell whose
 * level, the same share a dot's area takes, reaches `floor` takes the ramp's entry above as many of `cuts` as the level reaches, so a cell
 * on the flat logo takes the ramp's last and densest character. Those come back as `typed`, [x, y, character], and `dots` is empty.
 * With the ramp's `handover`, flat cells take no character: a cell's level is its light where it has not yet turned flat, so the characters
 * step down the ramp and clear, and a cell near the mark (`near`, from markReach) clears on HANDOVER's lead, glyphs and all, before the
 * vector mark the caller draws (through inkAt) inks in, so none shows past its edges and every character has gone once the mark has printed.
 */
export function asciiCells(
  side: number,
  pitch: number,
  grid: { dot: number; threshold: number; gamma?: number; ramp?: { chars: string; cuts: readonly number[]; floor: number; handover?: boolean } },
  sample: (x: number, y: number) => CellSample,
  glyphs: readonly [number, number, string, number][] = [],
) {
  const cols = Math.ceil(side / pitch);
  const full = (pitch * grid.dot) / 2;
  const at = new Map<number, [string, number]>();
  for (const [x, y, ch, a] of glyphs) {
    const k = Math.floor(y / pitch) * cols + Math.floor(x / pitch);
    const was = at.get(k);
    if (!was || was[1] < a) at.set(k, [ch, a]);
  }
  const dots: [number, number, number][] = [];
  const chars: [number, number, string, number][] = [];
  const typed: [number, number, string][] = [];
  const ramp = grid.ramp;
  for (let j = 0; j * pitch < side; j++)
    for (let i = 0; i < cols; i++) {
      const [cx, cy] = [i * pitch + pitch / 2, j * pitch + pitch / 2];
      const s = sample(cx, cy);
      /* weight fades the whole cell, as the films' light comes up and goes down */
      const tone = s.tone ** (grid.gamma ?? 1);
      /* near the mark a cell's character and glyph clear ahead of the mark's ink */
      const gate = ramp?.handover && s.near ? clearAt(s.flat) : 1;
      const area = ramp?.handover ? tone * (1 - s.flat) * (s.weight ?? 1) * gate : (tone + ((s.mark >= grid.threshold ? 1 : 0) - tone) * s.flat) * (s.weight ?? 1);
      const g = at.get(j * cols + i);
      const ga = (g?.[1] ?? 0) * gate;
      const level = Math.max(0, Math.min(1, area)) * (1 - ga);
      if (ramp) {
        if (level >= ramp.floor) typed.push([cx, cy, ramp.chars[ramp.cuts.filter((c) => level >= c).length]]);
      } else {
        const r = full * Math.sqrt(level);
        if (r > 0.25) dots.push([cx, cy, r]);
      }
      if (g && ga > 0.01) chars.push([cx, cy, g[0], ga]);
    }
  return { dots, chars, typed };
}

/** The face the typed ASCII gimbal is set in: Katagami Mono, then the system's monospace. */
export const TYPE_FAMILY = 'KM, ui-monospace, Menlo, monospace';
/** Katagami Mono by the name TYPE_FAMILY gives it, a file under public/fonts/katagami. */
export const TYPE_FACE: readonly [string, string] = ['KM', 'KatagamiMono-latin.woff2'];
