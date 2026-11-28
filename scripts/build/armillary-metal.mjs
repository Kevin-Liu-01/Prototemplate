#!/usr/bin/env node
/* oxlint-disable no-console -- a generator reporting what it wrote. */
/**
 * Writes the metal gimbal's GIFs to public/marks/ascii, on ink and on
 * paper: the gimbal of scripts/build/armillary.json built as solids and drawn
 * as metal by three.js, settling into the logo at rest.
 *
 *   gt-armillary-gimbal-metal-{dark,light}.gif
 *
 * The gimbal is built as a solid: the
 * meridian and the G as round metal rods, the ring as a torus and the T as
 * a bevelled plate, each at the place scripts/lib/armillary-pieces.mjs
 * gives it in every frame. three.js draws each frame in Chrome, lit by an
 * environment and seen through an orthographic camera that swings out as
 * the rings part and back to face the logo as they close. Each solid
 * carries a hull a little wider than itself in the ground's color, drawn
 * from behind, so wherever it passes in front of another it leaves the
 * logo's gap round itself, and only by depth. Once the rings have closed
 * and the solids stand at rest, face on, the metal settles into the logo:
 * it is cut to the logo's own outline (gimbalCoverage at rest), so the
 * logo's gaps and ends form in it, the lap starts and ends on the logo in
 * metal and the GIF loops with no seam. ffmpeg encodes the lap in the
 * number of grays under metal, taken from the frames, with no dithering,
 * so the ground stays flat. The numbers are under metal in armillary.json.
 *
 * Usage:
 *   node scripts/build/armillary-metal.mjs        both themes (pnpm build:armillary-metal)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { chromium } from 'playwright-core';

import { angles, gimbalCoverage, lapTimes, pieces, SPHERE } from '../lib/armillary-pieces.mjs';
import { helpIfAsked } from '../lib/help.mjs';
import { chromePath, ROOT } from '../lib/site-pages.mjs';

helpIfAsked(import.meta.url);

const OUT = 'public/marks/ascii';
const A = JSON.parse(readFileSync(join(ROOT, 'scripts/build/armillary.json'), 'utf8'));
const M = A.metal;
const V = A.versions[M.version];
/** the GIF's side in px, each frame drawn at `SS` times that and averaged down, and the view as the other GIFs frame it */
const SIZE = 496;
const SS = 2;
const PAD = 0.12;
const side = 207.4 * (1 + 2 * PAD);
const view = [128 - side / 2, 128 - side / 2, side, side];
const [CX, CY] = SPHERE.centre;
const W = SPHERE.weight;
const GROUND = { dark: '#070707', light: '#ffffff' };

const smooth = (a, b, x) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** Frame `s` of the lap as the page draws it: the pieces in three.js's axes (y up, z towards the camera), the ring's radius and the camera's swing. */
function frame(s) {
  const a = angles(V, s);
  const P = pieces(A, 'gimbal', a, V.nest);
  const map = (p) => [p.x - CX, -(p.y - CY), p.z];
  return {
    meridian: P.meridian.map(map),
    g: P.g.map(map),
    t: P.t.map(map),
    ringR: SPHERE.ring + (V.nest.ring ?? 0) * a.nest,
    yaw: M.yaw * a.nest,
    pitch: M.pitch * a.nest,
    /* how far the frame has settled into the logo: whole at the lap's ends and gone over form.in before the rings part,
       and back over form.out once they have closed, so it settles only while the solids stand exactly at rest */
    form: 1 - smooth(M.form.in[0], M.form.in[1], s) + smooth(M.form.out[0], M.form.out[1], s),
  };
}

/* The page: three.js from node_modules, served through a route since Chrome loads no module from file://. draw() builds one frame's solids and returns its
   pixels, bottom row first, with its hulls (the frame) or without (the metal the logo is cut from) */
const PX = SIZE * SS;
const HTML = `<!doctype html><html><head><style>html,body{margin:0}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"http://armillary.local/three/build/three.module.js","three/addons/":"http://armillary.local/three/examples/jsm/"}}</script></head><body>
<script type="module">
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const PX = ${PX}, SIDE = ${side}, W = ${W};
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(PX, PX);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const pm = new THREE.PMREMGenerator(renderer);
/* a studio: a dark room with a broad softbox overhead, a strip each side, a low fill and a light behind, for dark chrome on paper */
const studio = new THREE.Scene();
studio.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0b0b0b, side: THREE.BackSide })));
const box = (w, h, x, y, z, k) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
  m.position.set(x, y, z);
  m.lookAt(0, 0, 0);
  studio.add(m);
};
box(40, 14, 0, 30, 18, 6);
box(6, 40, -32, 4, 14, 3.2);
box(6, 40, 32, 4, 14, 2.2);
box(50, 6, 0, -26, 24, 0.9);
box(20, 20, 0, 6, -40, 1.4);
const envs = { studio: pm.fromScene(studio, 0.02).texture, room: pm.fromScene(new RoomEnvironment(), 0.04).texture };
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-SIDE / 2, SIDE / 2, SIDE / 2, -SIDE / 2, 1, 4000);
let group = null;
window.draw = (f, o, hulls) => {
  scene.background = new THREE.Color(o.ground);
  scene.environment = envs[o.env];
  if (group) {
    group.traverse((m) => m.geometry && m.geometry.dispose());
    scene.remove(group);
  }
  group = new THREE.Group();
  scene.add(group);
  const metal = new THREE.MeshStandardMaterial({ color: o.metal, metalness: 1, roughness: o.rough });
  const hull = new THREE.MeshBasicMaterial({ color: o.ground, side: THREE.BackSide, toneMapped: false });
  const halo = hulls ? o.halo : 0;
  /* a rod along the points, its ends cut square, with its hull and round hull ends */
  const rod = (pts) => {
    const v = pts.map((p) => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(v, false, 'centripetal');
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, v.length * 2, W / 2, 24, false), metal));
    for (const [u, sign] of [[0, -1], [1, 1]]) {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(W / 2, 24), metal);
      const at = curve.getPointAt(u);
      cap.position.copy(at);
      cap.lookAt(at.clone().add(curve.getTangentAt(u).multiplyScalar(sign)));
      group.add(cap);
    }
    if (!halo) return;
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, v.length * 2, W / 2 + halo, 24, false), hull));
    for (const u of [0, 1]) {
      const end = new THREE.Mesh(new THREE.SphereGeometry(W / 2 + halo, 24, 12), hull);
      end.position.copy(curve.getPointAt(u));
      group.add(end);
    }
  };
  rod(f.meridian);
  rod(f.g);
  group.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2, 32, 360), metal));
  if (halo) group.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2 + halo, 32, 360), hull));
  /* the T as a plate its weight deep, bevelled inside its outline */
  const shape = new THREE.Shape(f.t.map((p) => new THREE.Vector2(p[0], p[1])));
  const bev = 1.4;
  const plate = (grow, mat) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev + grow, bevelSize: bev + grow, bevelOffset: -bev, bevelSegments: 4, curveSegments: 24 });
    g.translate(0, 0, -(W - 2 * bev) / 2);
    group.add(new THREE.Mesh(g, mat));
  };
  plate(0, metal);
  if (halo) plate(halo, hull);
  const [yaw, pitch] = [(f.yaw * Math.PI) / 180, (f.pitch * Math.PI) / 180];
  cam.position.set(1500 * Math.sin(yaw) * Math.cos(pitch), 1500 * Math.sin(pitch), 1500 * Math.cos(yaw) * Math.cos(pitch));
  cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
  const gl = renderer.getContext();
  const buf = new Uint8Array(PX * PX * 4);
  gl.readPixels(0, 0, PX, PX, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
};
window.ready = true;
</script></body></html>`;

/** The page's pixels as grays at the GIF's size, top row first, each the mean of its `SS` by `SS` block. */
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

mkdirSync(join(ROOT, OUT), { recursive: true });
const logo = gimbalCoverage(A, angles(V, 0), V.nest, view, SIZE);
const browser = await chromium.launch({ executablePath: chromePath(), headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: PX, height: PX }, deviceScaleFactor: 1 });
  await page.route('http://armillary.local/**', (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/index.html') return route.fulfill({ body: HTML, contentType: 'text/html' });
    return route.fulfill({ body: readFileSync(join(ROOT, 'node_modules', pathname)), contentType: 'text/javascript' });
  });
  page.on('pageerror', (e) => {
    console.error(`armillary-metal: the page failed: ${e.message}`);
    process.exitCode = 1;
  });
  await page.goto('http://armillary.local/index.html');
  await page.waitForFunction('window.ready === true');
  const times = lapTimes(V);
  for (const [theme, ground] of Object.entries(GROUND)) {
    const o = { ...M.themes[theme], ground, halo: M.halo };
    const g0 = parseInt(ground.slice(1, 3), 16);
    const dir = mkdtempSync(join(tmpdir(), 'armillary-metal-'));
    for (const [i, s] of times.entries()) {
      const f = frame(s);
      const solid = grays(await page.evaluate(([fr, op]) => window.draw(fr, op, true), [f, o]));
      /* settling into the logo: the metal without hulls, cut to the logo's outline, over the solid frame */
      const bare = f.form > 0 ? grays(await page.evaluate(([fr, op]) => window.draw(fr, op, false), [f, o])) : null;
      const px = Buffer.alloc(SIZE * SIZE);
      for (let k = 0; k < px.length; k++) {
        const formed = bare ? g0 + (bare[k] - g0) * logo[k] : 0;
        px[k] = Math.round(bare ? solid[k] + (formed - solid[k]) * f.form : solid[k]);
      }
      writeFileSync(join(dir, `f${String(i).padStart(3, '0')}.gray`), px);
    }
    const file = join(ROOT, OUT, `${M.file}-${theme}.gif`);
    const filter = `split[a][b];[a]palettegen=max_colors=${M.colors}:stats_mode=full:reserve_transparent=0[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'image2', '-c:v', 'rawvideo', '-pixel_format', 'gray', '-video_size', `${SIZE}x${SIZE}`, '-framerate', String(V.lap.fps), '-i', join(dir, 'f%03d.gray'), '-lavfi', filter, '-loop', '0', file]);
    rmSync(dir, { recursive: true, force: true });
    console.log(`armillary-metal: wrote ${OUT}/${M.file}-${theme}.gif, ${times.length} frames at ${V.lap.fps} fps, ${SIZE} px, ${Math.round(statSync(file).size / 1024)} KB`);
  }
} finally {
  await browser.close();
}
