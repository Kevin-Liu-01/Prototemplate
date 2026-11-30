#!/usr/bin/env node
/* oxlint-disable no-console -- a generator reporting what it wrote. */
/**
 * Writes the metal gimbal's films to public/marks/gimbal, on ink and on
 * paper: the gimbal of scripts/build/armillary.json built as a detailed
 * solid, lit out of the dark and filmed by a moving camera, settling into
 * the logo as its rings close.
 *
 *   gt-armillary-gimbal-metal-{dark,light}.mp4
 *   gt-armillary-gimbal-metal-plain-{dark,light}.mp4
 *   gt-armillary-gimbal-metal-glyph-{dark,light}.mp4
 *   gt-armillary-gimbal-line-glyph-{dark,light}.mp4
 *   gt-armillary-gimbal-line-{dark,light}.mp4
 *   gt-armillary-gimbal-ascii-glyph-{dark,light}.mp4
 *   gt-armillary-gimbal-chars-glyph-{dark,light}.mp4
 *
 * The gimbal is built at the place scripts/lib/armillary-pieces.mjs gives
 * each piece in every frame: the meridian and the G as round rods, the
 * frame engraved with a degree scale, the T as a brushed and
 * bevelled plate, and, while the rings stand parted, the axles that hang the
 * meridian on the frame and the G on the meridian, with a collar at each
 * end. The axles span the space between the rings, so they shrink to
 * nothing as the rings close. three.js draws each frame in Chrome. The film
 * opens in the dark with a rim light on the rods, the room's light comes up
 * and its reflections travel along the metal, and the camera moves in close
 * and low, round the parted rings and back out. The rings close and the
 * camera comes face on, while the meridian and the G, which turn at one
 * even speed throughout, slow smoothly over their last second and a half
 * and come to rest on the logo. Over that last turn each frame settles into the flat
 * gimbal's own frame at the same turns (gimbalCoverage): the logo's gaps and
 * ends form in the metal while it is still turning, and at rest it is the
 * logo. A light passes across it and the room goes dark again, so
 * the film loops. Each solid carries a hull a little wider than itself in
 * the ground's color, drawn from behind, so wherever it passes in front of
 * another it leaves a gap round itself, by depth. The plain film is the same
 * gimbal with a plain frame, no axles or collars and a softer shine, and it
 * ends on the flat logo: once the gimbal rests, a soft band of light crosses
 * it from the bottom left to the top right, and behind the band the metal is
 * the shipped flat mark (public/marks/production/gt-mark.svg) over the same
 * view, which holds and then fades into the ground. The numbers are under
 * metal in armillary.json.
 *
 * Usage:
 *   node scripts/build/armillary-metal.mjs        every film in both themes (pnpm build:armillary-metal)
 *   node scripts/build/armillary-metal.mjs --film plain
 *                                                  one film, metal or a name under metal.variants
 *   node scripts/build/armillary-metal.mjs --sheet <out.png> --times 0,1.5,3 [--film plain] [--theme dark] [--size 320]
 *                                                  a contact sheet of the given seconds, for tuning
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { stripTypeScriptTypes } from 'node:module';
import { join } from 'node:path';

import { chromium } from 'playwright-core';

import { GLYPHS } from '../../src/lib/glyph-inventory.ts';
import { alongAt, asciiCells, crisp, inkAt, markReach, TYPE_FACE, TYPE_FAMILY, GLYPH_FACES, GLYPH_FAMILY, glyphCells, glyphSheet, glyphsAt, pose, sheetAt, smooth, sweepAt, touchesOf, track, turnAt } from '../../src/lib/gimbal/motion.ts';
import { angles, gimbalCoverage, pieces, SPHERE } from '../lib/armillary-pieces.mjs';
import { helpIfAsked } from '../lib/help.mjs';
import { chromePath, ROOT } from '../lib/site-pages.mjs';

helpIfAsked(import.meta.url);

const OUT = 'public/marks/gimbal';
const A = JSON.parse(readFileSync(join(ROOT, 'scripts/build/armillary.json'), 'utf8'));
/** the dot-matrix header's dot and threshold, which the ASCII film's cells keep */
const HEADER = JSON.parse(readFileSync(join(ROOT, 'scripts/build/ascii-header.json'), 'utf8'));
const DOTS = { dot: HEADER.dot, threshold: HEADER.mark.threshold, gamma: A.metal.cells.gamma };
/** the typed ASCII film's ramp, the ASCII loader's own (scripts/build/logo-ascii.json) */
const LOADER = JSON.parse(readFileSync(join(ROOT, 'scripts/build/logo-ascii.json'), 'utf8'));
/* the characters hand over to the vector mark as it prints */
const TYPED = { ...DOTS, ramp: { chars: LOADER.ramp, cuts: LOADER.cuts, floor: LOADER.floor, handover: true } };
const M = A.metal;
const V = A.versions[M.version];
const arg = (k) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? undefined : process.argv[i + 1];
};
const SHEET = arg('sheet');
/** the flat logo's outline, read from the shipped file, never redrawn */
const markPath = (file) => readFileSync(join(ROOT, file), 'utf8').match(/ d="([^"]+)"/)[1];
/** the films: the gimbal as built, then each variant, with its theme values laid over the gimbal's */
const FILMS = [
  { name: 'metal', file: M.file, scale: true, axles: true, seconds: M.seconds, light: track(M.light), themes: M.themes },
  ...Object.entries(M.variants ?? {}).map(([name, own]) => {
    /* a variant drawn from another keeps that one's numbers and changes its own */
    const v = own.from ? { ...M.variants[own.from], ...own } : own;
    return {
    name,
    style: v.style ?? 'metal',
    file: v.file,
    scale: v.scale ?? true,
    axles: v.axles ?? true,
    seconds: v.seconds ?? M.seconds,
    light: track(v.light ?? M.light),
    flat: v.flat && { ...v.flat, path: markPath(v.flat.mark) },
    /* a line film's settle into the logo, the seconds over which the flat gimbal's gaps open */
    settle: v.settle,
    /* a line film with no ending of its own: its ink, and the seconds over which the logo it holds fades into the ground */
    ink: v.ink,
    out: v.out,
    glyphs: v.glyphs && { ...v.glyphs, path: markPath(v.glyphs.mark) },
    themes: Object.fromEntries(Object.entries(M.themes).map(([k, th]) => [k, { ...th, ...v.themes?.[k], studio: { ...th.studio, ...v.themes?.[k]?.studio } }])),
    };
  }),
];
const ONLY = arg('film') ?? (SHEET ? 'metal' : undefined);
if (ONLY && !FILMS.some((f) => f.name === ONLY)) throw new Error(`armillary-metal: no film ${ONLY}; the films are ${FILMS.map((f) => f.name).join(', ')}`);
/** the film's side in px, each frame drawn at `SS` times that and averaged down */
const SIZE = Number(arg('size') ?? M.size);
const SS = 2;
const PX = SIZE * SS;
/** the view at rest, as the GIFs frame the logo */
const REST = 207.4 * 1.24;
const [CX, CY] = SPHERE.centre;
const W = SPHERE.weight;
const GROUND = M.grounds;

const lap = track(M.lap);
const camera = track(M.camera);

/** The view a face-on camera sees, in the logo's 256 unit square (y down). */
const viewOf = (c) => [CX + c.tx - c.h / 2, CY - c.ty - c.h / 2, c.h, c.h];

/** Second `t` of `film`: the gimbal's turns, its pieces in three.js's axes (y up, z towards the viewer), the camera and the light. */
function frame(t, film) {
  const [s] = lap(t);
  /* the rings part and close on the gimbal's lap; the meridian and the G each turn once, at one even speed from before the film
     opens, then slow over the last `brake` seconds with their speed falling on a smoothstep, so the speed and the slowing both
     change without a step, coming to rest exactly on the logo */
  const a = { ...angles(V, s) };
  for (const [k, [from, to]] of Object.entries(M.turns)) a[k] = turnAt(V.turns[k].turn, from, to, M.brake, t);
  const P = pieces(A, 'gimbal', a, V.nest);
  const [yaw, pitch, roll, h, tx, ty, fov] = camera(t);
  const [env, rim, turn, reveal] = film.light(t);
  const face = Math.abs(yaw) < 1e-3 && Math.abs(pitch) < 1e-3 && Math.abs(roll) < 1e-3 && fov <= 1;
  return {
    s,
    a,
    /* the pieces, and the axles that hang the meridian on the frame and the G on the meridian while the rings stand parted */
    ...pose(SPHERE, V.nest, P, a, film.axles),
    cam: { yaw, pitch, roll, h, tx, ty, fov },
    light: { env, rim, turn, reveal },
    /* how far the frame has settled into the flat gimbal's own: only once the camera faces it, over the last of the turn */
    form: face ? smooth(M.form[0], M.form[1], t) : 0,
    /* the G drawn over the T, grown over the same seconds */
    over: face ? smooth(M.form[0], M.form[1], t) : 0,
  };
}

/* The page: three.js from node_modules and the gimbal's scene (src/lib/gimbal/scene.ts, the live component's own, its types stripped), served
   through a route since Chrome loads no module from file://. draw() builds one frame and returns its pixels, bottom row first, with its hulls
   (the frame) or without (the metal the flat gimbal is cut from). */
const HTML = `<!doctype html><html><head><style>html,body{margin:0}canvas{display:block}</style>
<style>
${GLYPH_FACES.map(([name, file]) => `@font-face{font-family:${name};src:url(http://armillary.local/fonts/katagami/${file})}`).join('\n')}
</style>
<style>@font-face{font-family:${TYPE_FACE[0]};src:url(http://armillary.local/fonts/katagami/${TYPE_FACE[1]})}</style>
<script type="importmap">{"imports":{"three":"http://armillary.local/three/build/three.module.js","three/addons/":"http://armillary.local/three/examples/jsm/"}}</script></head><body>
<script type="module">
import * as THREE from 'three';
import { createGimbalScene } from 'http://armillary.local/gimbal/scene.js';
import { drawGimbalLines } from 'http://armillary.local/gimbal/lines.js';
import { drawGlyphSheet } from 'http://armillary.local/gimbal/sheet.js';
const PX = ${PX};
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true });
renderer.setSize(PX, PX);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const gimbal = createGimbalScene(THREE, renderer, { weight: ${W} });

window.draw = (f, o, hulls) => {
  gimbal.draw(f, o, hulls);
  const gl = renderer.getContext();
  const buf = new Uint8Array(PX * PX * 4);
  gl.readPixels(0, 0, PX, PX, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
};
/* the line drawing (src/lib/gimbal/lines.ts) on a 2D canvas, its pixels bottom row first as draw() returns them */
window.drawLines = (f, look) => {
  const c = (window.lineCanvas ??= document.createElement('canvas'));
  c.width = c.height = PX;
  const x = c.getContext('2d');
  drawGimbalLines(x, f, look, PX);
  const px = x.getImageData(0, 0, PX, PX).data;
  const buf = new Uint8Array(PX * PX * 4);
  for (let y = 0; y < PX; y++) buf.set(px.subarray((PX - 1 - y) * PX * 4, (PX - y) * PX * 4), y * PX * 4);
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
};
/* the flat logo's path filled at the film's size over the view, its cover per pixel, top row first */
window.flat = (d, view, size) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  const k = size / view[2];
  x.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k);
  x.fill(new Path2D(d), 'nonzero');
  const px = x.getImageData(0, 0, size, size).data;
  let s = '';
  for (let i = 3; i < px.length; i += 4) s += String.fromCharCode(px[i]);
  return btoa(s);
};
const FAMILY = ${JSON.stringify(GLYPH_FAMILY)};
/* the glyph sheet (src/lib/gimbal/sheet.ts), each glyph [x, y, side, character, alpha] in the page's px, filled in white and cut by the
   flat logo's path over the view; the cover per pixel, top row first */
window.sheet = async (list, inventory, d, view) => {
  await Promise.all(${JSON.stringify(GLYPH_FACES.map(([name]) => name))}.map((f) => document.fonts.load('500 32px ' + f, inventory.join(''))));
  const c = (window.sheetCanvas ??= document.createElement('canvas'));
  c.width = c.height = PX;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  drawGlyphSheet(x, list, FAMILY);
  const k = PX / view[2];
  x.globalCompositeOperation = 'destination-in';
  x.setTransform(k, 0, 0, k, -view[0] * k, -view[1] * k);
  x.fill(new Path2D(d), 'nonzero');
  const data = x.getImageData(0, 0, PX, PX).data;
  let s = '';
  for (let i = 3; i < data.length; i += 4) s += String.fromCharCode(data[i]);
  return btoa(s);
};
/* the ASCII film's cells: each dot [x, y, r] and each character [x, y, ch, alpha] in the page's px, filled in white; the cover per pixel */
window.cells = async (dots, chars, px, inventory, typed, typePx) => {
  await document.fonts.load('400 ' + typePx + 'px ' + ${JSON.stringify(TYPE_FACE[0])}, ${JSON.stringify(LOADER.ramp)});
  await Promise.all(${JSON.stringify(GLYPH_FACES.map(([name]) => name))}.map((f) => document.fonts.load('500 ' + px + 'px ' + f, inventory.join(''))));
  const c = (window.cellCanvas ??= document.createElement('canvas'));
  c.width = c.height = PX;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  for (const [cx, cy, r] of dots) {
    x.beginPath();
    x.arc(cx, cy, r, 0, 2 * Math.PI);
    x.fill();
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '400 ' + typePx + 'px ' + ${JSON.stringify(TYPE_FAMILY)};
  for (const [tx, ty, ch] of typed) x.fillText(ch, tx, ty);
  x.font = '500 ' + px + 'px ' + FAMILY;
  for (const [gx, gy, ch, a] of chars) {
    x.globalAlpha = a;
    x.fillText(ch, gx, gy);
  }
  const data = x.getImageData(0, 0, PX, PX).data;
  let s = '';
  for (let i = 3; i < data.length; i += 4) s += String.fromCharCode(data[i]);
  return btoa(s);
};
window.ready = true;
</script></body></html>`;

/** The page's pixels as grays at the film's size, top row first, each the mean of its `SS` by `SS` block. */
function grays(b64) {
  const raw = Buffer.from(b64, 'base64');
  const out = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let acc = 0;
      for (let dy = 0; dy < SS; dy++)
        for (let dx = 0; dx < SS; dx++) {
          const k = ((PX - 1 - (y * SS + dy)) * PX + x * SS + dx) * 4;
          acc += 0.2126 * raw[k] + 0.7152 * raw[k + 1] + 0.0722 * raw[k + 2];
        }
      out[y * SIZE + x] = acc / (SS * SS);
    }
  return out;
}

/** the flat logo's cover per view, rasterised once, with how far along the sweep it starts and ends */
const flats = {};

/** The flat logo over `view`: its cover per pixel, and how far along the sweep's diagonal and across the frame it starts and ends. */
async function markOf(page, path, view) {
  const key = view.join(',');
  if (!flats[key]) {
    const cover = Buffer.from(await page.evaluate(([d, v, n]) => window.flat(d, v, n), [path, view, SIZE]), 'base64');
    let [lo, hi, left, right] = [1, 0, SIZE, 0];
    for (let k = 0; k < cover.length; k++)
      if (cover[k]) {
        const along = alongAt(k % SIZE, Math.floor(k / SIZE), SIZE);
        [lo, hi] = [Math.min(lo, along), Math.max(hi, along)];
        [left, right] = [Math.min(left, k % SIZE), Math.max(right, k % SIZE)];
      }
    /* a glyph stands only where its own width round its place lies on the mark */
    const on = (x, y) => cover[Math.min(SIZE - 1, Math.max(0, Math.round(y))) * SIZE + Math.min(SIZE - 1, Math.max(0, Math.round(x)))] >= 128;
    flats[key] = { cover, lo, hi, left, right, on };
  }
  return flats[key];
}

/**
 * The glyph ending at second `t`. The metal and line films cut their glyphs from the sheet (sheetAt in src/lib/gimbal/motion.ts), drawn and
 * cut by the logo in the page; the ASCII styles take one glyph to a cell of their grid (glyphsAt) and draw it themselves.
 */
async function glyphEnd(page, G, f, t, theme, style) {
  const fl = await markOf(page, G.path, viewOf(f.cam));
  const pitch = (G.pitch * SIZE) / M.size;
  let at;
  let cover = null;
  if (style === 'ascii' || style === 'chars') {
    fl.cells ??= glyphCells(G, SIZE, M.size, fl.on);
    at = glyphsAt(G, t, fl.cells.cells, fl.cells.pitch, fl.left, fl.right, GLYPHS);
  } else {
    fl.boxes ??= glyphSheet(G.sheet, SIZE, M.size, touchesOf((x, y) => fl.cover[y * SIZE + x] / 255, SIZE, 0.5));
    at = sheetAt(G, t, fl.boxes, pitch, fl.left, fl.right, GLYPHS);
    const shown = at.list.map(([x, y, s, ch, a]) => [x * SS, y * SS, s * SS, ch, a]);
    const raw = Buffer.from(await page.evaluate(([l, inv, d, v]) => window.sheet(l, inv, d, v), [shown, GLYPHS, G.path, viewOf(f.cam)]), 'base64');
    cover = Buffer.alloc(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        let acc = 0;
        for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) acc += raw[(y * SS + dy) * PX + x * SS + dx];
        cover[y * SIZE + x] = Math.round(acc / (SS * SS));
      }
  }
  const { list, printed, gone } = at;
  return { list, cover, mark: fl.cover, printed, gone, ink: parseInt(G.ink[theme].slice(1, 3), 16), fade: 1 - smooth(G.out[0], G.out[1], t) };
}

/**
 * The ASCII film's frame: the metal's light and the mark's cover taken per cell of the glyph ending's grid, laid out by asciiCells
 * (src/lib/gimbal/motion.ts) as the header's round dots with the ending's glyphs in their own cells, and drawn by the page.
 */
async function cellsFrame(page, G, tone, mark, flat, glyphs, weight, ink, g0, grid = DOTS) {
  const pitch = (G.pitch * SIZE) / M.size;
  /* how near the mark each cell lies, so the typed hand-over clears every cell whose character would touch it */
  const near = grid.ramp?.handover && mark ? nearOf(mark, pitch) : () => false;
  const mean = (arr, cx, cy) => {
    let [acc, n] = [0, 0];
    for (let y = Math.max(0, Math.floor(cy - pitch / 2)); y < Math.min(SIZE, Math.ceil(cy + pitch / 2)); y++)
      for (let x = Math.max(0, Math.floor(cx - pitch / 2)); x < Math.min(SIZE, Math.ceil(cx + pitch / 2)); x++) {
        acc += arr(y * SIZE + x);
        n++;
      }
    return n ? acc / n : 0;
  };
  const { dots, chars, typed } = asciiCells(
    SIZE,
    pitch,
    grid,
    (cx, cy) => {
      const m = mark ? mean((k) => mark[k] / 255, cx, cy) : 0;
      return { tone: mean(tone, cx, cy), flat: flat(cx, cy), mark: m, weight: weight(cx, cy), near: near(cx, cy) };
    },
    glyphs,
  );
  const scale = (list) => list.map(([x, y, ...rest]) => [x * SS, y * SS, ...rest.map((v, i) => (i === 0 && typeof v === 'number' ? v * SS : v))]);
  /* a typed character fills its square cell at a size a little over the pitch, since a monospace face is taller than it is wide */
  const raw = Buffer.from(
    await page.evaluate(([d, c, px, inv, ty, tpx]) => window.cells(d, c, px, inv, ty, tpx), [scale(dots), scale(chars), pitch * SS, GLYPHS, scale(typed), pitch * SS * 1.2]),
    'base64',
  );
  const px = Buffer.alloc(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let acc = 0;
      for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) acc += raw[(y * SS + dy) * PX + x * SS + dx];
      let v = g0 + ((ink - g0) * acc) / (SS * SS * 255);
      /* a typed film hands over to the vector mark itself, inking in once the characters near it have cleared */
      if (grid.ramp?.handover && mark) v += (g0 + (ink - g0) * (mark[y * SIZE + x] / 255) - v) * inkAt(flat(x, y)) * weight(x, y) * (mark[y * SIZE + x] / 255);
      px[y * SIZE + x] = Math.round(v);
    }
  return px;
}

/** each mark cover's markReach at the cells' pitch, worked out once */
const nears = new WeakMap();
const nearOf = (cover, pitch) => {
  if (!nears.has(cover)) nears.set(cover, markReach((x, y) => cover[y * SIZE + x] / 255, SIZE, pitch));
  return nears.get(cover);
};

/** Second `t` of `film` on `theme`, as grays. */
async function shoot(page, t, film, theme) {
  const f = frame(t, film);
  const ground = GROUND[theme];
  /* the line film draws its lines in the logo's ink */
  const lineInk = film.style === 'line' ? (film.glyphs ?? film.flat ?? film).ink[theme] : undefined;
  const o = { ...film.themes[theme], theme: `${film.name}-${theme}`, ground, halo: M.halo, scale: film.scale };
  const g0 = parseInt(ground.slice(1, 3), 16);
  /* the line film is a flat drawing of the same frame (src/lib/gimbal/lines.ts); the others are lit solids */
  const lines = film.style === 'line' && { ground, ink: lineInk, weight: W };
  /* how far the line film has settled: from its start the frame is the flat gimbal's, the union of its lines with its own gaps opening from
     nothing, once, so at the end of the settle it is the flat gimbal */
  const settled = lines ? smooth(film.settle[0], film.settle[1], t) : 0;
  let solid;
  if (settled > 0) {
    const scaled = { ...A, gaps: Object.fromEntries(Object.entries(A.gaps).map(([name, g]) => [name, g * settled])) };
    const cover = gimbalCoverage(scaled, f.a, V.nest, viewOf(f.cam), SIZE);
    const inkV = parseInt(lineInk.slice(1, 3), 16);
    solid = Float32Array.from(cover, (c) => g0 + (inkV - g0) * c);
  } else solid = grays(await page.evaluate(([fr, op, ln]) => (ln ? window.drawLines(fr, ln) : window.draw(fr, op, true)), [f, o, lines]));
  let bare = null;
  let cov = null;
  if (f.form > 0 && !lines) {
    /* settling into the logo: the metal without hulls, cut to the flat gimbal's frame at the same turns and view, over the solid frame */
    bare = grays(await page.evaluate(([fr, op]) => window.draw(fr, op, false), [f, o]));
    cov = gimbalCoverage(A, f.a, V.nest, viewOf(f.cam), SIZE);
  }
  /* on paper the light comes in as a soft band that crosses the frame from the top left, uncovering the metal, and leaves the same way;
     on ink the dark is the light's own. reveal runs 0 (before the band) to 1 + soft (all shown) to 2 + 2 soft (all gone) */
  const r = theme === 'light' ? f.light.reveal : 1 + M.soft;
  /* the flat ending: a soft band of light crosses the logo from the bottom left to the top right on a smoothstep, and behind it the metal is
     the flat logo, laid over the same view; the band glows on the mark alone, then the flat logo holds and fades into the ground */
  const F = film.flat;
  let mark = null;
  let sw = null;
  let fade = 1;
  let ink = 0;
  if (F && t > F.sweep[0]) {
    const fl = await markOf(page, F.path, viewOf(f.cam));
    mark = fl.cover;
    sw = sweepAt(F, t, fl.lo, fl.hi);
    fade = 1 - smooth(F.out[0], F.out[1], t);
    ink = parseInt(F.ink[theme].slice(1, 3), 16);
  }
  const G = film.glyphs;
  const gl = G && t > G.break[0] ? await glyphEnd(page, G, f, t, theme, film.style) : null;
  if (film.style === 'ascii' || film.style === 'chars') {
    /* the metal as the cells see it: its light after the glyphs' patches have taken it, the reveal on paper and the fade at the end */
    const inkV = parseInt(G.ink[theme].slice(1, 3), 16);
    const span = Math.abs(inkV - g0);
    const tone = (k) => {
      let v = solid[k];
      if (bare) v += (g0 + (bare[k] - g0) * cov[k] - v) * f.form;
      if (gl) v = g0 + (v - g0) * (1 - gl.gone(k % SIZE, Math.floor(k / SIZE)));
      return Math.min(1, Math.abs(v - g0) / span);
    };
    const markCover = gl ? gl.mark : (await markOf(page, G.path, viewOf(f.cam))).cover;
    const weight = (x, y) => {
      const d = (x + y) / (2 * SIZE);
      return (gl ? gl.fade : 1) * smooth(0, M.soft, r - d) * (1 - smooth(0, M.soft, r - 1 - M.soft - d));
    };
    return cellsFrame(page, G, tone, gl ? markCover : null, (x) => (gl ? gl.printed(x) : 0), gl ? gl.list : [], weight, inkV, g0, film.style === 'chars' ? TYPED : DOTS);
  }
  const inkRise = film.style === 'line' && theme !== 'light' ? Math.min(1, Math.max(f.light.env, f.light.rim)) ** 2.2 : 1;
  const px = Buffer.alloc(SIZE * SIZE);
  for (let k = 0; k < px.length; k++) {
    let v = solid[k];
    /* the metal settles into the flat gimbal's own lines */
    if (bare) v += (g0 + (bare[k] - g0) * cov[k] - v) * f.form;
    /* on ink a line drawing takes no light, so it comes up out of the dark on the light's own levels */
    if (inkRise < 1) v = g0 + (v - g0) * inkRise;
    if (film.out) v = g0 + (v - g0) * (1 - smooth(film.out[0], film.out[1], t));
    if (gl) {
      const x = k % SIZE;
      /* the metal gives way cell by cell as its glyph appears, the glyphs ink over it, and the print front lays the flat logo over both; a line
         drawing breaks with a clean edge, since a soft one would only grey its ink */
      const gone = gl.gone(x, Math.floor(k / SIZE));
      v = g0 + (v - g0) * (1 - (film.style === 'line' ? crisp(gone) : gone));
      v += (gl.ink - v) * (gl.cover[k] / 255);
      v += (g0 + (gl.ink - g0) * (gl.mark[k] / 255) - v) * gl.printed(x);
      v = g0 + (v - g0) * gl.fade;
    }
    if (mark) {
      const m = mark[k] / 255;
      const along = alongAt(k % SIZE, Math.floor(k / SIZE), SIZE);
      v += (g0 + (ink - g0) * m - v) * sw.flat(along);
      v += (255 - v) * m * sw.light(along);
      v = g0 + (v - g0) * fade;
    }
    const d = ((k % SIZE) + Math.floor(k / SIZE)) / (2 * SIZE);
    const shown = smooth(0, M.soft, r - d) * (1 - smooth(0, M.soft, r - 1 - M.soft - d));
    px[k] = Math.round(g0 + (v - g0) * shown);
  }
  return px;
}

const browser = await chromium.launch({ executablePath: chromePath(), headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: PX, height: PX }, deviceScaleFactor: 1 });
  await page.route('http://armillary.local/**', (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/index.html') return route.fulfill({ body: HTML, contentType: 'text/html' });
    if (pathname === '/gimbal/scene.js') return route.fulfill({ body: stripTypeScriptTypes(readFileSync(join(ROOT, 'src/lib/gimbal/scene.ts'), 'utf8')), contentType: 'text/javascript' });
    if (pathname === '/gimbal/sheet.js') return route.fulfill({ body: stripTypeScriptTypes(readFileSync(join(ROOT, 'src/lib/gimbal/sheet.ts'), 'utf8')), contentType: 'text/javascript' });
    if (pathname === '/gimbal/lines.js') return route.fulfill({ body: stripTypeScriptTypes(readFileSync(join(ROOT, 'src/lib/gimbal/lines.ts'), 'utf8')), contentType: 'text/javascript' });
    if (pathname.startsWith('/fonts/')) return route.fulfill({ body: readFileSync(join(ROOT, 'public', pathname)), contentType: 'font/woff2' });
    return route.fulfill({ body: readFileSync(join(ROOT, 'node_modules', pathname)), contentType: 'text/javascript' });
  });
  page.on('pageerror', (e) => {
    console.error(`armillary-metal: the page failed: ${e.message}`);
    process.exitCode = 1;
  });
  page.on('console', (m) => m.type() === 'error' && console.error(`armillary-metal: ${m.text()}`));
  await page.goto('http://armillary.local/index.html');
  await page.waitForFunction('window.ready === true');
  const dir = mkdtempSync(join(tmpdir(), 'armillary-metal-'));
  if (SHEET) {
    const times = arg('times').split(',').map(Number);
    const theme = arg('theme') ?? 'dark';
    const film = FILMS.find((f) => f.name === ONLY);
    for (const [i, t] of times.entries()) writeFileSync(join(dir, `f${String(i).padStart(3, '0')}.gray`), await shoot(page, t, film, theme));
    const cols = Math.min(times.length, 4);
    const tile = `tile=${cols}x${Math.ceil(times.length / cols)}:padding=4:color=0x444444`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'image2', '-c:v', 'rawvideo', '-pixel_format', 'gray', '-video_size', `${SIZE}x${SIZE}`, '-i', join(dir, 'f%03d.gray'), '-vf', tile, '-frames:v', '1', SHEET]);
    console.log(`armillary-metal: wrote ${SHEET}`);
  } else {
    mkdirSync(join(ROOT, OUT), { recursive: true });
    for (const film of FILMS.filter((f) => !ONLY || f.name === ONLY))
      for (const theme of Object.keys(GROUND)) {
        const n = Math.round(film.seconds * M.fps);
        for (let i = 0; i < n; i++) writeFileSync(join(dir, `f${String(i).padStart(3, '0')}.gray`), await shoot(page, i / M.fps, film, theme));
        const file = join(ROOT, OUT, `${film.file}-${theme}.mp4`);
        /* H.264 in 4:2:0 so every browser plays it, gray throughout, the index at the front so it starts at once */
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'image2', '-c:v', 'rawvideo', '-pixel_format', 'gray', '-video_size', `${SIZE}x${SIZE}`, '-framerate', String(M.fps), '-i', join(dir, 'f%03d.gray'), '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(M.crf), '-tune', 'film', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file]);
        console.log(`armillary-metal: wrote ${OUT}/${film.file}-${theme}.mp4, ${n} frames at ${M.fps} fps, ${SIZE} px, ${Math.round(statSync(file).size / 1024)} KB`);
      }
  }
  rmSync(dir, { recursive: true, force: true });
} finally {
  await browser.close();
}
