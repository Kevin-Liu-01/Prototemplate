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
 * the logo with no step in its speed, the rings close and the camera comes
 * face on), form (the metal is cut to the logo), ending (the light sweep or
 * the glyphs turn it into the flat logo), flat (the flat logo holds), and
 * back the other way: the ending runs backwards, the metal fills out, and the
 * rings gather speed from rest as the films' brake runs backwards, part and
 * turn away. The loop runs only while the canvas is on screen and the tab is
 * shown, and destroy() releases the WebGL context.
 */
import * as THREE from 'three';

import { alongAt, asciiCells, crisp, inkAt, markReach, TYPE_FACE, TYPE_FAMILY, glyphCells, glyphSheet, glyphsAt, GLYPH_FACES, GLYPH_FAMILY, pose, ramped, settle, settleTo, sheetAt, smooth, sweepAt, touchesOf, track } from '@/lib/gimbal/motion';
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

/** the ending a click runs: the light sweep, the glyphs, none (the rings settle straight into the logo and hold), or the sweep and the glyphs
    in turn */
export type GimbalEnding = 'sweep' | 'glyph' | 'none' | 'alternate';
type Ending = Exclude<GimbalEnding, 'alternate'>;
export type GimbalRings = 'plain' | 'full';
export type GimbalTheme = 'dark' | 'light';
/** metal: lit and finished; line: every solid flat in the logo's ink; ascii: the frame in the header's round dots, one to a cell; chars: the same cells as typed characters on the ASCII loader's ramp */
export type GimbalStyle = 'metal' | 'line' | 'ascii' | 'chars';
export type GimbalState = 'idle' | 'approach' | 'form' | 'ending' | 'flat' | 'unending' | 'unform' | 'depart';

export type GimbalOptions = {
  ending: GimbalEnding;
  rings: GimbalRings;
  style: GimbalStyle;
  theme: GimbalTheme;
  autoplay: boolean;
  onState?: (state: GimbalState, ending: Ending) => void;
};

export type GimbalHandle = {
  /** to the logo from 3D, or back to 3D from the logo; ignored while it moves between them */
  toggle(): void;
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
  const ring = { g: -40, meridian: 70 };
  let speedScale = 1;
  let hover = false;
  let nest = 1;
  /* the approach's plan, fixed on the click */
  let plan = { seconds: 2.6, g: { from: 0, by: 0, s0: 0 }, meridian: { from: 0, by: 0, s0: 0 }, cam: track([[0, ...IDLE_CAM], [1, ...IDLE_CAM]]) };
  /* the drag: an offset to the view, which eases back to nothing when let go */
  const drag = { yaw: 0, pitch: 0, on: false, x: 0, y: 0, moved: 0, at: 0 };

  const resize = () => {
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const next = Math.max(64, Math.round(canvas.clientWidth * dpr));
    if (next === side) return;
    side = next;
    for (const c of [canvas, metal.c, tmp.c, tone.c]) c.width = c.height = side;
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

  /* the click: plan the approach from wherever the rings are */
  const approach = () => {
    let seconds = 2.6;
    const first = (k: 'g' | 'meridian') => settleTo(ring[k], FILM_SPEED[k] * IDLE * speedScale, seconds);
    seconds = Math.min(4.2, Math.max(2.6, ...(['g', 'meridian'] as const).map((k) => Math.abs(first(k).degrees) / (1.6 * Math.abs(FILM_SPEED[k] * IDLE * speedScale)))));
    const one = (k: 'g' | 'meridian') => {
      const s = settleTo(ring[k], FILM_SPEED[k] * IDLE * speedScale, seconds);
      return { from: ring[k], by: s.degrees, s0: s.s0 };
    };
    const from = idleCam();
    const end = [...REST];
    plan = { seconds, g: one('g'), meridian: one('meridian'), cam: track([[0, ...from], [0.72 * seconds, ...FACE], [seconds, ...end]]) };
    ending = opts.ending === 'alternate' ? (lastEnding === 'sweep' ? 'glyph' : 'sweep') : opts.ending;
    lastEnding = ending;
    go('approach');
  };

  const step = (dt: number) => {
    pen = celled(opts.style) ? tone.x : out;
    clock += dt;
    speedScale += ((hover ? HOVER : 1) - speedScale) * Math.min(1, dt * 3);
    if (!drag.on) {
      const k = Math.min(1, dt * 5);
      drag.yaw -= drag.yaw * k;
      drag.pitch -= drag.pitch * k;
    }
    const turn = (rate: number) => {
      for (const k of ['g', 'meridian'] as const) ring[k] += FILM_SPEED[k] * IDLE * speedScale * rate * dt;
    };
    switch (state) {
      case 'idle':
        nest = 1;
        if (opts.autoplay || hover || drag.on) turn(1);
        paint3d(idleCam(), 0, 0);
        return;
      case 'approach': {
        const T = plan.seconds;
        const u = Math.min(1, clock / T);
        for (const k of ['g', 'meridian'] as const) ring[k] = plan[k].from + plan[k].by * settle(plan[k].s0, u);
        nest = 1 - smooth(0.1 * T, 0.92 * T, clock);
        const cam = plan.cam(Math.min(clock, T));
        const over = cam[6] <= 1 ? smooth(0.72 * T, T, clock) : 0;
        if (u >= 1) {
          ring.g = ring.meridian = 0;
          nest = 0;
          paint3d(REST, 1, 0);
          go('form');
          return;
        }
        paint3d(cam, over, 0);
        return;
      }
      case 'form':
        paint3d(REST, 1, smooth(0, FORM, clock));
        /* with no ending the settle is the logo itself, which holds */
        if (clock >= FORM) go(ending === 'none' ? 'flat' : 'ending');
        return;
      case 'unform':
        paint3d(REST, 1, 1 - smooth(0, FORM, clock));
        if (clock >= FORM) {
          ring.g = ring.meridian = 0;
          go('depart');
        }
        return;
      case 'ending':
      case 'unending': {
        const length = ending === 'sweep' ? SWEEP_SECONDS : GLYPH_SECONDS;
        const ts = state === 'ending' ? Math.min(length, clock) : Math.max(0, length - clock);
        if (ending === 'sweep') paintSweep(ts);
        else paintGlyphs(ts);
        if (clock >= length) go(state === 'ending' ? 'flat' : 'unform');
        return;
      }
      case 'flat':
        paintFlat();
        return;
      case 'depart': {
        /* the films' brake run backwards: the rings gather speed from rest on a smoothstep, part and turn away to the idle view */
        for (const k of ['g', 'meridian'] as const) ring[k] = ramped(FILM_SPEED[k] * IDLE * speedScale, DEPART, clock);
        nest = smooth(0, DEPART * 0.9, clock);
        const cam = track([[0, ...REST], [DEPART * 0.28, ...FACE], [DEPART, ...idleCam()]])(Math.min(clock, DEPART));
        const over = cam[6] <= 1 ? 1 - smooth(0, DEPART * 0.28, clock) : 0;
        paint3d(cam, over, 0);
        if (clock >= DEPART) go('idle');
        return;
      }
    }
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

  const toggle = () => {
    if (state === 'idle') approach();
    else if (state === 'flat') go(ending === 'none' ? 'unform' : 'unending');
    wake();
  };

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
