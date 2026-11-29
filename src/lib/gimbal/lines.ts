/**
 * The line gimbal as a flat drawing on a 2D canvas, the way a knot diagram is drawn. Each ring is projected from the frame's 3D state through
 * the frame's own camera (the same camera scene.ts films the metal with) into a curve on the screen, sampled finely, with its depth and its
 * width at every sample: a ring is one weight in the logo's units, so its width on the screen follows the view's perspective. The T is the
 * flat letter in its plane.
 *
 * Over and under: where two lines cross, the nearer one stands over. The one under is cut square: a sample of it goes wherever its own cross
 * section comes within the gap of the line over it, so each piece it leaves ends straight across the stroke, the gap the same width all
 * round. The T, a plate, is cut by a ring in front of it the other way: the ring's band, the gap wider each side, is taken out of it. Where two
 * lines meet at one depth, as the meridian meets the frame at its poles, the order is set rather than measured: the frame stands over the
 * rings it carries, so a ring tucks under it with a square cut, and as the rings close that cut narrows to nothing, so the ring runs into the
 * frame as the logo draws it. At rest the order between the rings is the logo's: the meridian over the G where it faces the viewer and under
 * it where it faces away, and the G over the T. Nothing is ever merged into a blob, since a line under another is cut before either is drawn.
 *
 * One source for the films (pnpm build:armillary-metal serves this file to headless Chrome with its types stripped) and the live component.
 * It imports nothing at run time.
 */
import type { GimbalFrame, Vec3 } from './scene';

export type LineLook = {
  ground: string;
  ink: string;
  /** the line weight and the gap a line leaves round one passing over it, in the logo's units */
  weight: number;
  gap: number;
  /** how far out of the T's plane a ring must stand at rest, in the logo's units, to cut the T or be cut by it (armillary.json deep times the ring) */
  deep: number;
  /** how far the logo's order sets one ring over another at rest, in the logo's units (twice armillary.json ramp times the ring) */
  order: number;
};

const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** One line on the screen: its samples' places, half widths, keys (depth towards the viewer plus its order) and pixels a unit. */
type Strand = { line: number; x: Float64Array; y: Float64Array; h: Float64Array; key: Float64Array; k: Float64Array; z: Float64Array; n: number; closed: boolean };

const FRAME = 0;
const MERIDIAN = 1;
const G = 2;

/** The frame's camera as scene.ts sets it: a world point to the screen of a canvas `size` px across, and a screen point to the T's plane. */
function cameraOf(c: GimbalFrame['cam'], size: number) {
  const D = Math.PI / 180;
  const dir: Vec3 = [Math.sin(c.yaw * D) * Math.cos(c.pitch * D), Math.sin(c.pitch * D), Math.cos(c.yaw * D) * Math.cos(c.pitch * D)];
  const ortho = c.fov <= 1;
  const dist = ortho ? 3000 : c.h / 2 / Math.tan((c.fov * D) / 2);
  const pos: Vec3 = [c.tx + dir[0] * dist, c.ty + dir[1] * dist, dir[2] * dist];
  const up: Vec3 = [Math.sin(c.roll * D), Math.cos(c.roll * D), 0];
  /* three.js's lookAt: z from the target to the eye, x = up × z, y = z × x */
  let ax: Vec3 = [up[1] * dir[2] - up[2] * dir[1], up[2] * dir[0] - up[0] * dir[2], up[0] * dir[1] - up[1] * dir[0]];
  const l = Math.hypot(...ax) || 1;
  ax = [ax[0] / l, ax[1] / l, ax[2] / l];
  const ay: Vec3 = [dir[1] * ax[2] - dir[2] * ax[1], dir[2] * ax[0] - dir[0] * ax[2], dir[0] * ax[1] - dir[1] * ax[0]];
  const tanH = ortho ? 0 : Math.tan((c.fov * D) / 2);
  const near = ortho ? 1 : Math.max(1, dist - 400);
  const half = size / 2;
  /** a world point on the screen: x, y in px, k px a unit there, z its depth towards the viewer from the target's; null behind the near plane */
  const project = (p: Vec3) => {
    const d = [p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]];
    const depth = -(d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2]);
    if (depth < near) return null;
    const k = ortho ? size / c.h : half / (depth * tanH);
    return { x: half + (d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]) * k, y: half - (d[0] * ay[0] + d[1] * ay[1] + d[2] * ay[2]) * k, k, z: dist - depth };
  };
  /** the depth towards the viewer of the plane z = 0 behind the screen point (x, y), or null where the view runs along it */
  const plane = (x: number, y: number) => {
    let o: Vec3;
    let r: Vec3;
    if (ortho) {
      const [u, v] = [((x - half) * c.h) / size, ((half - y) * c.h) / size];
      o = [pos[0] + ax[0] * u + ay[0] * v, pos[1] + ax[1] * u + ay[1] * v, pos[2] + ax[2] * u + ay[2] * v];
      r = [-dir[0], -dir[1], -dir[2]];
    } else {
      const [u, v] = [((x - half) / half) * tanH, ((half - y) / half) * tanH];
      o = pos;
      r = [ax[0] * u + ay[0] * v - dir[0], ax[1] * u + ay[1] * v - dir[1], ax[2] * u + ay[2] * v - dir[2]];
    }
    if (Math.abs(r[2]) < 1e-6) return null;
    const t = -o[2] / r[2];
    /* depth along the view: the ray's run along -dir */
    const depth = t * -(r[0] * dir[0] + r[1] * dir[1] + r[2] * dir[2]);
    return dist - depth;
  };
  return { project, plane };
}

/** Distance between segments a0-a1 and b0-b1, with how far along b the nearest point lies (0 to 1). */
function segDist(ax0: number, ay0: number, ax1: number, ay1: number, bx0: number, by0: number, bx1: number, by1: number): [number, number] {
  const [ux, uy, vx, vy] = [ax1 - ax0, ay1 - ay0, bx1 - bx0, by1 - by0];
  const den = ux * vy - uy * vx;
  if (Math.abs(den) > 1e-12) {
    const s = ((bx0 - ax0) * vy - (by0 - ay0) * vx) / den;
    const t = ((bx0 - ax0) * uy - (by0 - ay0) * ux) / den;
    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) return [0, t];
  }
  const vv = vx * vx + vy * vy || 1;
  const uu = ux * ux + uy * uy || 1;
  /* the four endpoint distances: an end of a to b, an end of b to a */
  let best = Infinity;
  let at = 0;
  for (const [px, py] of [
    [ax0, ay0],
    [ax1, ay1],
  ]) {
    const t = Math.min(1, Math.max(0, ((px - bx0) * vx + (py - by0) * vy) / vv));
    const d = Math.hypot(px - bx0 - t * vx, py - by0 - t * vy);
    if (d < best) [best, at] = [d, t];
  }
  for (const [px, py, t] of [
    [bx0, by0, 0],
    [bx1, by1, 1],
  ]) {
    const s = Math.min(1, Math.max(0, ((px - ax0) * ux + (py - ay0) * uy) / uu));
    const d = Math.hypot(px - ax0 - s * ux, py - ay0 - s * uy);
    if (d < best) [best, at] = [d, t];
  }
  return [best, at];
}

/**
 * Draws frame `f` as a line drawing on `ctx`, a canvas `size` px across, in `look`'s ink on its ground. `step` is the samples' spacing in px.
 */
export function drawGimbalLines(ctx: CanvasRenderingContext2D, f: GimbalFrame, look: LineLook, size: number, step = 1) {
  const { project, plane } = cameraOf(f.cam, size);
  const W = look.weight;
  /* the logo's order takes over from depth only as the rings close the last of the way, where depth no longer tells them apart */
  const lam = smooth(0, 0.05, f.nest);
  const K = look.order;
  const merR = Math.hypot(...f.meridian[0]);
  /* the frame stands over the rings it carries where they meet at one depth, by less than half the room between them, so where they truly
     cross depth still decides */
  const frameOver = 0.5 * Math.max(0, f.ringR - merR) + 0.01;
  /* a ring beside the frame tucks under it with the logo's gap while the rings stand parted; once they have all but closed it runs into the
     frame, as the logo draws it, and a ring a sliver inside the frame merges with it, since the frame's own band covers it */
  const frameGap = f.nest >= 0.15 ? look.gap : -Infinity;
  const tDeep = (1 - lam) * look.deep + lam * (W / 2);
  const bias = (line: number, zw: number) => (line === FRAME ? frameOver : line === MERIDIAN ? (1 - lam) * (zw >= 0 ? K : -K) : 0);
  const tBias = (1 - lam) * (-K / 2);
  const margin = 4 * W * (size / Math.max(1, f.cam.h)) + 8;

  /* each line sampled `step` px apart on the screen, broken where it runs behind the near plane or far off the canvas */
  const strands: Strand[] = [];
  const strandOf = (line: number, pts: Vec3[], closed: boolean) => {
    const xs: number[] = [];
    const ys: number[] = [];
    const hs: number[] = [];
    const keys: number[] = [];
    const ks: number[] = [];
    const zs: number[] = [];
    const flush = (wrap: boolean) => {
      if (xs.length > 1) {
        const n = xs.length;
        strands.push({ line, x: Float64Array.from(xs), y: Float64Array.from(ys), h: Float64Array.from(hs), key: Float64Array.from(keys), k: Float64Array.from(ks), z: Float64Array.from(zs), n, closed: wrap });
      }
      for (const a of [xs, ys, hs, keys, ks, zs]) a.length = 0;
    };
    const push = (p: Vec3) => {
      const s = project(p);
      const off = !s || s.x < -margin || s.y < -margin || s.x > size + margin || s.y > size + margin;
      if (!s || off) {
        flush(false);
        return;
      }
      xs.push(s.x);
      ys.push(s.y);
      hs.push((W / 2) * s.k);
      keys.push(s.z + bias(line, p[2]));
      ks.push(s.k);
      zs.push(p[2]);
    };
    const m = pts.length;
    let whole = true;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const [a, b] = [pts[i], pts[(i + 1) % m]];
      const [pa, pb] = [project(a), project(b)];
      const len = pa && pb ? Math.hypot(pb.x - pa.x, pb.y - pa.y) : 4;
      const parts = Math.max(1, Math.ceil(len / step));
      for (let j = 0; j < parts; j++) {
        const u = j / parts;
        const before = xs.length;
        push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
        if (xs.length === before) whole = false;
      }
    }
    if (!closed) push(pts[m - 1]);
    flush(closed && whole);
  };
  const ring: Vec3[] = [];
  for (let i = 0; i < 720; i++) ring.push([f.ringR * Math.cos((i * Math.PI) / 360), f.ringR * Math.sin((i * Math.PI) / 360), 0]);
  strandOf(FRAME, ring, true);
  strandOf(MERIDIAN, f.meridian, false);
  strandOf(G, f.g, false);

  /* the T, a flat letter in its plane, as a polygon on the screen */
  const tPolys: number[][] = [];
  const face = f.t.map((p) => project([p[0], p[1], 0]));
  if (face.every(Boolean)) tPolys.push((face as { x: number; y: number }[]).flatMap((p) => [p.x, p.y]));
  let [tx0, ty0, tx1, ty1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of tPolys)
    for (let i = 0; i < poly.length; i += 2) [tx0, ty0, tx1, ty1] = [Math.min(tx0, poly[i]), Math.min(ty0, poly[i + 1]), Math.max(tx1, poly[i]), Math.max(ty1, poly[i + 1])];
  const tCentre = project([0, 0, 0]);
  /* the bar's and the stem's centre lines on the screen, each [x0, y0, x1, y1] */
  const tAxes: number[][] = [];
  if (f.tee) {
    const e = f.tee;
    const [barY, stemX] = [(e.top + e.foot) / 2, (e.stemLeft + e.stemRight) / 2];
    for (const [p, q] of [
      [[e.left, barY, 0], [e.right, barY, 0]],
      [[stemX, e.foot, 0], [stemX, e.bottom, 0]],
    ] as Vec3[][]) {
      const [a, b] = [project(p), project(q)];
      if (a && b) tAxes.push([a.x, a.y, b.x, b.y]);
    }
    if (tAxes.length < 2) tAxes.length = 0;
  }
  /** the T's key at a screen point: its plane's depth there and its order */
  const tKey = (x: number, y: number) => (plane(x, y) ?? tCentre?.z ?? 0) + tBias;
  /** how far (x, y) lies outside the T's outline, 0 inside it */
  const tDist = (x: number, y: number) => {
    let d = Infinity;
    for (const poly of tPolys) {
      let inside = false;
      const n = poly.length / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [x0, y0, x1, y1] = [poly[j * 2], poly[j * 2 + 1], poly[i * 2], poly[i * 2 + 1]];
        if (y0 > y !== y1 > y && x < ((x1 - x0) * (y - y0)) / (y1 - y0) + x0) inside = !inside;
        const [ex, ey] = [x1 - x0, y1 - y0];
        const u = Math.min(1, Math.max(0, ((x - x0) * ex + (y - y0) * ey) / (ex * ex + ey * ey || 1)));
        d = Math.min(d, Math.hypot(x - x0 - u * ex, y - y0 - u * ey));
      }
      if (inside) return 0;
    }
    return d;
  };

  /* every segment of every strand, binned on a grid by its box grown by the widest reach a cut can have */
  let hMax = 0;
  for (const s of strands) for (let i = 0; i < s.n; i++) hMax = Math.max(hMax, s.h[i]);
  const gMax = Math.max(look.gap, 0) * (2 * hMax) / W;
  const reach = 2 * hMax + gMax + 2;
  const cell = Math.max(16, reach);
  const cols = Math.ceil((size + 2 * margin) / cell) + 1;
  const bins = new Map<number, number[]>();
  const binOf = (x: number, y: number) => Math.floor((y + margin) / cell) * cols + Math.floor((x + margin) / cell);
  strands.forEach((s, si) => {
    const last = s.closed ? s.n : s.n - 1;
    for (let i = 0; i < last; i++) {
      const j = (i + 1) % s.n;
      const [x0, x1] = [Math.min(s.x[i], s.x[j]) - reach, Math.max(s.x[i], s.x[j]) + reach];
      const [y0, y1] = [Math.min(s.y[i], s.y[j]) - reach, Math.max(s.y[i], s.y[j]) + reach];
      for (let cy = Math.floor((y0 + margin) / cell); cy <= Math.floor((y1 + margin) / cell); cy++)
        for (let cx = Math.floor((x0 + margin) / cell); cx <= Math.floor((x1 + margin) / cell); cx++) {
          const k = cy * cols + cx;
          let list = bins.get(k);
          if (!list) bins.set(k, (list = []));
          list.push(si, i);
        }
    }
  });

  /* where each strand's centre line crosses another's: the sample on each, and which stands over there */
  type Crossing = { at: number; other: number; over: boolean };
  const crossings: Crossing[][] = strands.map(() => []);
  strands.forEach((s, si) => {
    const last = s.closed ? s.n : s.n - 1;
    for (let i = 0; i < last; i++) {
      const i2 = (i + 1) % s.n;
      const list = bins.get(binOf(s.x[i], s.y[i]));
      if (!list) continue;
      for (let q = 0; q < list.length; q += 2) {
        const oi = list[q];
        if (oi <= si || strands[oi].line === s.line) continue;
        const o = strands[oi];
        const j = list[q + 1];
        const j2 = (j + 1) % o.n;
        const [ux, uy, vx, vy] = [s.x[i2] - s.x[i], s.y[i2] - s.y[i], o.x[j2] - o.x[j], o.y[j2] - o.y[j]];
        const den = ux * vy - uy * vx;
        if (Math.abs(den) < 1e-12) continue;
        const a = ((o.x[j] - s.x[i]) * vy - (o.y[j] - s.y[i]) * vx) / den;
        const b = ((o.x[j] - s.x[i]) * uy - (o.y[j] - s.y[i]) * ux) / den;
        if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
        const ks = s.key[i] + (s.key[i2] - s.key[i]) * a;
        const ko = o.key[j] + (o.key[j2] - o.key[j]) * b;
        crossings[si].push({ at: a < 0.5 ? i : i2, other: o.line, over: ks > ko });
        crossings[oi].push({ at: b < 0.5 ? j : j2, other: s.line, over: ko > ks });
      }
    }
  });

  /*
   * Which samples of each strand are kept. Round each line another comes near, a sample is near it where its cross section comes within the
   * other's half width and the gap. A stretch of such samples round a crossing goes where the strand passes under there, cut square at both
   * ends. A stretch with no crossing, where two lines run side by side, goes from the farther one, except that a ring running beside the frame
   * tucks under it, so the frame is never nicked by a ring inside it.
   */
  /* the samples of each line that run across the T in front of it, which cut the T */
  const acrossT = strands.map((s) => new Uint8Array(s.n));
  const kept = strands.map((s, si) => {
    const keep = new Uint8Array(s.n).fill(1);
    const selfCut = new Uint8Array(s.n);
    const near = new Uint8Array(s.n);
    const nearKey = new Float64Array(s.n);
    /* the strand's length along it at each sample, so a ring seen nearly edge on can tell its far half from its near one */
    const run = new Float64Array(s.n);
    for (let i = 1; i < s.n; i++) run[i] = run[i - 1] + Math.hypot(s.x[i] - s.x[i - 1], s.y[i] - s.y[i - 1]);
    const total = run[s.n - 1] + (s.closed ? Math.hypot(s.x[0] - s.x[s.n - 1], s.y[0] - s.y[s.n - 1]) : 0);
    for (const line of [FRAME, MERIDIAN, G]) {
      /* a ring is near itself where its far half runs beside its near half, more than its width and the gap away along it and running the same way */
      const self = line === s.line;
      /* once the rings have all but closed, a ring's two halves run into the frame together, as the logo draws them */
      if (self && (line === FRAME || frameGap === -Infinity)) continue;
      near.fill(0);
      for (let i = 0; i < s.n; i++) {
        const [a, b] = [s.closed ? (i - 1 + s.n) % s.n : Math.max(0, i - 1), s.closed ? (i + 1) % s.n : Math.min(s.n - 1, i + 1)];
        let [tx, ty] = [s.x[b] - s.x[a], s.y[b] - s.y[a]];
        const tl = Math.hypot(tx, ty) || 1;
        [tx, ty] = [tx / tl, ty / tl];
        const [nx, ny] = [-ty * s.h[i], tx * s.h[i]];
        const list = bins.get(binOf(s.x[i], s.y[i]));
        if (!list) continue;
        const gap = (line === FRAME || s.line === FRAME ? frameGap : look.gap) * s.k[i];
        let best = Infinity;
        for (let q = 0; q < list.length; q += 2) {
          const o = strands[list[q]];
          if (o.line !== line || (self && list[q] !== si)) continue;
          const j = list[q + 1];
          const j2 = (j + 1) % o.n;
          if (self) {
            const apart = Math.abs(run[i] - run[j]);
            if (Math.min(apart, s.closed ? total - apart : Infinity) < 1.2 * (2 * s.h[i] + gap)) continue;
            const [ex, ey] = [o.x[j2] - o.x[j], o.y[j2] - o.y[j]];
            if (Math.abs(tx * ex + ty * ey) < 0.87 * (Math.hypot(ex, ey) || 1)) continue;
          }
          const [d, u] = segDist(s.x[i] - nx, s.y[i] - ny, s.x[i] + nx, s.y[i] + ny, o.x[j], o.y[j], o.x[j2], o.y[j2]);
          const over = d - (o.h[j] + (o.h[j2] - o.h[j]) * u + gap);
          if (over < 0 && over < best) {
            best = over;
            near[i] = 1;
            nearKey[i] = o.key[j] + (o.key[j2] - o.key[j]) * u;
          }
        }
      }
      const cs = crossings[si].filter((c) => c.other === line);
      for (const [a, b] of runsOf(near, s.n, s.closed)) {
        const inRun = cs.filter((c) => (b >= s.n ? c.at >= a || c.at <= b - s.n : c.at >= a && c.at <= b));
        for (let q = a; q <= b; q++) {
          const i = q % s.n;
          let cut: boolean;
          if (inRun.length) {
            /* the crossing nearest along the strand decides */
            let nearest = inRun[0];
            let dist = Infinity;
            for (const c of inRun) {
              const d = Math.min(Math.abs(c.at - i), s.closed ? s.n - Math.abs(c.at - i) : Infinity);
              if (d < dist) [dist, nearest] = [d, c];
            }
            cut = !nearest.over;
          } else cut = line === FRAME ? true : s.line === FRAME ? false : nearKey[i] > s.key[i];
          if (cut) keep[i] = 0;
          if (cut && self) selfCut[i] = 1;
        }
      }
    }
    /* where a ring seen nearly edge on turns behind itself, the far half's cut runs back as long as the far half's cross section still lies
       inside the near half's band, so its square end is hidden in the band and leaves no step against it */
    const covered = (px: number, py: number, i: number) => {
      const list = bins.get(binOf(px, py));
      if (!list) return false;
      for (let q = 0; q < list.length; q += 2) {
        if (list[q] !== si) continue;
        const j = list[q + 1];
        const apart = Math.abs(run[i] - run[j]);
        if (Math.min(apart, s.closed ? total - apart : Infinity) < 2 * s.h[i]) continue;
        const j2 = (j + 1) % s.n;
        const [ex, ey] = [s.x[j2] - s.x[j], s.y[j2] - s.y[j]];
        const u = Math.min(1, Math.max(0, ((px - s.x[j]) * ex + (py - s.y[j]) * ey) / (ex * ex + ey * ey || 1)));
        if (Math.hypot(px - s.x[j] - u * ex, py - s.y[j] - u * ey) < s.h[j] - 0.75) return true;
      }
      return false;
    };
    const tangentAt = (i: number): [number, number] => {
      const [a2, b2] = [s.closed ? (i - 1 + s.n) % s.n : Math.max(0, i - 1), s.closed ? (i + 1) % s.n : Math.min(s.n - 1, i + 1)];
      const [tx, ty] = [s.x[b2] - s.x[a2], s.y[b2] - s.y[a2]];
      const l = Math.hypot(tx, ty) || 1;
      return [tx / l, ty / l];
    };
    for (const [a, b] of runsOf(selfCut, s.n, s.closed)) {
      for (const [from, dir] of [
        [a, -1],
        [b, 1],
      ]) {
        /* a tight turn, one that comes back on itself within twice the weight and the gap, goes whole, so the near half ends square before it */
        const t0 = tangentAt(((from % s.n) + s.n) % s.n);
        const walked: number[] = [];
        let len = 0;
        const limit = 4 * (2 * s.h[((from % s.n) + s.n) % s.n] + look.gap * s.k[((from % s.n) + s.n) % s.n]);
        let tight = false;
        for (let q = from + dir; len < limit; q += dir) {
          if (!s.closed && (q < 0 || q >= s.n)) break;
          const i = ((q % s.n) + s.n) % s.n;
          const j = (((q - dir) % s.n) + s.n) % s.n;
          len += Math.hypot(s.x[i] - s.x[j], s.y[i] - s.y[j]);
          walked.push(i);
          const t = tangentAt(i);
          if (t[0] * t0[0] + t[1] * t0[1] <= -0.8) {
            tight = true;
            break;
          }
        }
        if (tight) {
          for (const k of walked) keep[k] = 0;
          continue;
        }
        for (let q = from + dir, steps = 0; steps < s.n; q += dir, steps++) {
          if (!s.closed && (q < 0 || q >= s.n)) break;
          const i = ((q % s.n) + s.n) % s.n;
          if (!keep[i]) break;
          const [a2, b2] = [s.closed ? (i - 1 + s.n) % s.n : Math.max(0, i - 1), s.closed ? (i + 1) % s.n : Math.min(s.n - 1, i + 1)];
          let [tx, ty] = [s.x[b2] - s.x[a2], s.y[b2] - s.y[a2]];
          const tl = Math.hypot(tx, ty) || 1;
          [tx, ty] = [tx / tl, ty / tl];
          if (!covered(s.x[i] - ty * s.h[i], s.y[i] + tx * s.h[i], i) || !covered(s.x[i] + ty * s.h[i], s.y[i] - tx * s.h[i], i)) break;
          keep[i] = 0;
        }
      }
    }
    /*
     * The T and the line. A sample is near the T where its cross section comes within the gap of the T's outline, and on it where its cross
     * section overlaps the T. Near the T within half the weight and the gap either side of where the line overlaps it, the line
     * crosses the T, and the nearer one stands over by more than tDeep: the line is cut where the T is, and where the line is, the T is cut.
     * Farther along, where the line only runs beside the T, the line goes, so the letter keeps its shape. The frame lies in the T's plane
     * and neither cuts the other, as the bar and the stem run into the ring in the logo.
     */
    if (tPolys.length && s.line !== FRAME) {
      const nearT = new Uint8Array(s.n);
      const onT = new Uint8Array(s.n);
      for (let i = 0; i < s.n; i++) {
        const g = look.gap * s.k[i];
        const pad = s.h[i] + g;
        if (s.x[i] < tx0 - pad || s.x[i] > tx1 + pad || s.y[i] < ty0 - pad || s.y[i] > ty1 + pad) continue;
        const [a, b] = [s.closed ? (i - 1 + s.n) % s.n : Math.max(0, i - 1), s.closed ? (i + 1) % s.n : Math.min(s.n - 1, i + 1)];
        let [tx, ty] = [s.x[b] - s.x[a], s.y[b] - s.y[a]];
        const tl = Math.hypot(tx, ty) || 1;
        [tx, ty] = [tx / tl, ty / tl];
        for (let w = 0; w <= 6; w++) {
          const v = (w / 3 - 1) * s.h[i];
          const d = tDist(s.x[i] - ty * v, s.y[i] + tx * v);
          if (d === 0) onT[i] = 1;
          if (d < g) nearT[i] = 1;
        }
        /* a line running along the bar or the stem within 30 degrees of it runs beside it, though it overlaps its edge */
        if (onT[i] && tAxes.length) {
          const [bar, stem] = tAxes;
          const along = segDist(s.x[i], s.y[i], s.x[i], s.y[i], bar[0], bar[1], bar[2], bar[3])[0] <= segDist(s.x[i], s.y[i], s.x[i], s.y[i], stem[0], stem[1], stem[2], stem[3])[0] ? bar : stem;
          const [ax, ay] = [along[2] - along[0], along[3] - along[1]];
          if (Math.abs(tx * ay - ty * ax) / (Math.hypot(ax, ay) || 1) < 0.5) onT[i] = 0;
        }
      }
      for (const [a, b] of runsOf(nearT, s.n, s.closed)) {
        const on: number[] = [];
        for (let q = a; q <= b; q++) if (onT[q % s.n]) on.push(q);
        for (let q = a; q <= b; q++) {
          const i = q % s.n;
          /* the nearest sample on the T, and how far along the line it lies */
          let at = -1;
          let len = Infinity;
          for (const r of on) {
            let d = 0;
            for (let k = Math.min(q, r); k < Math.max(q, r); k++) d += Math.hypot(s.x[(k + 1) % s.n] - s.x[k % s.n], s.y[(k + 1) % s.n] - s.y[k % s.n]);
            if (d < len) [len, at] = [d, r % s.n];
          }
          if (at < 0 || len > (s.h[i] + look.gap * s.k[i])) keep[i] = 0;
          else if (tKey(s.x[at], s.y[at]) > s.key[at] + tDeep) keep[i] = 0;
          else if (s.key[at] > tKey(s.x[at], s.y[at]) + tDeep) acrossT[si][i] = 1;
        }
      }
    }
    /* a cut shorter than the gap is no cut, so a stroke never shows a hairline across it */
    const cut = keep.map((v) => 1 - v) as Uint8Array;
    for (const [a, b] of runsOf(cut, s.n, s.closed)) {
      if (!s.closed && (a === 0 || b === s.n - 1)) continue;
      let len = 0;
      for (let q = a; q < b; q++) len += Math.hypot(s.x[(q + 1) % s.n] - s.x[q % s.n], s.y[(q + 1) % s.n] - s.y[q % s.n]);
      if (len < look.gap * s.k[a % s.n]) for (let q = a; q <= b; q++) keep[q % s.n] = 1;
    }
    /* a piece a cut leaves shorter than three times the weight goes, so a cut never leaves a stub */
    for (const [a, b] of runsOf(keep, s.n, s.closed)) {
      if (a === 0 && b === s.n - 1) continue;
      let len = 0;
      for (let q = a; q < b; q++) len += Math.hypot(s.x[(q + 1) % s.n] - s.x[q % s.n], s.y[(q + 1) % s.n] - s.y[q % s.n]);
      if (len < 6 * s.h[a % s.n]) for (let q = a; q <= b; q++) keep[q % s.n] = 0;
    }
    for (let i = 0; i < s.n; i++) if (!keep[i]) acrossT[si][i] = 0;
    return keep;
  });

  /*
   * The T's cuts, square across its bar and its stem, as a ring's are: a station along either goes wherever a ring standing in front of the T
   * by more than tDeep comes within the gap of the station's cross section, and its strip is taken out of the plate. A piece
   * of the bar or the stem left shorter than twice the weight goes too, unless it is the stretch where the two join.
   */
  const tee = f.tee;
  const tCuts: Vec3[][] = [];
  if (tee && tPolys.length) {
    const overT = (x: number, y: number) => {
      const list = bins.get(binOf(x, y));
      if (!list) return false;
      for (let q = 0; q < list.length; q += 2) {
        const o = strands[list[q]];
        const j = list[q + 1];
        const j2 = (j + 1) % o.n;
        if (!acrossT[list[q]][j] && !acrossT[list[q]][j2]) continue;
        const [ex, ey] = [o.x[j2] - o.x[j], o.y[j2] - o.y[j]];
        const u = Math.min(1, Math.max(0, ((x - o.x[j]) * ex + (y - o.y[j]) * ey) / (ex * ex + ey * ey || 1)));
        const d = Math.hypot(x - o.x[j] - u * ex, y - o.y[j] - u * ey);
        if (d < o.h[j] + (o.h[j2] - o.h[j]) * u + look.gap * (o.k[j] + (o.k[j2] - o.k[j]) * u)) return true;
      }
      return false;
    };
    /* one part of the T: along from a to b, its cross section from c to d, `at(s, w)` a point of it in the T's plane, `wide` the span its cut
       clears across (the fillets with it), `joint` the stretch along it joined to the other part */
    const part = (a: number, b: number, c: number, d: number, at: (sv: number, wv: number) => Vec3, wide: [number, number], joint: [number, number], free = true) => {
      const p0 = project(at(a, (c + d) / 2));
      const p1 = project(at(b, (c + d) / 2));
      const n = p0 && p1 ? Math.max(2, Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y) / step)) : 2;
      const sOf = (i: number) => a + ((b - a) * i) / n;
      const gone = new Uint8Array(n);
      for (let i = 0; i < n; i++)
        for (let w = 0; w <= 6 && !gone[i]; w++) {
          const p = project(at(sOf(i + 0.5), c + ((d - c) * w) / 6));
          if (p && overT(p.x, p.y)) gone[i] = 1;
        }
      if (!gone.some(Boolean)) return;
      const [j0, j1] = [Math.min(...joint), Math.max(...joint)];
      /* a cut that stops within the fillet and a weight of the other part runs on to its edge, so no stub of the part is left on the joint */
      const reach = fillet + W;
      for (const [edge, side] of [
        [j0, -1],
        [j1, 1],
      ]) {
        /* the stations outside the joint on this side, nearest the edge first */
        const out = Array.from({ length: n }, (_, i) => i).filter((i) => (sOf(i + 0.5) - edge) * side > 0);
        out.sort((p, q) => Math.abs(sOf(p + 0.5) - edge) - Math.abs(sOf(q + 0.5) - edge));
        const first = out.findIndex((i) => gone[i]);
        if (first >= 0 && Math.abs(sOf(out[first] + 0.5) - edge) < reach) for (const i of out.slice(0, first)) gone[i] = 1;
      }
      for (const [i0, i1] of spans(gone.map((v) => 1 - v) as Uint8Array)) {
        const [s0, s1] = [sOf(i0), sOf(i1 + 1)];
        if (Math.abs(s1 - s0) < 2 * W && !(Math.max(s0, s1) > j0 && Math.min(s0, s1) < j1)) gone.fill(1, i0, i1 + 1);
      }
      for (const [i0, i1] of spans(gone)) {
        const out = Math.sign(b - a) * W;
        const [s0, s1] = [i0 === 0 ? a - out : sOf(i0), i1 === n - 1 ? b + (free ? out : 0) : sOf(i1 + 1)];
        const box: Vec3[] = [];
        for (const sv of [s0, s1]) for (const wv of wide) box.push(at(sv, wv));
        tCuts.push(box);
      }
    };
    const fillet = tee.fillet;
    const joint: [number, number] = [tee.stemLeft, tee.stemRight];
    part(tee.left, tee.right, tee.foot, tee.top, (sv, wv) => [sv, wv, 0], [tee.foot - tee.fillet - 1, tee.top + W], joint);
    part(tee.bottom, tee.foot, tee.stemLeft, tee.stemRight, (sv, wv) => [wv, sv, 0], [tee.stemLeft - fillet - 1, tee.stemRight + fillet + 1], [tee.foot, tee.foot], false);
  }

  /* the drawing: the ground, the T with its cuts taken out, then the kept runs of the rings */
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = look.ground;
  ctx.fillRect(0, 0, size, size);
  if (tPolys.length) {
    const layer = tLayer(size);
    const t = layer.getContext('2d') as CanvasRenderingContext2D;
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, size, size);
    t.fillStyle = look.ink;
    /* every polygon wound the same way, so one nonzero fill is their union with no seam where two meet */
    const fillAll = (polys: number[][]) => {
      t.beginPath();
      for (const poly of polys) {
        let area = 0;
        for (let i = 0, n = poly.length; i < n; i += 2) area += poly[i] * poly[(i + 3) % n] - poly[(i + 2) % n] * poly[i + 1];
        const pts = area >= 0 ? poly : poly.flatMap((_, i, p) => (i % 2 ? [] : [p[p.length - 2 - i], p[p.length - 1 - i]]));
        t.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) t.lineTo(pts[i], pts[i + 1]);
        t.closePath();
      }
      t.fill('nonzero');
    };
    fillAll(tPolys);
    t.globalCompositeOperation = 'destination-out';
    fillAll(tCuts.map((box) => hull(box.map(project).filter(Boolean) as { x: number; y: number }[])).filter((h) => h.length >= 6));
    ctx.drawImage(layer, 0, 0);
  }
  ctx.fillStyle = look.ink;
  ctx.strokeStyle = look.ink;
  strands.forEach((s, si) => {
    for (const [a, b] of runsOf(kept[si], s.n, s.closed)) {
      strokeRun(ctx, s, a, b, (i) => s.h[i]);
    }
  });
  ctx.restore();
}

/** The runs of set entries of an open list, each [first, last]. */
function spans(set: Uint8Array) {
  const out: [number, number][] = [];
  let from = -1;
  for (let i = 0; i <= set.length; i++) {
    if (i < set.length && set[i]) {
      if (from < 0) from = i;
    } else if (from >= 0) {
      out.push([from, i - 1]);
      from = -1;
    }
  }
  return out;
}

/** The convex hull of points, as [x0, y0, x1, y1, ...]. */
function hull(pts: { x: number; y: number }[]) {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: typeof p) => {
    const out: typeof p = [];
    for (const q of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return half(p).concat(half([...p].reverse())).flatMap((q) => [q.x, q.y]);
}

let tCanvas: HTMLCanvasElement | null = null;
const tLayer = (size: number) => {
  tCanvas ??= document.createElement('canvas');
  if (tCanvas.width !== size) tCanvas.width = tCanvas.height = size;
  return tCanvas;
};

/** The runs of set samples, [first, last] with last past n where a closed strand's run wraps round; [0, n] for a closed strand set throughout. */
function runsOf(set: Uint8Array, n: number, closed: boolean): [number, number][] {
  const out: [number, number][] = [];
  if (closed && set.every(Boolean)) return [[0, n]];
  let start = 0;
  if (closed) while (set[start]) start++;
  let from = -1;
  for (let q = 0; q <= n; q++) {
    const i = closed ? (start + q) % n : q;
    const on = q < n && set[i];
    if (on && from < 0) from = closed ? start + q : q;
    if (!on && from >= 0) {
      out.push([from, closed ? start + q - 1 : q - 1]);
      from = -1;
    }
  }
  return out;
}

/**
 * The samples a to b of strand `s` as one band, `half(i)` wide each side of the line, square at the run's two ends. The band is stroked in
 * stretches of one width with round joins, each running a sample into the next so no seam shows where the width steps with the perspective.
 */
function strokeRun(x: CanvasRenderingContext2D, s: Strand, a: number, b: number, half: (i: number) => number) {
  const at = (i: number) => ((i % s.n) + s.n) % s.n;
  const whole = s.closed && b - a >= s.n;
  x.lineJoin = 'round';
  x.lineCap = 'butt';
  let q0 = a;
  while (q0 < b) {
    const w0 = half(at(q0));
    let q1 = q0 + 1;
    let sum = w0;
    while (q1 < b && Math.abs(half(at(q1)) - w0) <= 0.1) sum += half(at(q1++));
    x.lineWidth = (2 * sum) / (q1 - q0);
    x.beginPath();
    if (whole && q0 === a && q1 >= b) {
      x.moveTo(s.x[0], s.y[0]);
      for (let q = 1; q < s.n; q++) x.lineTo(s.x[q], s.y[q]);
      x.closePath();
    } else {
      const [from, to] = [q0 > a || whole ? q0 - 1 : q0, q1 < b || whole ? q1 + 1 : q1];
      x.moveTo(s.x[at(from)], s.y[at(from)]);
      for (let q = from + 1; q <= to; q++) x.lineTo(s.x[at(q)], s.y[at(q)]);
    }
    x.stroke();
    q0 = q1;
  }
}
