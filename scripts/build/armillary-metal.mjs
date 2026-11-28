#!/usr/bin/env node
/* oxlint-disable no-console -- a generator reporting what it wrote. */
/**
 * Writes the metal gimbal's films to public/marks/ascii, on ink and on
 * paper: the gimbal of scripts/build/armillary.json built as a detailed
 * solid, lit out of the dark and filmed by a moving camera, settling into
 * the logo as its rings close.
 *
 *   gt-armillary-gimbal-metal-{dark,light}.mp4
 *   gt-armillary-gimbal-metal-plain-{dark,light}.mp4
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
import { join } from 'node:path';

import { chromium } from 'playwright-core';

import { angles, gimbalCoverage, pieces, SPHERE } from '../lib/armillary-pieces.mjs';
import { helpIfAsked } from '../lib/help.mjs';
import { chromePath, ROOT } from '../lib/site-pages.mjs';

helpIfAsked(import.meta.url);

const OUT = 'public/marks/ascii';
const A = JSON.parse(readFileSync(join(ROOT, 'scripts/build/armillary.json'), 'utf8'));
const M = A.metal;
const V = A.versions[M.version];
const arg = (k) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? undefined : process.argv[i + 1];
};
const SHEET = arg('sheet');
/** the flat logo's outline, read from the shipped file, never redrawn */
const markPath = (file) => readFileSync(join(ROOT, file), 'utf8').match(/ d="([^"]+)"/)[1];
/** the glyph field's own inventory (src/lib/glyph-field.ts): the letters of "language" in eight scripts */
const GLYPHS = JSON.parse(
  readFileSync(join(ROOT, 'src/lib/glyph-field.ts'), 'utf8')
    .match(/export const GLYPHS: readonly string\[\] = (\[[\s\S]*?\]);/)[1]
    .replace(/'/g, '"')
    .replace(/,\s*\]$/, ']'),
);
/** the films: the gimbal as built, then each variant, with its theme values laid over the gimbal's */
const FILMS = [
  { name: 'metal', file: M.file, scale: true, axles: true, seconds: M.seconds, light: track(M.light), themes: M.themes },
  ...Object.entries(M.variants ?? {}).map(([name, v]) => ({
    name,
    file: v.file,
    scale: v.scale ?? true,
    axles: v.axles ?? true,
    seconds: v.seconds ?? M.seconds,
    light: track(v.light ?? M.light),
    flat: v.flat && { ...v.flat, path: markPath(v.flat.mark) },
    glyphs: v.glyphs && { ...v.glyphs, path: markPath(v.glyphs.mark) },
    themes: Object.fromEntries(Object.entries(M.themes).map(([k, th]) => [k, { ...th, ...v.themes?.[k], studio: { ...th.studio, ...v.themes?.[k]?.studio } }])),
  })),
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
const GROUND = { dark: '#070707', light: '#ffffff' };

const smooth = (a, b, x) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/**
 * A curve through the keys [[t, v1, v2, ...], ...]: each column a monotone
 * cubic (Fritsch and Carlson), so a value moves smoothly through its keys
 * and never overshoots between them.
 */
function track(keys) {
  const ts = keys.map((k) => k[0]);
  const cols = keys[0].length - 1;
  const slopes = Array.from({ length: cols }, (_, c) => {
    const v = keys.map((k) => k[c + 1]);
    const d = ts.slice(1).map((t, i) => (v[i + 1] - v[i]) / (t - ts[i]));
    const m = v.map((_, i) => (i === 0 ? d[0] : i === v.length - 1 ? d.at(-1) : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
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
    if (t >= ts.at(-1)) return keys.at(-1).slice(1);
    const i = ts.findIndex((x, j) => t >= x && t <= ts[j + 1]);
    const h = ts[i + 1] - ts[i];
    const u = (t - ts[i]) / h;
    return slopes.map((m, c) => {
      const [p, q] = [keys[i][c + 1], keys[i + 1][c + 1]];
      return (2 * u ** 3 - 3 * u ** 2 + 1) * p + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * q + (u ** 3 - u ** 2) * h * m[i + 1];
    });
  };
}

const lap = track(M.lap);
const camera = track(M.camera);

/**
 * One ring's turn in degrees at second `t`: `deg` in all, at one speed from
 * `from`, then over the last brake seconds before `to` at that speed times
 * 1 - smoothstep, whose integral is u - u^3 + u^4 / 2, so it ends at rest
 * with no speed and no slowing left. 0 from `to` on, the logo.
 */
function turnAt(deg, from, to, t) {
  const b = M.brake;
  const speed = deg / (to - from - b / 2);
  if (t >= to) return 0;
  if (t <= to - b) return speed * Math.max(0, t - from);
  const u = (t - (to - b)) / b;
  return speed * (to - b - from) + speed * b * (u - u ** 3 + u ** 4 / 2);
}

/** The view a face-on camera sees, in the logo's 256 unit square (y down). */
const viewOf = (c) => [CX + c.tx - c.h / 2, CY - c.ty - c.h / 2, c.h, c.h];

/** Second `t` of `film`: the gimbal's turns, its pieces in three.js's axes (y up, z towards the viewer), the camera and the light. */
function frame(t, film) {
  const [s] = lap(t);
  /* the rings part and close on the gimbal's lap; the meridian and the G each turn once, at one even speed from before the film
     opens, then slow over the last `brake` seconds with their speed falling on a smoothstep, so the speed and the slowing both
     change without a step, coming to rest exactly on the logo */
  const a = { ...angles(V, s) };
  for (const [k, [from, to]] of Object.entries(M.turns)) a[k] = turnAt(V.turns[k].turn, from, to, t);
  const P = pieces(A, 'gimbal', a, V.nest);
  const map = (p) => [p.x - CX, -(p.y - CY), p.z];
  const [yaw, pitch, roll, h, tx, ty, fov] = camera(t);
  const [env, rim, turn, reveal] = film.light(t);
  const merR = SPHERE.meridian.r + (V.nest.meridian ?? 0) * a.nest;
  const ringR = SPHERE.ring + (V.nest.ring ?? 0) * a.nest;
  const meridian = P.meridian.map(map);
  const g = P.g.map(map);
  /* the axles: the meridian hangs on the frame at its poles, and the G turns on the axle the meridian carries, where the G crosses its bar's level */
  const axles = [];
  if (film.axles && a.nest > 0) {
    for (const y of [1, -1]) axles.push([[0, y * merR, 0], [0, y * ringR, 0]]);
    const at = g.reduce((b, p) => (Math.abs(p[1]) < Math.abs(b[1]) ? p : b));
    const r = Math.hypot(at[0], at[2]);
    for (const k of [1, -1]) axles.push([[k * at[0], 0, k * at[2]], [(k * at[0] * merR) / r, 0, (k * at[2] * merR) / r]]);
  }
  const face = Math.abs(yaw) < 1e-3 && Math.abs(pitch) < 1e-3 && Math.abs(roll) < 1e-3 && fov <= 1;
  return {
    s,
    a,
    meridian,
    g,
    t: P.t.map(map),
    axles,
    nest: a.nest,
    ringR,
    cam: { yaw, pitch, roll, h, tx, ty, fov },
    light: { env, rim, turn, reveal },
    /* how far the frame has settled into the flat gimbal's own: only once the camera faces it, over the last of the turn */
    form: face ? smooth(M.form[0], M.form[1], t) : 0,
    /* the G drawn over the T, grown over the same seconds */
    over: face ? smooth(M.form[0], M.form[1], t) : 0,
  };
}

/* The page: three.js from node_modules, served through a route since Chrome loads no module from file://. draw() builds one frame and returns its
   pixels, bottom row first, with its hulls (the frame) or without (the metal the flat gimbal is cut from). */
const HTML = `<!doctype html><html><head><style>html,body{margin:0}canvas{display:block}</style>
<style>
@font-face{font-family:KT;src:url(http://armillary.local/fonts/katagami/KatagamiText.woff2)}
@font-face{font-family:KTA;src:url(http://armillary.local/fonts/katagami/KatagamiText-arabic.woff2)}
@font-face{font-family:KTD;src:url(http://armillary.local/fonts/katagami/KatagamiText-devanagari.woff2)}
@font-face{font-family:KSC;src:url(http://armillary.local/fonts/katagami/KatagamiCJKSC-press.woff2)}
@font-face{font-family:KKR;src:url(http://armillary.local/fonts/katagami/KatagamiCJKKR-press.woff2)}
</style>
<script type="importmap">{"imports":{"three":"http://armillary.local/three/build/three.module.js","three/addons/":"http://armillary.local/three/examples/jsm/"}}</script></head><body>
<script type="module">
import * as THREE from 'three';
const PX = ${PX}, W = ${W};
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true });
renderer.setSize(PX, PX);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const pm = new THREE.PMREMGenerator(renderer);

/* a black studio lit by softboxes: a long one overhead, a strip each side, a low bounce and a bright slit that the glint is */
const studio = (k) => {
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(k.room, k.room, k.room), side: THREE.BackSide })));
  const box = (w, h, x, y, z, v) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  box(44, 12, 0, 30, 16, k.top);
  box(5, 44, -32, 2, 12, k.side);
  box(5, 44, 32, 2, 12, k.side * 0.7);
  box(54, 6, 0, -26, 22, k.low);
  box(3, 60, 0, 0, 38, k.slit);
  box(24, 24, 0, 4, -40, k.back);
  box(30, 22, 0, 6, 44, k.front);
  return pm.fromScene(room, 0.015).texture;
};
const envs = {};

/* the finishes, drawn on canvases: the scale cut round a rod, the frame's degree scale and the T's brushing */
const canvas = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
};
let seed = 401903688;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/* the frame's scale: a tick every 5 degrees on its face, a long one every 30 */
const ticks = (bump) =>
  canvas(4096, 256, (x, w, h) => {
    x.fillStyle = bump ? '#ffffff' : '#808080';
    x.fillRect(0, 0, w, h);
    x.fillStyle = bump ? '#000000' : '#ffffff';
    for (let i = 0; i < 72; i++) {
      const long = i % 6 === 0;
      const [a, b] = long ? [0.13, 0.37] : [0.18, 0.32];
      x.fillRect((i / 72) * w - 3, (1 - b) * h, 6, (b - a) * h);
    }
  });
const scale = ticks(false);
const scaleBump = ticks(true);
const brushed = canvas(512, 512, (x, w, h) => {
  x.fillStyle = '#808080';
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = 100 + rand() * 60;
    x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    x.fillRect(rand() * w - 100, rand() * h, 60 + rand() * 300, 0.5 + rand());
  }
});
brushed.repeat.set(1 / 90, 1 / 90);

const scene = new THREE.Scene();
const persp = new THREE.PerspectiveCamera(30, 1, 1, 100000);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 100000);
const rim = new THREE.DirectionalLight(0xffffff, 0);
rim.position.set(-160, 230, -260);
rim.layers.enable(1);
scene.add(rim);
scene.add(rim.target);
const lit = new THREE.Group();
scene.add(lit);
let group = null;
const DEG = Math.PI / 180;

window.draw = (f, o, hulls) => {
  envs[o.theme] ??= studio(o.studio);
  scene.background = new THREE.Color(o.ground);
  scene.environment = envs[o.theme];
  /* the light's levels run on a curve, so it rises out of the dark and dies back into it evenly to the eye */
  scene.environmentIntensity = Math.max(0, f.light.env) ** 2.2 * o.env;
  scene.environmentRotation.set(0, f.light.turn * DEG, 0);
  rim.intensity = Math.max(0, f.light.rim) ** 2.2 * o.rim;
  if (group) {
    group.traverse((m) => {
      if (m.geometry) m.geometry.dispose();
      if (m.material && m.material.userData.own) m.material.dispose();
    });
    scene.remove(group);
  }
  group = new THREE.Group();
  scene.add(group);
  /* a finish's roughness map is a mid gray, so the metal's roughness is twice the theme's where the map is plain */
  const finish = (map, bump) => {
    const m = new THREE.MeshStandardMaterial({ color: o.metal, metalness: 1, roughness: o.rough * 2, roughnessMap: map, bumpMap: bump, bumpScale: o.bump });
    m.userData.own = true;
    return m;
  };
  const plain = finish(null, null);
  plain.roughness = o.rough;
  const hull = new THREE.MeshBasicMaterial({ color: o.ground, side: THREE.BackSide, toneMapped: false });
  hull.userData.own = true;
  const halo = hulls ? o.halo : 0;
  /* a rod along the points, its ends cut square, with its hull and round hull ends */
  const rod = (pts, radius) => {
    const v = pts.map((p) => new THREE.Vector3(...p));
    const curve = v.length > 2 ? new THREE.CatmullRomCurve3(v, false, 'centripetal') : new THREE.LineCurve3(v[0], v[1]);
    const segs = Math.max(2, v.length * 2);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, 28, false), plain));
    for (const [u, sign] of [[0, -1], [1, 1]]) {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), plain);
      const at = curve.getPointAt(u);
      cap.position.copy(at);
      cap.lookAt(at.clone().add(curve.getTangentAt(u).multiplyScalar(sign)));
      group.add(cap);
    }
    if (!halo) return curve;
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius + halo, 28, false), hull));
    for (const u of [0, 1]) {
      const end = new THREE.Mesh(new THREE.SphereGeometry(radius + halo, 24, 12), hull);
      end.position.copy(curve.getPointAt(u));
      group.add(end);
    }
    return curve;
  };
  rod(f.meridian, W / 2);
  rod(f.g, W / 2);
  /* the frame, its scale on the face towards the viewer, or plain */
  const frameMat = o.scale ? finish(scale, scaleBump) : plain;
  group.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2, 40, 480), frameMat));
  if (halo) group.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2 + halo, 32, 360), hull));
  /* the axles and their collars, which come out of the joints as the rings part */
  for (const [p, q] of f.axles) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    if (len < 0.2) continue;
    rod([p, q], W * 0.2);
    const grow = Math.min(1, f.nest * 1.4);
    for (const [end, k] of [[p, 1], [q, -1]]) {
      const dir = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize().multiplyScalar(k);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.36 * grow, W * 0.36 * grow, W * 0.5 * grow, 32), plain);
      collar.position.set(...end).add(dir.clone().multiplyScalar(W * 0.25 * grow));
      collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(collar);
    }
  }
  /* the T as a brushed plate its weight deep, bevelled inside its outline */
  const shape = new THREE.Shape(f.t.map((p) => new THREE.Vector2(p[0], p[1])));
  const bev = 1.6;
  /* the T and its hull are drawn after the rest and mark the stencil where they show, for the G drawn over them below */
  const plate = (grow, mat) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev + grow, bevelSize: bev + grow, bevelOffset: -bev, bevelSegments: 5, curveSegments: 24 });
    g.translate(0, 0, -(W - 2 * bev) / 2);
    Object.assign(mat, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
    const mesh = new THREE.Mesh(g, mat);
    mesh.renderOrder = 1;
    group.add(mesh);
  };
  const tMat = finish(brushed, null);
  tMat.roughness = o.satin * 2;
  plate(0, tMat);
  if (halo) {
    const tHull = hull.clone();
    tHull.userData.own = true;
    plate(halo, tHull);
  }
  /* the logo draws the G's lower arc across the stem, though the arc lies on the far side of the sphere. Over the last of the turn the G is drawn
     again over the T alone, from a hairline to its weight, with its gap opening in the stem as it grows, so the crossing forms as the logo's other
     gaps do */
  if (f.over > 0.01) {
    const onT = (mat) => {
      const m = mat.clone();
      Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
      m.userData.own = true;
      return m;
    };
    const add = (geo, mat) => {
      const mesh = new THREE.Mesh(geo, onT(mat));
      mesh.layers.set(1);
      group.add(mesh);
    };
    /* only the stretches of the G on the far side of the sphere, so its end at the bar's node stays as it is */
    const runs = [[]];
    for (const p of f.g) {
      if (p[2] < -2 * W) runs.at(-1).push(new THREE.Vector3(...p));
      else if (runs.at(-1).length) runs.push([]);
    }
    for (const run of runs.filter((r) => r.length > 2)) {
      const curve = new THREE.CatmullRomCurve3(run, false, 'centripetal');
      add(new THREE.TubeGeometry(curve, run.length * 2, (W / 2) * f.over, 28, false), plain);
      if (halo) add(new THREE.TubeGeometry(curve, run.length * 2, (W / 2 + halo) * f.over, 28, false), hull);
    }
  }

  /* the camera: round the target by yaw and pitch, rolled, seeing h units across at the target; face on and with no field of view it is the flat view */
  const c = f.cam;
  const target = new THREE.Vector3(c.tx, c.ty, 0);
  const dirc = new THREE.Vector3(Math.sin(c.yaw * DEG) * Math.cos(c.pitch * DEG), Math.sin(c.pitch * DEG), Math.cos(c.yaw * DEG) * Math.cos(c.pitch * DEG));
  let cam;
  if (c.fov <= 1) {
    cam = ortho;
    Object.assign(cam, { left: -c.h / 2, right: c.h / 2, top: c.h / 2, bottom: -c.h / 2, near: 1, far: 6000 });
    cam.position.copy(target).addScaledVector(dirc, 3000);
  } else {
    cam = persp;
    const dist = c.h / 2 / Math.tan((c.fov * DEG) / 2);
    Object.assign(cam, { fov: c.fov, near: Math.max(1, dist - 400), far: dist + 400 });
    cam.position.copy(target).addScaledVector(dirc, dist);
  }
  cam.up.set(Math.sin(c.roll * DEG), Math.cos(c.roll * DEG), 0);
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  cam.layers.set(0);
  renderer.render(scene, cam);
  if (f.over > 0.01) {
    const ground = scene.background;
    renderer.autoClear = false;
    renderer.clearDepth();
    scene.background = null;
    cam.layers.set(1);
    renderer.render(scene, cam);
    scene.background = ground;
    renderer.autoClear = true;
    cam.layers.set(0);
  }
  const gl = renderer.getContext();
  const buf = new Uint8Array(PX * PX * 4);
  gl.readPixels(0, 0, PX, PX, gl.RGBA, gl.UNSIGNED_BYTE, buf);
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
/* glyphs at their places, each [x, y, character, alpha] in the page's px, filled in white at one size; the cover per pixel, top row first */
const FAMILY = 'KT, KTA, KTD, KSC, KKR, "Hiragino Sans", "Apple SD Gothic Neo", Thonburi, "Kohinoor Devanagari", "Geeza Pro", sans-serif';
window.glyphs = async (list, px, inventory) => {
  await Promise.all(['KT', 'KTA', 'KTD', 'KSC', 'KKR'].map((f) => document.fonts.load('500 ' + px + 'px ' + f, inventory.join(''))));
  const c = (window.glyphCanvas ??= document.createElement('canvas'));
  c.width = c.height = PX;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.font = '500 ' + px + 'px ' + FAMILY;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (const [gx, gy, ch, a] of list) {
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
/** how far pixel `k` lies along the sweep's diagonal, 0 at the bottom left corner and 1 at the top right */
const alongAt = (k) => ((k % SIZE) + (SIZE - 1 - Math.floor(k / SIZE))) / (2 * (SIZE - 1));

/** The flat logo over `view`: its cover per pixel, and how far along the sweep's diagonal and across the frame it starts and ends. */
async function markOf(page, path, view) {
  const key = view.join(',');
  if (!flats[key]) {
    const cover = Buffer.from(await page.evaluate(([d, v, n]) => window.flat(d, v, n), [path, view, SIZE]), 'base64');
    let [lo, hi, left, right] = [1, 0, SIZE, 0];
    for (let k = 0; k < cover.length; k++)
      if (cover[k]) {
        const along = alongAt(k);
        [lo, hi] = [Math.min(lo, along), Math.max(hi, along)];
        [left, right] = [Math.min(left, k % SIZE), Math.max(right, k % SIZE)];
      }
    flats[key] = { cover, lo, hi, left, right };
  }
  return flats[key];
}

/** a number in [0, 1) for the integers given, the same on every run */
const hash = (...n) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ (v | 0), 16777619) ^ (h >>> 13);
  return ((h >>> 0) % 100003) / 100003;
};

/** smooth value noise in [0, 1], one value per whole coordinate, eased between them */
function noise(x, y) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((w) => w * w * (3 - 2 * w));
  const a = hash(i, j, 11) + (hash(i + 1, j, 11) - hash(i, j, 11)) * u;
  const b = hash(i, j + 1, 11) + (hash(i + 1, j + 1, 11) - hash(i, j + 1, 11)) * u;
  return a + (b - a) * v;
}

/**
 * The glyph ending at second `t`, as the glyph field condenses its word: the mark is cut into cells at the field's pitch, and a glyph stands
 * on every cell whose centre lies on the mark, so the glyphs draw the mark's shape and never scatter. Over break each cell's metal gives way
 * as its glyph appears, in an order drawn per cell; the glyphs cycle through the field's eight scripts, quickly and then slower, and drift
 * a fraction of a cell off their places and back; over print a front crosses the mark from the left, laying the flat logo down and taking
 * the glyphs it passes, so the logo is solid when it has crossed, and over out it fades into the ground.
 */
async function glyphEnd(page, G, f, t, theme) {
  const fl = await markOf(page, G.path, viewOf(f.cam));
  /* pitch and size are px of the film; a sheet at another size scales them with it */
  const P = (G.pitch * SIZE) / M.size;
  const cols = Math.ceil(SIZE / P);
  const inset = (G.size * SIZE) / M.size / 2 - P / 4;
  const u = (t - G.break[0]) / (G.break[1] - G.break[0]);
  const appear = (r) => smooth(0, 1, (u - r * 0.75) / 0.25);
  /* the order the mark breaks in: a soft noise some cells across, so the metal gives way in soft patches and never in squares */
  const order = (x, y) => noise(x / (G.patch * P), y / (G.patch * P));
  const band = 3 * P;
  const front = fl.left - band + smooth(G.print[0], G.print[1], t) * (fl.right - fl.left + 2 * band);
  const printed = (x) => 1 - smooth(front - band, front + band, x);
  /* the scripts change quickly at first and slower until the print begins, each glyph on its own phase, so they never all change at once */
  const settle = Math.min(1, Math.max(0, (t - G.break[0]) / (G.print[0] - G.break[0])));
  const turned = G.turns * (1 - (1 - settle) ** 3);
  const reach = G.drift * P * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - G.break[0]) / (G.print[1] - G.break[0]))));
  const list = [];
  for (let j = 0; j * P < SIZE; j++)
    for (let i = 0; i < cols; i++) {
      const [cx, cy] = [i * P + P / 2, j * P + P / 2];
      /* as the field insets its edge glyphs by half a glyph: a glyph stands only where its own width round its place lies on the mark */
      const on = (x, y) => fl.cover[Math.min(SIZE - 1, Math.max(0, Math.round(y))) * SIZE + Math.min(SIZE - 1, Math.max(0, Math.round(x)))] >= 128;
      if (![[0, 0], [inset, 0], [-inset, 0], [0, inset], [0, -inset]].every(([dx, dy]) => on(cx + dx, cy + dy))) continue;
      const a = appear(Math.min(1, order(cx, cy) + 0.12 * hash(i, j))) * (1 - printed(cx));
      if (a < 0.01) continue;
      const angle = hash(i, j, 7) * 2 * Math.PI;
      const ch = GLYPHS[Math.floor(hash(i, j, Math.floor(turned + hash(i, j, 3))) * GLYPHS.length)];
      list.push([(cx + Math.cos(angle) * reach) * SS, (cy + Math.sin(angle) * reach) * SS, ch, a]);
    }
  const raw = Buffer.from(await page.evaluate(([l, px, inv]) => window.glyphs(l, px, inv), [list, ((G.size * SIZE) / M.size) * SS, GLYPHS]), 'base64');
  const cover = Buffer.alloc(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      let acc = 0;
      for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) acc += raw[(y * SS + dy) * PX + x * SS + dx];
      cover[y * SIZE + x] = Math.round(acc / (SS * SS));
    }
  return {
    cover,
    mark: fl.cover,
    printed,
    gone: (x, y) => appear(order(x, y)),
    ink: parseInt(G.ink[theme].slice(1, 3), 16),
    fade: 1 - smooth(G.out[0], G.out[1], t),
  };
}

/** Second `t` of `film` on `theme`, as grays. */
async function shoot(page, t, film, theme) {
  const f = frame(t, film);
  const ground = GROUND[theme];
  const o = { ...film.themes[theme], theme: `${film.name}-${theme}`, ground, halo: M.halo, scale: film.scale };
  const g0 = parseInt(ground.slice(1, 3), 16);
  const solid = grays(await page.evaluate(([fr, op]) => window.draw(fr, op, true), [f, o]));
  let bare = null;
  let cov = null;
  if (f.form > 0) {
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
  let pos = 0;
  let glow = 0;
  let fade = 1;
  let ink = 0;
  if (F && t > F.sweep[0]) {
    const fl = await markOf(page, F.path, viewOf(f.cam));
    mark = fl.cover;
    pos = fl.lo - F.band + smooth(F.sweep[0], F.sweep[1], t) * (fl.hi - fl.lo + 2 * F.band);
    glow = F.glow * smooth(F.sweep[0], F.sweep[0] + 0.3, t) * (1 - smooth(F.sweep[1] - 0.3, F.sweep[1], t));
    fade = 1 - smooth(F.out[0], F.out[1], t);
    ink = parseInt(F.ink[theme].slice(1, 3), 16);
  }
  const G = film.glyphs;
  const gl = G && t > G.break[0] ? await glyphEnd(page, G, f, t, theme) : null;
  const px = Buffer.alloc(SIZE * SIZE);
  for (let k = 0; k < px.length; k++) {
    let v = solid[k];
    if (bare) v += (g0 + (bare[k] - g0) * cov[k] - v) * f.form;
    if (gl) {
      const x = k % SIZE;
      /* the metal gives way cell by cell as its glyph appears, the glyphs ink over it, and the print front lays the flat logo over both */
      v = g0 + (v - g0) * (1 - gl.gone(x, Math.floor(k / SIZE)));
      v += (gl.ink - v) * (gl.cover[k] / 255);
      v += (g0 + (gl.ink - g0) * (gl.mark[k] / 255) - v) * gl.printed(x);
      v = g0 + (v - g0) * gl.fade;
    }
    if (mark) {
      const m = mark[k] / 255;
      const along = alongAt(k);
      v += (g0 + (ink - g0) * m - v) * (1 - smooth(pos - F.band / 2, pos + F.band / 2, along));
      v += (255 - v) * m * glow * Math.exp(-(((along - pos) / (F.band * 0.6)) ** 2));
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
