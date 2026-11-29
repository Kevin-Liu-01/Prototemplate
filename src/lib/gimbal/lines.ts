/**
 * The line gimbal as a flat drawing on a 2D canvas, the way a knot diagram is drawn. Each ring is projected from the frame's 3D state through
 * the frame's own camera (the same camera scene.ts films the metal with) into a curve on the screen, sampled finely, with its depth and its
 * width at every sample: a ring is one weight in the logo's units, so its width on the screen follows the view's perspective. The T is the
 * flat letter in its plane.
 *
 * Over and under: a ring is hidden only round a crossing, where another stroke runs across it in front. The one behind is cut square across
 * its stroke for a stretch round the crossing that clears the stroke in front by the logo's gap. How long that stretch is follows the
 * crossing continuously: it narrows to nothing as the two strokes come to run along each other, as their depths come level, and as the end
 * of the stroke in front comes back to the crossing. So a ring never appears or disappears from one frame to the next: a piece only grows
 * out of a gap or shrinks into one, or slides across the edge. Strokes that run side by side or overlap at a shallow angle simply overlap.
 * The T is the letter and stands in front of every ring: a ring is hidden where it runs across the T, with the same continuous gap where it
 * enters and leaves it. The one exception is the logo's own, the G's far arc drawn across the stem at rest, which slides in over the last
 * frames before the hand-over. The frame and the T lie in one plane and neither cuts the other, as the bar and the stem run into the ring
 * in the logo. Near rest the order between the rings is the logo's: the meridian over the G where it faces the viewer and under it where it
 * faces away.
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
  /** how far the logo's order sets one ring over another at rest, in the logo's units (twice armillary.json ramp times the ring) */
  order: number;
};

const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** One line on the screen: its samples' places, half widths, keys (depth towards the viewer plus its order) and pixels a unit. */
type Strand = {
  line: number;
  x: Float64Array;
  y: Float64Array;
  h: Float64Array;
  key: Float64Array;
  k: Float64Array;
  z: Float64Array;
  /** the length along the strand at each sample, in px */
  run: Float64Array;
  n: number;
  closed: boolean;
  /** whether the strand's first and last samples are the line's own ends, rather than where it leaves the canvas or runs behind the eye */
  ends: [boolean, boolean];
};

const FRAME = 0;
const MERIDIAN = 1;
const G = 2;

/** The frame's camera as scene.ts sets it: a world point to the screen of a canvas `size` px across. */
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
  return { project };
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
  const { project } = cameraOf(f.cam, size);
  const W = look.weight;
  /* the logo's order takes over from depth only as the rings close the last of the way, where depth no longer tells them apart */
  const lam = smooth(0, 0.05, f.nest);
  const K = look.order;
  const merR = Math.hypot(...f.meridian[0]);
  /* the frame stands over the rings it carries where they meet at one depth, by less than half the room between them, so where they truly
     cross depth still decides */
  const frameOver = 0.5 * Math.max(0, f.ringR - merR) + 0.01;
  /* the meridian's order turns over smoothly as it passes edge on, so no crossing's order flips in a frame */
  const bias = (line: number, zw: number) => (line === FRAME ? frameOver : line === MERIDIAN ? (1 - lam) * K * (2 * smooth(-W, W, zw) - 1) : 0);
  /* the logo's crossing at rest, the G's far arc across the stem: over the last of the settle its gap against the T slides shut, then its
     gap opens in the stem, each over four frames of the films, ahead of the hand-over to the logo */
  const gOver = smooth(0.02, 0.18, f.over);
  const stemGap = smooth(0.2, 0.4, f.over);
  const farArc = (s: Strand, i: number) => s.line === G && s.z[i] < -2 * W;
  /** how far a gap opens with the angle between two strokes (sine), from none along each other to whole from about 20 degrees */
  const byAngle = (sin: number) => smooth(0.14, 0.34, sin);
  /** the stretch, in px, a stroke of half width `h` gives way along itself to clear a stroke of half width `ho` crossing it at sine `sin`, by `g`,
      at most about three weights */
  const clear = (h: number, ho: number, g: number, sin: number) => {
    const c = Math.sqrt(Math.max(0, 1 - sin * sin));
    return Math.min(2 * (ho + g + h), (ho + g) / Math.max(sin, 1e-3) + (h * c) / Math.max(sin, 1e-3)) * byAngle(sin);
  };
  /* far enough past the canvas that a crossing off it whose gap could reach onto it is still found */
  const margin = 12 * W * (size / Math.max(1, f.cam.h)) + 8;

  /* each line sampled `step` px apart on the screen, broken where it runs behind the near plane or far off the canvas */
  const strands: Strand[] = [];
  const strandOf = (line: number, pts: Vec3[], closed: boolean) => {
    const xs: number[] = [];
    const ys: number[] = [];
    const hs: number[] = [];
    const keys: number[] = [];
    const ks: number[] = [];
    const zs: number[] = [];
    /* whether the samples gathered start at the line's own start */
    let fromStart = !closed;
    const flush = (wrap: boolean, toEnd = false) => {
      if (xs.length > 1) {
        const n = xs.length;
        const run = new Float64Array(n);
        for (let i = 1; i < n; i++) run[i] = run[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
        strands.push({
          line,
          x: Float64Array.from(xs),
          y: Float64Array.from(ys),
          h: Float64Array.from(hs),
          key: Float64Array.from(keys),
          k: Float64Array.from(ks),
          z: Float64Array.from(zs),
          run,
          n,
          closed: wrap,
          ends: [fromStart, toEnd],
        });
      }
      for (const a of [xs, ys, hs, keys, ks, zs]) a.length = 0;
      fromStart = false;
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
    /* a closed ring broken by the edge or the near plane starts at a break, so no piece of it is split at its seam */
    if (closed) {
      const off = pts.findIndex((p) => {
        const q = project(p);
        return !q || q.x < -margin || q.y < -margin || q.x > size + margin || q.y > size + margin;
      });
      if (off > 0) pts = [...pts.slice(off), ...pts.slice(0, off)];
    }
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
    flush(closed && whole, !closed);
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

  /** the strand's unit direction at sample i */
  const dirAt = (s: Strand, i: number): [number, number] => {
    const [a, b] = [s.closed ? (i - 1 + s.n) % s.n : Math.max(0, i - 1), s.closed ? (i + 1) % s.n : Math.min(s.n - 1, i + 1)];
    const [tx, ty] = [s.x[b] - s.x[a], s.y[b] - s.y[a]];
    const l = Math.hypot(tx, ty) || 1;
    return [tx / l, ty / l];
  };
  /** how far along strand s, in px, from its length `at` to its nearer own end, Infinity where neither end is the line's */
  const toEnd = (s: Strand, at: number) => Math.min(s.ends[0] ? at : Infinity, s.ends[1] ? s.run[s.n - 1] - at : Infinity);
  /* the stretches each strand gives way along, each [from, to] in its own length, a closed strand's wrapping past its whole length */
  const hidden: [number, number][][] = strands.map(() => []);

  /* every crossing of two strands' centre lines: the one behind gives way round it, by a stretch that grows smoothly with the angle between
     them, the depth between them and the stroke in front's run past the crossing to its own end */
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
        const sin = Math.abs(den) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1));
        const at = (st: Strand, k: number, k2: number, u: number) => ({
          run: st.run[k] + (k2 === 0 && st.closed ? st.run[st.n - 1] + Math.hypot(st.x[0] - st.x[st.n - 1], st.y[0] - st.y[st.n - 1]) - st.run[k] : st.run[k2] - st.run[k]) * u,
          key: st.key[k] + (st.key[k2] - st.key[k]) * u,
          h: st.h[k] + (st.h[k2] - st.h[k]) * u,
          k: st.k[k] + (st.k[k2] - st.k[k]) * u,
        });
        const [ps, po] = [at(s, i, i2, a), at(o, j, j2, b)];
        const front = ps.key > po.key;
        const [U, P, F, PF] = front ? [oi, po, s, ps] : [si, ps, o, po];
        /* the gap opens with the depth between them, so an order that turns over passes through no gap at all */
        const depth = smooth(0, W, Math.abs(ps.key - po.key));
        /* and with the run of the stroke in front past the crossing to its own end, so an end sweeping over a ring opens its gap from nothing */
        const reachEnd = smooth(0, P.h + look.gap * P.k, toEnd(F, PF.run));
        const g = look.gap * P.k;
        const len = clear(P.h, PF.h, g, sin) * depth * reachEnd;
        if (len > 0) hidden[U].push([P.run - len, P.run + len]);
      }
    }
  });

  /*
   * The T, in front of every ring but the frame, as two strokes, the bar and the stem (from the bar's centre line down), each as wide as its
   * part of the outline. A ring is hidden round where it crosses either one's centre line, by the same stretch as at a crossing of two rings:
   * it grows from nothing as the ring turns from along the stroke to across it, and as the crossing moves in from either end of the bar or the
   * stem, so nothing is hidden or shown in a frame. Where a ring only runs beside the T or across its edge, the two overlap. The G's far arc,
   * over the last of the settle, is hidden less and less, until it runs across the stem.
   */
  const T = f.t;
  if (tPolys.length && T.length >= 32) {
    /* the outline (armillary-pieces.mjs tOutline): 0 the bar's top left, 1 its top right, 2 its bottom right, 16 and 17 the stem's foot */
    const barY = (T[0][1] + T[2][1]) / 2;
    const stemX = (T[16][0] + T[17][0]) / 2;
    const parts = [
      { from: [T[0][0], barY, 0] as Vec3, to: [T[1][0], barY, 0] as Vec3, half: Math.abs(T[0][1] - T[2][1]) / 2, ends: [true, true] },
      { from: [stemX, barY, 0] as Vec3, to: [stemX, T[16][1], 0] as Vec3, half: Math.abs(T[16][0] - T[17][0]) / 2, ends: [true, true] },
    ]
      .map((p) => ({ ...p, a: project(p.from), b: project(p.to) }))
      .filter((p) => p.a && p.b) as { a: { x: number; y: number; k: number }; b: { x: number; y: number; k: number }; half: number; ends: boolean[] }[];
    strands.forEach((s, si) => {
      if (s.line === FRAME) return;
      for (let i = 0; i < (s.closed ? s.n : s.n - 1); i++) {
        const i2 = (i + 1) % s.n;
        for (const p of parts) {
          const [ux, uy, vx, vy] = [s.x[i2] - s.x[i], s.y[i2] - s.y[i], p.b.x - p.a.x, p.b.y - p.a.y];
          const den = ux * vy - uy * vx;
          if (Math.abs(den) < 1e-12) continue;
          const a = ((p.a.x - s.x[i]) * vy - (p.a.y - s.y[i]) * vx) / den;
          const b = ((p.a.x - s.x[i]) * uy - (p.a.y - s.y[i]) * ux) / den;
          if (a < 0 || a >= 1 || b < 0 || b > 1) continue;
          const sin = Math.abs(den) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1));
          const k = s.k[i] + (s.k[i2] - s.k[i]) * a;
          const h = s.h[i] + (s.h[i2] - s.h[i]) * a;
          const ho = p.half * (p.a.k + (p.b.k - p.a.k) * b);
          const run = s.run[i] + (i2 === 0 ? 0 : (s.run[i2] - s.run[i]) * a);
          const along = Math.hypot(vx, vy);
          const toEnds = Math.min(p.ends[0] ? b * along : Infinity, p.ends[1] ? (1 - b) * along : Infinity);
          const reachEnd = smooth(0, h + look.gap * k, toEnds);
          const len = clear(h, ho, look.gap * k, sin) * reachEnd * (farArc(s, i) ? 1 - gOver : 1);
          if (len > 0) hidden[si].push([run - len, run + len]);
        }
      }
    });
  }

  /* each strand's samples kept: every sample outside the stretches it gives way along */
  const kept = strands.map((s, si) => {
    const keep = new Uint8Array(s.n).fill(1);
    const total = s.run[s.n - 1] + (s.closed ? Math.hypot(s.x[0] - s.x[s.n - 1], s.y[0] - s.y[s.n - 1]) : 0);
    for (const [a, b] of hidden[si]) {
      for (let i = 0; i < s.n; i++) {
        const r = s.run[i];
        if ((r >= a && r <= b) || (s.closed && ((r + total >= a && r + total <= b) || (r - total >= a && r - total <= b)))) keep[i] = 0;
      }
    }
    /* a piece a gap ends shows a length that eases from nothing at twice the weight to its whole length at five times, so a piece gaps close
       on shrinks away to nothing smoothly and one they open grows out of nothing, with no threshold to flip */
    for (const [a, b] of runsOf(keep, s.n, s.closed)) {
      if (s.closed && b - a >= s.n) continue;
      /* each end of the piece: a cut, the ring's own end, or the edge of the canvas, where a piece slides off rather than shrinking */
      const [cutA, cutB] = [s.closed || a > 0, s.closed || b < s.n - 1];
      if ((!cutA && !s.ends[0]) || (!cutB && !s.ends[1]) || (!cutA && !cutB)) continue;
      let len = 0;
      for (let q = a; q < b; q++) len += Math.hypot(s.x[(q + 1) % s.n] - s.x[q % s.n], s.y[(q + 1) % s.n] - s.y[q % s.n]);
      const unit = W * s.k[a % s.n];
      if (len >= 5 * unit) continue;
      const trim = (len * (1 - smooth(2 * unit, 5 * unit, len) ** 3)) / (cutA && cutB ? 2 : 1);
      for (const [from, dir] of [
        ...(cutA ? [[a, 1]] : []),
        ...(cutB ? [[b, -1]] : []),
      ]) {
        let gone = 0;
        for (let q = from; gone < trim && q >= a && q <= b; q += dir) {
          gone += Math.hypot(s.x[(q + dir + s.n) % s.n] - s.x[q % s.n], s.y[(q + dir + s.n) % s.n] - s.y[q % s.n]);
          keep[q % s.n] = 0;
        }
      }
    }
    return keep;
  });

  /* the drawing: the ground, the T, with the stem's gap round the G's far arc as it opens, then the kept runs of the rings */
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
    if (gOver > 0) {
      t.globalCompositeOperation = 'destination-out';
      t.strokeStyle = '#000';
      strands.forEach((s, si) => {
        const over = new Uint8Array(s.n);
        for (let i = 0; i < s.n; i++) over[i] = kept[si][i] && farArc(s, i) ? 1 : 0;
        for (const [a, b] of runsOf(over, s.n, s.closed)) strokeRun(t, s, a, b, (i) => s.h[i] + look.gap * s.k[i] * stemGap);
      });
    }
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
