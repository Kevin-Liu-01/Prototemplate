/**
 * The engine behind GimbalMetal: the metal gimbal of the films, drawn live.
 *
 * three.js draws each frame offscreen through the films' own scene
 * (src/lib/gimbal/scene.ts) from the films' own pieces (armillary-pieces.mjs)
 * and numbers (armillary.json), and a 2D canvas on the page composites it:
 * the 3D frame, the bare metal cut to the logo once the gimbal rests, and the
 * two endings, drawn from the same functions the films draw them with
 * (src/lib/gimbal/motion.ts).
 *
 * Its states run in one loop: idle (the rings turning slowly, parted, seen
 * from three quarters), approach (each ring settles from wherever it is onto
 * the logo with no step in its speed, together or in turn, the rings close
 * and the camera comes face on), form (the metal is cut to the logo), ending
 * (the light sweep, the glyphs, the trace or the dither turn it into the flat
 * logo), flat (the logo holds), and back the other way: the ending runs
 * backwards, the metal fills out, and the rings gather speed as the films'
 * brake runs backwards, part and turn away. A press in any state turns it
 * round: every move is planned from the pose on screen, and each part of the
 * pose carries the speed it has on screen into the new move (carry, in
 * motion.ts), so nothing jumps and no speed steps. The loop runs only while
 * the canvas is on screen and the tab is shown, and destroy() releases the
 * WebGL context.
 */
import * as THREE from 'three';

import { BAYER_8 } from '@/lib/dither';
import { alongAt, asciiCells, carry, crisp, HANDOVER, inkAt, LIVE, markReach, TYPE_FACE, TYPE_FAMILY, glyphCells, glyphSheet, glyphsAt, GLYPH_FACES, GLYPH_FAMILY, pose, respeed, settle, settleTo, sheetAt, smooth, sweepAt, touchesOf, track } from '@/lib/gimbal/motion';
import type { GlyphCell, GlyphEnding, SheetBox, SweepEnding } from '@/lib/gimbal/motion';
import { drawGlyphSheet } from '@/lib/gimbal/sheet';
import { drawGimbalLines } from '@/lib/gimbal/lines';
import type { LineLook } from '@/lib/gimbal/lines';
import { createGimbalScene } from '@/lib/gimbal/scene';
import type { GimbalFrame, GimbalLook, GimbalScene, GimbalStudio } from '@/lib/gimbal/scene';
import { GLYPHS } from '@/lib/glyph-inventory';
import { LOGO } from '@/lib/logo';

import ARMILLARY from '../../../scripts/build/armillary.json';
import HEADER from '../../../scripts/build/ascii-header.json';
import LOADER from '../../../scripts/build/logo-ascii.json';
import { angles, pieces, SPHERE } from '../../../scripts/lib/armillary-pieces.mjs';

/** the ending a click runs: the light sweep, the glyphs, a hairline that traces the logo and thickens into it, the metal dithered to ink cell
    by cell, none (the rings settle straight into the logo and hold), or the sweep and the glyphs in turn */
export type GimbalEnding = 'sweep' | 'glyph' | 'trace' | 'dither' | 'none' | 'alternate';
/** how the rings settle into the logo: together, as the films do, or in turn, the frame ring first and the G inside it after a rest */
export type GimbalApproach = 'together' | 'turn';
type Ending = Exclude<GimbalEnding, 'alternate'>;
export type GimbalRings = 'plain' | 'full';
export type GimbalTheme = 'dark' | 'light';
/** metal: lit and finished; line: every solid flat in the logo's ink; ascii: the frame in the header's round dots, one to a cell; chars: the same cells as typed characters on the ASCII loader's ramp */
export type GimbalStyle = 'metal' | 'line' | 'ascii' | 'chars';
export type GimbalState = 'idle' | 'approach' | 'form' | 'ending' | 'flat' | 'unending' | 'unform' | 'depart';

export type GimbalOptions = {
  ending: GimbalEnding;
  approach: GimbalApproach;
  rings: GimbalRings;
  style: GimbalStyle;
  theme: GimbalTheme;
  autoplay: boolean;
  /** the idle turn's speed, 1 being the films' idle share */
  speed: number;
  onState?: (state: GimbalState, ending: Ending) => void;
};

export type GimbalHandle = {
  /** toward the logo, or back toward 3D, from the pose on screen at its own speed, whatever it is doing */
  toggle(): void;
  /** toward the logo when `logo`, else back toward 3D; nothing when it already heads that way */
  aim(logo: boolean): void;
  set(next: Partial<GimbalOptions>): void;
  destroy(): void;
};

type Theme = { metal: string; rough: number; satin: number; bump: number; env: number; rim: number; studio: GimbalStudio };
type Variant = { scale?: boolean; axles?: boolean; themes?: Record<string, Partial<Theme> & { studio?: Partial<GimbalStudio> }> };
type Metal = {
  version: keyof typeof ARMILLARY.versions;
  size: number;
  halo: number;
  grounds: Record<GimbalTheme, string>;
  turns: Record<string, [number, number]>;
  brake: number;
  camera: number[][];
  themes: Record<GimbalTheme, Theme>;
  cells: { gamma: number };
  variants: { plain: Variant & { flat: SweepEnding & { ink: Record<GimbalTheme, string> } }; glyph: Variant & { glyphs: GlyphEnding } };
};

const M = ARMILLARY.metal as unknown as Metal;
const V = ARMILLARY.versions[M.version] as unknown as { nest: { ring: number; g: number; meridian: number; t: number }; turns: Record<string, { turn: number }> };
const F = M.variants.plain.flat;
const G = M.variants.glyph.glyphs;
/** the grounds and the flat logo's inks, the films' own */
export const GROUND = M.grounds;
export const INK = F.ink;
const [CX, CY] = SPHERE.centre as [number, number];

/** the films' speeds in degrees a second: each ring's whole turn over its even stretch */
const FILM_SPEED = Object.fromEntries(Object.entries(M.turns).map(([k, [from, to]]) => [k, V.turns[k].turn / (to - from - M.brake / 2)])) as Record<'g' | 'meridian', number>;
/** the idle turn's share of the films' speed, and the share a hover adds */
const IDLE = 0.45;
const HOVER = 1.35;
/** the idle view: the films' camera as the rings stand parted, seen from three quarters, a fifth wider so the parted frame clears the edge */
const IDLE_CAM = track(M.camera)(4.2).map((v, i) => (i === 3 ? v * 1.2 : v));
/** the face-on view the films come to rest in, its width at rest */
const FACE = [0, 0, 0, 268, 0, 0, 0.9];
const REST = track(M.camera)(9);
const REST_H = REST[3];
/** seconds: the metal cut to the logo, the rings gathering speed back to idle */
const FORM = 0.35;
const DEPART = 2.2;
const SWEEP_SECONDS = F.sweep[1] - F.sweep[0];
const GLYPH_SECONDS = G.print[1] - G.break[0];
/** each ending's length in seconds */
const LENGTH: Record<Ending, number> = { sweep: SWEEP_SECONDS, glyph: GLYPH_SECONDS, trace: LIVE.trace.fill[1], dither: LIVE.dither.mix[1], none: 0 };
/** seconds: how long the speed on screen carries into a new plan, and how long an ending takes to turn round and run the other way, a beat */
const CARRY = 0.5;
const TURN_ROUND = 0.5;
const unit = (v: number) => Math.min(1, Math.max(0, v));
/** the ASCII style's dots: the dot-matrix header's dot and threshold, and the curve the metal's light is lifted through */
const DOTS = { dot: HEADER.dot, threshold: HEADER.mark.threshold, gamma: M.cells.gamma };
/** the typed style's ramp, the ASCII loader's own */
/* its characters hand over to the vector mark as it prints */
const TYPED = { ...DOTS, ramp: { chars: LOADER.ramp, cuts: LOADER.cuts, floor: LOADER.floor, handover: true } };
const celled = (style: GimbalStyle) => style === 'ascii' || style === 'chars';

const look = (theme: GimbalTheme, rings: GimbalRings, style: GimbalStyle): GimbalLook => {
  const base = M.themes[theme];
  const over = rings === 'plain' ? M.variants.plain.themes?.[theme] : undefined;
  return {
    ...base,
    ...over,
    studio: { ...base.studio, ...over?.studio },
    theme: `${rings}-${theme}`,
    ground: GROUND[theme],
    halo: M.halo,
    scale: rings === 'full',
  } as GimbalLook;
};

/** the line style's drawing (src/lib/gimbal/lines.ts), the line film's own */
const lineLook = (theme: GimbalTheme): LineLook => ({ ground: GROUND[theme], ink: INK[theme], weight: SPHERE.weight as number });

/** the logo's path in a square `side` px across, framed as the films frame it at rest */
const logoIn = (ctx: CanvasRenderingContext2D, side: number) => {
  const k = side / REST_H;
  ctx.setTransform(k, 0, 0, k, -(CX - REST_H / 2) * k, -(CY - REST_H / 2) * k);
};

export function createGimbalMetal(canvas: HTMLCanvasElement, initial: GimbalOptions): GimbalHandle {
  let opts = { ...initial };
  const out = canvas.getContext('2d') as CanvasRenderingContext2D;
  const gl = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(1);
  const scene: GimbalScene = createGimbalScene(THREE, renderer, { weight: SPHERE.weight as number, detail: 0.5 });
  const logo = new Path2D(LOGO.d);
  const layer = () => {
    const c = document.createElement('canvas');
    return { c, x: c.getContext('2d') as CanvasRenderingContext2D };
  };
  /* the bare metal cut to the logo, the flat logo in one layer and a mask for the glyphs' patches */
  const metal = layer();
  const tmp = layer();
  /* the trace's and the dither's ink, the logo where the ending has reached, and the dither's cells drawn one pixel each */
  const reveal = layer();
  const bayer = layer();
  /* the logo's outlines, one path each with its length in the logo's units, so the trace runs round all of them at once */
  const outlines = LOGO.d
    .split(/(?=M)/)
    .filter(Boolean)
    .map((d) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('d', d);
      return { path: new Path2D(d), length: el.getTotalLength() };
    });
  /* how deep the logo's ink runs inside its outline, in its units: the trace's line, thickening inward, fills the logo as it reaches this */
  let inset = 8;
  const patches = layer();
  const tone = layer();
  const grid = layer();
  /* where each paint draws: the page's canvas, or for the ASCII style the tone its cells are sampled from */
  let pen = out;
  /* the mark's cover per cell of the ASCII grid */
  let markCells = new Float32Array(0);
  let near: (x: number, y: number) => boolean = () => false;

  let side = 0;
  let mark = { lo: 0, hi: 1, left: 0, right: 1, cells: [] as GlyphCell[], boxes: [] as SheetBox[], pitch: 1, size: 1 };
  let metalReady = false;

  /* the faces the glyphs are set in, loaded once */
  const faces = [...GLYPH_FACES.map(([name, file]) => new FontFace(name, `url(/fonts/katagami/${file})`, { weight: '500' })), new FontFace(TYPE_FACE[0], `url(/fonts/katagami/${TYPE_FACE[1]})`)];
  for (const face of faces) {
    document.fonts.add(face);
    face.load().catch(() => {});
  }

  /* state */
  let state: GimbalState = 'idle';
  let clock = 0;
  let ending: Ending = opts.ending === 'alternate' ? 'sweep' : opts.ending;
  let lastEnding: Ending | null = null;
  /* which way it heads: toward the logo, or back to 3D */
  let heading = false;
  /*
   * The pose on screen: each ring's turn, how far the rings stand parted (nest), how far the G is drawn over the T, the view, the metal's cut
   * to the logo (0 to 1) and the seconds into the ending. `vel` is how fast each moves, from the last two frames, so every move sets off from
   * the frame on screen at the speed on screen.
   */
  const ring = { g: -40, meridian: 70 };
  let nest = 1;
  let over = 0;
  let cam = [...IDLE_CAM];
  let form = 0;
  let into = 0;
  const vel = { g: 0, meridian: 0, nest: 0, over: 0, cam: IDLE_CAM.map(() => 0), form: 0, into: 0 };
  let speedScale = 1;
  let hover = false;
  /* the plan the pose follows through a move, made from the pose on screen when the move starts */
  type Plan = { seconds: number; g: (t: number) => number; meridian: (t: number) => number; nest: (t: number) => number; over: (t: number, cam: number[]) => number; cam: (t: number) => number[] };
  let plan: Plan = { seconds: 0, g: () => ring.g, meridian: () => ring.meridian, nest: () => nest, over: () => over, cam: () => cam };
  /* the metal's cut to the logo through form and unform */
  let lane: { seconds: number; at: (t: number) => number } = { seconds: 0, at: () => 0 };
  /* the ending's clock: the seconds in where it set off, its rate then and the rate it turns to over a beat */
  let run = { from: 0, v0: 1, v1: 1 };
  /* the drag: an offset to the view, which eases back to nothing when let go */
  const drag = { yaw: 0, pitch: 0, on: false, x: 0, y: 0, moved: 0, at: 0 };

  const resize = () => {
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const next = Math.max(64, Math.round(canvas.clientWidth * dpr));
    if (next === side) return;
    side = next;
    for (const c of [canvas, metal.c, tmp.c, tone.c, reveal.c]) c.width = c.height = side;
    renderer.setSize(side, side, false);
    /* the logo's extent along the sweep's diagonal and across, and the cells its glyphs stand on, at this size */
    tmp.x.setTransform(1, 0, 0, 1, 0, 0);
    tmp.x.clearRect(0, 0, side, side);
    logoIn(tmp.x, side);
    tmp.x.fill(logo, 'nonzero');
    const cover = tmp.x.getImageData(0, 0, side, side).data;
    let [lo, hi, left, right] = [1, 0, side, 0];
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++)
        if (cover[(y * side + x) * 4 + 3]) {
          const along = alongAt(x, y, side);
          [lo, hi, left, right] = [Math.min(lo, along), Math.max(hi, along), Math.min(left, x), Math.max(right, x)];
        }
    const on = (x: number, y: number) => cover[(Math.min(side - 1, Math.max(0, Math.round(y))) * side + Math.min(side - 1, Math.max(0, Math.round(x)))) * 4 + 3] >= 128;
    const g = glyphCells(G, side, M.size, on);
    /* the boxes of the glyph sheet the logo cuts */
    const boxes = glyphSheet(G.sheet, side, M.size, touchesOf((x, y) => cover[(y * side + x) * 4 + 3] / 255, side, 0.5));
    mark = { lo, hi, left, right, cells: g.cells, boxes, pitch: g.pitch, size: g.size };
    const n = Math.ceil(side / (g.pitch / 2));
    patches.c.width = patches.c.height = n;
    /* the mark's cover in each cell of the ASCII grid, the glyph ending's own cells */
    const cols = Math.ceil(side / g.pitch);
    grid.c.width = grid.c.height = cols;
    markCells = new Float32Array(cols * cols);
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) markCells[Math.floor(y / g.pitch) * cols + Math.floor(x / g.pitch)] += cover[(y * side + x) * 4 + 3] / 255 / (g.pitch * g.pitch);
    /* how near the mark each cell lies, so the typed hand-over clears every cell whose character would touch it */
    near = markReach((x, y) => cover[(y * side + x) * 4 + 3] / 255, side, g.pitch);
    /* the distance from each inked pixel to the nearest bare one (a two pass chamfer), whose largest is the logo's inset */
    const dist = new Float32Array(side * side);
    for (let i = 0; i < side * side; i++) dist[i] = cover[i * 4 + 3] >= 128 ? 1e9 : 0;
    const R = Math.SQRT2;
    const pass = (from: number, to: number, dir: number) => {
      for (let y = from; y !== to; y += dir)
        for (let x = from; x !== to; x += dir) {
          const i = y * side + x;
          if (!dist[i]) continue;
          const [yb, xa, xb] = [y - dir, x - dir, x + dir];
          let d = dist[i];
          if (xa >= 0 && xa < side) d = Math.min(d, dist[i - dir] + 1);
          if (yb >= 0 && yb < side) {
            d = Math.min(d, dist[i - dir * side] + 1);
            if (xa >= 0 && xa < side) d = Math.min(d, dist[i - dir * side - dir] + R);
            if (xb >= 0 && xb < side) d = Math.min(d, dist[i - dir * side + dir] + R);
          }
          dist[i] = d;
        }
    };
    pass(0, side, 1);
    pass(side - 1, -1, -1);
    let deep = 0;
    for (let i = 0; i < side * side; i++) if (dist[i] < 1e9) deep = Math.max(deep, dist[i]);
    inset = (deep + 1) / (side / REST_H);
    metalReady = false;
  };

  const emit = () => opts.onState?.(state, ending);
  const go = (next: GimbalState) => {
    state = next;
    clock = 0;
    emit();
  };

  /* the gimbal at its turns, nest and view */
  const frameOf = (cam: number[], over: number, light = { env: 1, rim: 0.8, turn: -30 }): GimbalFrame => {
    const a = { ...angles(V, 0), g: ring.g, meridian: ring.meridian, nest };
    const P = pieces(ARMILLARY, 'gimbal', a, V.nest);
    const [yaw, pitch, roll, h, tx, ty, fov] = cam;
    return { ...pose(SPHERE, V.nest, P, a, opts.rings === 'full'), cam: { yaw, pitch, roll, h, tx, ty, fov }, light, over };
  };

  const paintGround = (to = pen) => {
    to.setTransform(1, 0, 0, 1, 0, 0);
    to.globalAlpha = 1;
    to.globalCompositeOperation = 'source-over';
    to.fillStyle = GROUND[opts.theme];
    to.fillRect(0, 0, side, side);
  };

  /*
   * The ASCII style's frame: the tone layer's light taken per cell, the mark's cover per cell, how far each cell has turned flat and the
   * band's light, laid out by asciiCells (src/lib/gimbal/motion.ts) as the header's round dots with the glyph ending's glyphs in their cells.
   */
  const paintCells = (
    flat: (x: number, y: number) => number,
    light: ((x: number, y: number) => number) | null,
    glyphs: readonly [number, number, string, number][],
  ) => {
    const cols = grid.c.width;
    grid.x.imageSmoothingEnabled = true;
    grid.x.imageSmoothingQuality = 'high';
    grid.x.drawImage(tone.c, 0, 0, cols, cols);
    const px = grid.x.getImageData(0, 0, cols, cols).data;
    const g0 = parseInt(GROUND[opts.theme].slice(1, 3), 16);
    const span = Math.abs(parseInt(INK[opts.theme].slice(1, 3), 16) - g0);
    const pitch = mark.pitch;
    const { dots, chars, typed } = asciiCells(side, pitch, opts.style === 'chars' ? TYPED : DOTS, (x, y) => {
      const k = Math.min(cols - 1, Math.floor(y / pitch)) * cols + Math.min(cols - 1, Math.floor(x / pitch));
      const lum = 0.2126 * px[k * 4] + 0.7152 * px[k * 4 + 1] + 0.0722 * px[k * 4 + 2];
      let t = Math.min(1, Math.abs(lum - g0) / span);
      const m = markCells[k] ?? 0;
      if (light) t += (1 - t) * Math.min(1, m) * light(x, y);
      return { tone: t, flat: flat(x, y), mark: m, near: near(x, y) };
    }, glyphs);
    paintGround(out);
    out.fillStyle = INK[opts.theme];
    out.beginPath();
    for (const [x, y, r] of dots) {
      out.moveTo(x + r, y);
      out.arc(x, y, r, 0, 2 * Math.PI);
    }
    out.fill();
    /* a typed character fills its square cell at a little over the pitch, since a monospace face is taller than it is wide */
    out.textAlign = 'center';
    out.textBaseline = 'middle';
    out.font = `400 ${pitch * 1.2}px ${TYPE_FAMILY}`;
    for (const [x, y, ch] of typed) out.fillText(ch, x, y);
    out.font = `500 ${pitch}px ${GLYPH_FAMILY}`;
    out.textAlign = 'center';
    out.textBaseline = 'middle';
    for (const [x, y, ch, a] of chars) {
      out.globalAlpha = a;
      out.fillText(ch, x, y);
    }
    out.globalAlpha = 1;
  };

  /* the 3D frame, then over it the bare metal cut to the logo by `form`; in the ASCII style, its cells */
  const paint3d = (cam: number[], over: number, form: number) => {
    draw3d(cam, over, form);
    if (celled(opts.style)) paintCells(() => 0, null, []);
  };
  const draw3d = (cam: number[], over: number, form: number) => {
    const o = look(opts.theme, opts.rings, opts.style);
    const light = { env: 1, rim: 0.8, turn: -30 + 10 * Math.sin(performance.now() / 4000) };
    if (opts.style === 'line') {
      /* a line drawing is drawn flat on the page's canvas, with no 3D scene, and switches to the flat logo, never showing both */
      drawGimbalLines(pen, frameOf(cam, over, light), lineLook(opts.theme), side, Math.max(1, side / 720));
      if (form <= 0) return;
      if (!metalReady) cutMetal();
      metalReady = true;
      pen.globalAlpha = crisp(form);
      pen.drawImage(metal.c, 0, 0);
      pen.globalAlpha = 1;
      return;
    }
    scene.draw(frameOf(cam, over, light), o, true);
    paintGround();
    pen.drawImage(gl, 0, 0);
    if (form <= 0) return;
    if (!metalReady || form < 1) {
      scene.draw(frameOf(cam, over, light), o, false);
      cutMetal();
      metalReady = form >= 1;
    }
    pen.globalAlpha = form;
    pen.drawImage(metal.c, 0, 0);
    pen.globalAlpha = 1;
  };

  /* the bare metal on the ground, cut to the logo; for a line drawing, the logo in its ink */
  const cutMetal = () => {
    const x = metal.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = GROUND[opts.theme];
    x.fillRect(0, 0, side, side);
    if (opts.style === 'line') {
      logoIn(x, side);
      x.fillStyle = INK[opts.theme];
      x.fill(logo, 'nonzero');
      x.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    x.save();
    logoIn(x, side);
    x.clip(logo, 'nonzero');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(gl, 0, 0);
    x.restore();
  };

  /* the flat logo in `color`, shown where a gradient across the frame from (x0, y0) to (x1, y1) gives it alpha, sampled from `alpha` */
  const masked = (color: string, x0: number, y0: number, x1: number, y1: number, alpha: (u: number) => number, around: [number, number], to = pen) => {
    const x = tmp.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, side, side);
    logoIn(x, side);
    x.fillStyle = color;
    x.fill(logo, 'nonzero');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    const grad = x.createLinearGradient(x0, y0, x1, y1);
    const [a, b] = [Math.max(0, around[0]), Math.min(1, around[1])];
    grad.addColorStop(0, `rgba(0,0,0,${alpha(0)})`);
    for (let i = 0; i <= 32; i++) {
      const u = a + ((b - a) * i) / 32;
      grad.addColorStop(u, `rgba(0,0,0,${alpha(u)})`);
    }
    grad.addColorStop(1, `rgba(0,0,0,${alpha(1)})`);
    x.fillStyle = grad;
    x.fillRect(0, 0, side, side);
    x.globalCompositeOperation = 'source-over';
    to.drawImage(tmp.c, 0, 0);
  };

  /* the resting metal cut to the logo, drawn again after a resize or a change of look */
  const ensureMetal = () => {
    if (metalReady) return;
    const [g, m, n] = [ring.g, ring.meridian, nest];
    [ring.g, ring.meridian, nest] = [0, 0, 0];
    if (opts.style !== 'line') scene.draw(frameOf(REST, 1), look(opts.theme, opts.rings, opts.style), false);
    cutMetal();
    [ring.g, ring.meridian, nest] = [g, m, n];
    metalReady = true;
  };

  /* the light sweep `ts` seconds in: the metal, the flat logo behind the band, and the band's light on the mark */
  const paintSweep = (ts: number) => {
    ensureMetal();
    const sw = sweepAt(F, F.sweep[0] + ts, mark.lo, mark.hi);
    paintGround();
    pen.drawImage(metal.c, 0, 0);
    if (opts.style === 'ascii') {
      paintCells((x, y) => sw.flat(alongAt(x, y, side)), (x, y) => sw.light(alongAt(x, y, side)), []);
      return;
    }
    if (opts.style === 'chars') {
      /* the characters step down and clear as the vector mark sweeps in behind the band */
      const flatAt = (x: number, y: number) => sw.flat(alongAt(x, y, side));
      /* a cell clears as the band's light reaches it, so no character stands beside the band's glow on the mark either */
      paintCells((x, y) => Math.max(flatAt(x, y), sw.light(alongAt(x, y, side))), (x, y) => sw.light(alongAt(x, y, side)), []);
      masked(INK[opts.theme], 0, side - 1, side - 1, 0, (u) => inkAt(sw.flat(u)), [sw.pos - F.band, sw.pos + F.band], out);
      if (sw.glow > 0.001) masked(INK.dark, 0, side - 1, side - 1, 0, sw.light, [sw.pos - 2 * F.band, sw.pos + 2 * F.band], out);
      return;
    }
    const span: [number, number] = [sw.pos - F.band, sw.pos + F.band];
    masked(INK[opts.theme], 0, side - 1, side - 1, 0, sw.flat, span);
    /* the band's light is white, the ink on the dark ground */
    if (sw.glow > 0.001) masked(INK.dark, 0, side - 1, side - 1, 0, sw.light, [sw.pos - 2 * F.band, sw.pos + 2 * F.band]);
  };

  /* the glyph ending `ts` seconds in: the metal giving way in patches, the glyphs on the mark (the sheet cut by the logo, or for the ASCII
     styles one to a cell), and the flat logo printing from the left */
  const paintGlyphs = (ts: number) => {
    ensureMetal();
    const t = G.break[0] + ts;
    const cells = opts.style === 'ascii' || opts.style === 'chars';
    const grid = cells ? glyphsAt(G, t, mark.cells, mark.pitch, mark.left, mark.right, GLYPHS) : null;
    const sheet = cells ? null : sheetAt(G, t, mark.boxes, mark.pitch, mark.left, mark.right, GLYPHS);
    const { printed, gone } = grid ?? (sheet as NonNullable<typeof sheet>);
    paintGround();
    /* the metal where it has not yet given way, through a mask of the patches drawn small and laid over smoothly */
    const n = patches.c.width;
    const img = patches.x.createImageData(n, n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        /* a line drawing breaks with a clean edge, since a soft one would only grey its ink */
        const g = gone(((i + 0.5) * side) / n, ((j + 0.5) * side) / n);
        img.data[(j * n + i) * 4 + 3] = Math.round(255 * (1 - (opts.style === 'line' ? crisp(g) : g)));
      }
    patches.x.putImageData(img, 0, 0);
    const x = tmp.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, side, side);
    x.drawImage(metal.c, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    x.imageSmoothingEnabled = true;
    x.drawImage(patches.c, 0, 0, side, side);
    x.globalCompositeOperation = 'source-over';
    pen.drawImage(tmp.c, 0, 0);
    const band = 3 * mark.pitch;
    const around: [number, number] = [(mark.left - band) / side, (mark.right + band) / side];
    if (grid && opts.style === 'ascii') {
      paintCells((cx) => printed(cx), null, grid.list);
      return;
    }
    if (grid) {
      /* the characters on the mark step down the ramp and clear as the vector mark prints in from the left */
      paintCells((cx) => printed(cx), null, grid.list);
      masked(INK[opts.theme], 0, 0, side, 0, (u) => inkAt(printed(u * side)), around, out);
      return;
    }
    /* the sheet's glyphs, each fitted into its own box, cut by the logo's outline */
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, side, side);
    x.fillStyle = INK[opts.theme];
    drawGlyphSheet(x, sheet?.list ?? [], GLYPH_FAMILY);
    x.globalCompositeOperation = 'destination-in';
    logoIn(x, side);
    x.fill(logo, 'nonzero');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    out.drawImage(tmp.c, 0, 0);
    masked(INK[opts.theme], 0, 0, side, 0, (u) => printed(u * side), around);
  };

  /*
   * The ink of the trace and the dither `at` seconds in, on the reveal layer: the logo where the ending has reached. The trace strokes each
   * of the logo's outlines from its start as far as the draw has gone, inside the logo, a hairline that thickens inward to the logo's inset
   * on the fill. The dither lays the 8 by 8 Bayer screen over one grid (two CSS pixels a cell, or the ASCII styles' own cells) and inks every
   * cell whose threshold the mix has passed, so each cell turns once and in the screen's order.
   */
  const revealAt = (kind: 'trace' | 'dither', at: number) => {
    const x = reveal.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, side, side);
    x.fillStyle = x.strokeStyle = INK[opts.theme];
    const px = side / Math.max(1, canvas.clientWidth);
    if (kind === 'trace') {
      const T = LIVE.trace;
      const draw = smooth(T.draw[0], T.draw[1], at);
      if (draw <= 0) return;
      const fill = smooth(T.fill[0], T.fill[1], at);
      const hair = (T.hair * px) / (side / REST_H);
      const strokes = (width: number) => {
        x.lineWidth = width;
        for (const o of outlines) {
          x.setLineDash(draw >= 1 ? [] : [o.length * draw, o.length]);
          x.stroke(o.path);
        }
      };
      x.save();
      logoIn(x, side);
      x.lineJoin = 'round';
      /* the half of the line on the ground narrows into the outline as the fill comes, so the logo ends on its own edge */
      if (fill < 1) strokes(hair * (1 - fill));
      x.clip(logo, 'nonzero');
      strokes(hair + Math.max(0, 2 * inset - hair) * fill);
      x.restore();
      return;
    }
    const cell = celled(opts.style) ? mark.pitch : Math.max(1, Math.round(LIVE.dither.cell * px));
    const n = Math.ceil(side / cell);
    const k = smooth(LIVE.dither.mix[0], LIVE.dither.mix[1], at);
    if (bayer.c.width !== n) bayer.c.width = bayer.c.height = n;
    const img = bayer.x.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((BAYER_8[j & 7][i & 7] + 0.5) / 64 < k) img.data[(j * n + i) * 4 + 3] = 255;
    bayer.x.putImageData(img, 0, 0);
    x.imageSmoothingEnabled = false;
    x.drawImage(bayer.c, 0, 0, n * cell, n * cell);
    x.imageSmoothingEnabled = true;
    x.globalCompositeOperation = 'source-in';
    logoIn(x, side);
    x.fill(logo, 'nonzero');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
  };

  /* the trace or the dither `at` seconds in: the resting metal with the ink over it where the ending has reached; in the ASCII styles each
     cell turns flat by how much of its share of the mark the ink covers, and a typed character clears where any ink reaches its cell */
  const paintReveal = (kind: 'trace' | 'dither', at: number) => {
    ensureMetal();
    revealAt(kind, at);
    paintGround();
    pen.drawImage(metal.c, 0, 0);
    if (!celled(opts.style)) {
      pen.drawImage(reveal.c, 0, 0);
      return;
    }
    const [cols, pitch] = [grid.c.width, mark.pitch];
    const a = reveal.x.getImageData(0, 0, side, side).data;
    const inked = new Float32Array(cols * cols);
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const v = a[(y * side + x) * 4 + 3];
        if (v) inked[Math.floor(y / pitch) * cols + Math.floor(x / pitch)] += v / 255 / (pitch * pitch);
      }
    /* a cell turns as far as the ink has covered its share of the mark, or the share of a cell beside it, so the cells at the mark's edge
       that hold little of it clear with their neighbours */
    const share = new Float32Array(cols * cols);
    for (let k = 0; k < share.length; k++) share[k] = markCells[k] > 0.02 ? Math.min(1, inked[k] / markCells[k]) : 0;
    const typed = opts.style === 'chars';
    paintCells((x, y) => {
      const [i, j] = [Math.min(cols - 1, Math.floor(x / pitch)), Math.min(cols - 1, Math.floor(y / pitch))];
      let f = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const [u, v] = [i + di, j + dj];
          if (u >= 0 && v >= 0 && u < cols && v < cols) f = Math.max(f, share[v * cols + u]);
        }
      return typed && f > 0.005 ? Math.max(f, HANDOVER.clear) : f;
    }, null, []);
    if (typed) out.drawImage(reveal.c, 0, 0);
  };

  const paintEnding = (at: number) => {
    if (ending === 'sweep') paintSweep(at);
    else if (ending === 'glyph') paintGlyphs(at);
    else if (ending === 'trace' || ending === 'dither') paintReveal(ending, at);
  };

  const paintFlat = () => {
    if (opts.style === 'ascii') {
      paintGround();
      paintCells(() => 1, null, []);
      return;
    }
    paintGround();
    logoIn(out, side);
    out.fillStyle = INK[opts.theme];
    out.fill(logo, 'nonzero');
    out.setTransform(1, 0, 0, 1, 0, 0);
  };

  const idleCam = () => [IDLE_CAM[0] + drag.yaw, IDLE_CAM[1] + drag.pitch, ...IDLE_CAM.slice(2)];

  /* the ending's turn in its own seconds: the ending runs at one rate and turns round on a smoothstep over a beat when pressed */
  const intoAt = (t: number) => Math.min(LENGTH[ending], Math.max(0, run.from + respeed(run.v0, run.v1, TURN_ROUND, t)));

  /* the metal's cut from `from`, moving at `v`, to `to` in `seconds`: a smoothstep with the speed on screen carried in */
  const cutTo = (from: number, v: number, to: number, seconds: number) => {
    const s = Math.max(0.05, seconds);
    lane = { seconds: s, at: (t) => unit(from + (to - from) * smooth(0, s, t) + carry(v, Math.min(CARRY, s), t)) };
  };

  /*
   * The way into the logo from the pose on screen: each ring settles onto the logo from its angle at its own speed with no step in it, both
   * at once as the films do, or in turn, the frame ring first and the G after a rest; the rings close and the camera comes face on, and every
   * channel carries its speed on screen into the plan.
   */
  const approach = () => {
    const v = { g: vel.g, meridian: vel.meridian };
    const span = (k: 'g' | 'meridian', angle: number, [lo, hi]: readonly [number, number]) => {
      const d = Math.abs(settleTo(angle, v[k], lo).degrees);
      return d && v[k] ? Math.min(hi, Math.max(lo, d / (1.6 * Math.abs(v[k])))) : d ? hi : lo;
    };
    const settles = (k: 'g' | 'meridian', delay: number, seconds: number) => {
      const [a, w] = [ring[k], v[k]];
      const s = settleTo(a + w * delay, w, seconds);
      return (t: number) => (t <= delay ? a + w * t : a + w * delay + s.degrees * settle(s.s0, (t - delay) / seconds));
    };
    let T: number;
    let g: (t: number) => number;
    let meridian: (t: number) => number;
    if (opts.approach === 'turn') {
      const first = span('meridian', ring.meridian, LIVE.turn.seconds);
      const delay = first + LIVE.turn.rest;
      const second = span('g', ring.g + v.g * delay, LIVE.turn.seconds);
      [T, g, meridian] = [delay + second, settles('g', delay, second), settles('meridian', 0, first)];
    } else {
      T = Math.max(span('g', ring.g, [2.6, 4.2]), span('meridian', ring.meridian, [2.6, 4.2]));
      [g, meridian] = [settles('g', 0, T), settles('meridian', 0, T)];
    }
    const [c0, cv, n0, nv, o0] = [[...cam], [...vel.cam], nest, vel.nest, over];
    const tau = Math.min(CARRY, T);
    const path = track([[0, ...c0], [0.72 * T, ...FACE], [T, ...REST]]);
    plan = {
      seconds: T,
      g,
      meridian,
      nest: (t) => unit(n0 * (1 - smooth(0.1 * T, 0.92 * T, t)) + carry(nv, tau, t)),
      cam: (t) => path(t).map((p, i) => p + carry(cv[i], tau, t)),
      over: (t, c) => Math.max(o0 * (1 - smooth(0, tau, t)), c[6] <= 1 ? smooth(0.72 * T, T, t) : 0),
    };
    if (state === 'idle') {
      ending = opts.ending === 'alternate' ? (lastEnding === 'sweep' ? 'glyph' : 'sweep') : opts.ending;
      lastEnding = ending;
    }
    go('approach');
  };

  /*
   * The way back to the turning gimbal from the pose on screen: the films' brake run backwards, each ring changing from its speed on screen to
   * the idle turn's on a smoothstep, the rings parting and the camera turning away to the idle view, through face on when it sets off from rest.
   */
  const depart = (fromRest: boolean) => {
    const D = DEPART;
    const [c0, cv, n0, nv, o0] = [[...cam], [...vel.cam], nest, vel.nest, over];
    const turns = (k: 'g' | 'meridian') => {
      const [a, v0, v1] = [ring[k], vel[k], opts.autoplay || hover ? FILM_SPEED[k] * IDLE * opts.speed * speedScale : 0];
      return (t: number) => a + respeed(v0, v1, D, t);
    };
    plan = {
      seconds: D,
      g: turns('g'),
      meridian: turns('meridian'),
      nest: (t) => unit(n0 + (1 - n0) * smooth(0, 0.9 * D, t) + carry(nv, CARRY, t)),
      /* the idle view is read each frame, so a drag while it departs turns it */
      cam: (t) => track(fromRest ? [[0, ...c0], [0.28 * D, ...FACE], [D, ...idleCam()]] : [[0, ...c0], [D, ...idleCam()]])(t).map((p, i) => p + carry(cv[i], CARRY, t)),
      over: (t) => o0 * (1 - smooth(0, 0.28 * D, t)),
    };
    go('depart');
  };

  const step = (dt: number) => {
    pen = celled(opts.style) ? tone.x : out;
    clock += dt;
    const was = { state, g: ring.g, meridian: ring.meridian, nest, over, cam, form, into };
    speedScale += ((hover ? HOVER : 1) - speedScale) * Math.min(1, dt * 3);
    if (!drag.on) {
      const k = Math.min(1, dt * 5);
      drag.yaw -= drag.yaw * k;
      drag.pitch -= drag.pitch * k;
    }
    switch (state) {
      case 'idle':
        [nest, over, cam] = [1, 0, idleCam()];
        if (opts.autoplay || hover || drag.on) for (const k of ['g', 'meridian'] as const) ring[k] += FILM_SPEED[k] * IDLE * opts.speed * speedScale * dt;
        paint3d(cam, over, 0);
        break;
      case 'approach':
      case 'depart': {
        const t = Math.min(clock, plan.seconds);
        [ring.g, ring.meridian, nest, cam] = [plan.g(t), plan.meridian(t), plan.nest(t), plan.cam(t)];
        over = plan.over(t, cam);
        if (clock >= plan.seconds && state === 'approach') {
          /* the settle ends on whole turns, the logo */
          [ring.g, ring.meridian, nest, over, cam, form] = [0, 0, 0, 1, [...REST], 0];
          cutTo(0, 0, 1, FORM);
          go('form');
        } else if (clock >= plan.seconds) go('idle');
        paint3d(cam, over, 0);
        break;
      }
      case 'form':
      case 'unform':
        form = lane.at(Math.min(clock, lane.seconds));
        paint3d(REST, 1, form);
        if (clock < lane.seconds) break;
        if (state === 'unform') depart(true);
        /* with no ending the settle is the logo itself, which holds */
        else if (ending === 'none') go('flat');
        else {
          [into, run] = [0, { from: 0, v0: 1, v1: 1 }];
          go('ending');
        }
        break;
      case 'ending':
      case 'unending':
        into = intoAt(clock);
        paintEnding(into);
        if (run.v1 > 0 && into >= LENGTH[ending]) go('flat');
        else if (run.v1 < 0 && into <= 0) {
          cutTo(1, 0, 0, FORM);
          go('unform');
        }
        break;
      case 'flat':
        /* with no ending the logo it holds is the one the rings settled into, the metal cut to it */
        if (ending === 'none') paint3d(REST, 1, 1);
        else paintFlat();
        break;
    }
    /* the speed of each part of the pose, measured within one state, since a change of state may set a part on whole turns */
    if (dt > 0 && state === was.state) {
      vel.g = (ring.g - was.g) / dt;
      vel.meridian = (ring.meridian - was.meridian) / dt;
      vel.nest = (nest - was.nest) / dt;
      vel.over = (over - was.over) / dt;
      vel.cam = cam.map((c, i) => (c - was.cam[i]) / dt);
      vel.form = (form - was.form) / dt;
      vel.into = (into - was.into) / dt;
    }
  };

  /* toward the logo or back, from whatever it is doing: each move turns round from the pose on screen at its own speed */
  const aim = (logo: boolean) => {
    if (logo === heading) return;
    heading = logo;
    switch (state) {
      case 'idle':
      case 'depart':
        if (logo) approach();
        break;
      case 'approach':
        if (!logo) depart(false);
        break;
      case 'form':
      case 'unform':
        cutTo(form, vel.form, logo ? 1 : 0, FORM * Math.abs((logo ? 1 : 0) - form));
        go(logo ? 'form' : 'unform');
        break;
      case 'ending':
      case 'unending':
        run = { from: into, v0: vel.into, v1: logo ? 1 : -1 };
        go(logo ? 'ending' : 'unending');
        break;
      case 'flat':
        if (logo) break;
        if (ending === 'none') {
          cutTo(1, 0, 0, FORM);
          go('unform');
        } else {
          [into, run] = [LENGTH[ending], { from: LENGTH[ending], v0: -1, v1: -1 }];
          go('unending');
        }
        break;
    }
    wake();
  };

  /* the loop, which runs only on screen and on a shown tab */
  let raf = 0;
  let last = 0;
  let onScreen = false;
  const loop = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(1 / 20, (now - last) / 1000) : 0;
    last = now;
    step(dt);
    if (state !== 'flat' && (state !== 'idle' || opts.autoplay || hover || drag.on || Math.abs(drag.yaw) + Math.abs(drag.pitch) > 0.01)) schedule();
  };
  const schedule = () => {
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    last = 0;
    schedule();
  };
  const paintNow = () => {
    resize();
    step(0);
  };

  const seen = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1]?.isIntersecting ?? false;
    if (onScreen) wake();
  });
  seen.observe(canvas);
  const sized = new ResizeObserver(() => {
    resize();
    step(0);
  });
  sized.observe(canvas);
  const visibility = () => (document.hidden ? cancelAnimationFrame(raf) : wake());
  document.addEventListener('visibilitychange', visibility);

  const toggle = () => aim(!heading);

  /* pointers: a drag turns the view and eases back when let go; a press that barely moves is a click; touch keeps the page's vertical scroll */
  const down = (e: PointerEvent) => {
    if (!e.isPrimary) return;
    Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, moved: 0, at: performance.now() });
    canvas.setPointerCapture(e.pointerId);
    wake();
  };
  const move = (e: PointerEvent) => {
    if (!drag.on) return;
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (state === 'idle' || state === 'depart') {
      drag.yaw = Math.max(-80, Math.min(80, drag.yaw - dx * 0.45));
      drag.pitch = Math.max(-45, Math.min(45, drag.pitch + (e.pointerType === 'touch' ? 0 : dy * 0.3)));
    }
  };
  const up = (e: PointerEvent) => {
    if (!drag.on) return;
    drag.on = false;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    if (drag.moved < 6 && performance.now() - drag.at < 500) toggle();
    wake();
  };
  const cancel = () => {
    drag.on = false;
    wake();
  };
  const enter = () => {
    hover = true;
    wake();
  };
  const leave = () => {
    hover = false;
    wake();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    toggle();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointerenter', enter);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('keydown', key);

  paintNow();
  emit();

  return {
    toggle,
    aim,
    set(next) {
      const was = opts;
      opts = { ...opts, ...next };
      if (opts.theme !== was.theme || opts.rings !== was.rings || opts.style !== was.style) metalReady = false;
      if (state !== 'ending' && state !== 'unending' && next.ending && next.ending !== was.ending) ending = next.ending === 'alternate' ? 'sweep' : next.ending;
      paintNow();
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('pointerenter', enter);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('keydown', key);
      for (const face of faces) document.fonts.delete(face);
      scene.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
