/**
 * The line gimbal as a flat drawing on a 2D canvas. Each ring is projected from the frame's 3D state through the frame's own camera (the same
 * camera scene.ts films the metal with) into a curve on the screen, sampled finely, with its width at every sample: a ring is one weight in
 * the logo's units, so its width on the screen follows the view's perspective. The T is the flat letter in its plane.
 *
 * While the gimbal moves, nothing dark is cut into its strokes: the rings, the frame and the T are drawn as one union with no gap at any
 * crossing, so strokes that overlap merge where they truly overlap and strokes near each other keep the real space between them. A gap cut
 * round a moving crossing blinks at the scale of a pixel however smoothly it moves, so the drawing has none. The logo's gaps come in once,
 * at the settle, where the films open the flat gimbal's own gaps from nothing (pnpm build:armillary-metal).
 *
 * One source for the films (pnpm build:armillary-metal serves this file to headless Chrome with its types stripped) and the live
 * component. It imports nothing at run time.
 */
import type { GimbalFrame, Vec3 } from './scene';

export type LineLook = {
  ground: string;
  ink: string;
  /** the line weight in the logo's units */
  weight: number;
};

/** One line on the screen: its samples' places and half widths, in px. */
type Strand = { x: Float64Array; y: Float64Array; h: Float64Array; n: number; closed: boolean };

/**
 * The frame's camera as scene.ts sets it: a world point to the screen of a canvas `size` px across, with its depth along the view, and the
 * screen's axes in the world (x right, y up, and z from the target towards the eye). pnpm build:gimbal-ascii sets its grid through it too.
 */
export function cameraOf(c: GimbalFrame['cam'], size: number) {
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
  /** a world point on the screen: x, y in px and k px a unit there; null behind the near plane */
  const project = (p: Vec3) => {
    const d = [p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]];
    const depth = -(d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2]);
    if (depth < near) return null;
    const k = ortho ? size / c.h : half / (depth * tanH);
    return { x: half + (d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]) * k, y: half - (d[0] * ay[0] + d[1] * ay[1] + d[2] * ay[2]) * k, k, depth };
  };
  return { project, ax, ay, dir };
}

/**
 * Draws frame `f` as a line drawing on `ctx`, a canvas `size` px across, in `look`'s ink on its ground: the union of every stroke.
 * `step` is the samples' spacing in px.
 */
export function drawGimbalLines(ctx: CanvasRenderingContext2D, f: GimbalFrame, look: LineLook, size: number, step = 1) {
  const { project } = cameraOf(f.cam, size);
  const W = look.weight;
  const margin = 2 * W * (size / Math.max(1, f.cam.h)) + 8;
  type Point = { x: number; y: number; k: number } | null;
  const offAt = (s: Point) => !s || s.x < -margin || s.y < -margin || s.x > size + margin || s.y > size + margin;

  /* each line sampled `step` px apart on the screen, broken where it runs behind the near plane or far off the canvas */
  const strands: Strand[] = [];
  const strandOf = (pts: Vec3[], closed: boolean) => {
    const xs: number[] = [];
    const ys: number[] = [];
    const hs: number[] = [];
    const flush = (wrap: boolean) => {
      if (xs.length > 1) strands.push({ x: Float64Array.from(xs), y: Float64Array.from(ys), h: Float64Array.from(hs), n: xs.length, closed: wrap });
      for (const a of [xs, ys, hs]) a.length = 0;
    };
    let whole = true;
    const push = (p: Vec3) => {
      const s = project(p);
      if (!s || offAt(s)) {
        whole = false;
        flush(false);
        return;
      }
      xs.push(s.x);
      ys.push(s.y);
      hs.push((W / 2) * s.k);
    };
    /* a closed ring broken by the edge or the near plane starts at a break, so no piece of it is split at its seam */
    if (closed) {
      const off = pts.findIndex((p) => offAt(project(p)));
      if (off > 0) pts = [...pts.slice(off), ...pts.slice(0, off)];
    }
    const m = pts.length;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const [a, b] = [pts[i], pts[(i + 1) % m]];
      const [pa, pb] = [project(a), project(b)];
      const len = pa && pb ? Math.hypot(pb.x - pa.x, pb.y - pa.y) : 4;
      const parts = Math.max(1, Math.ceil(len / step));
      for (let j = 0; j < parts; j++) {
        const u = j / parts;
        push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
      }
    }
    if (!closed) push(pts[m - 1]);
    flush(closed && whole);
  };
  const ring: Vec3[] = [];
  for (let i = 0; i < 720; i++) ring.push([f.ringR * Math.cos((i * Math.PI) / 360), f.ringR * Math.sin((i * Math.PI) / 360), 0]);
  strandOf(ring, true);
  strandOf(f.meridian, false);
  strandOf(f.g, false);
  const face = f.t.map((p) => project([p[0], p[1], 0]));

  /* the union of every stroke, in ink on the ground */
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = look.ground;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = ctx.strokeStyle = look.ink;
  if (face.every(Boolean)) {
    ctx.beginPath();
    (face as { x: number; y: number }[]).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  }
  for (const s of strands) strokeRun(ctx, s);
  ctx.restore();
}

/**
 * Strand `s` as one band, its half width each side of the line, square at its two ends. The band is stroked in stretches of one width with
 * round joins, each running a sample into the next so no seam shows where the width steps with the perspective.
 */
function strokeRun(x: CanvasRenderingContext2D, s: Strand) {
  const b = s.closed ? s.n : s.n - 1;
  const at = (i: number) => ((i % s.n) + s.n) % s.n;
  x.lineJoin = 'round';
  x.lineCap = 'butt';
  let q0 = 0;
  while (q0 < b) {
    const w0 = s.h[at(q0)];
    let q1 = q0 + 1;
    let sum = w0;
    while (q1 < b && Math.abs(s.h[at(q1)] - w0) <= 0.1) sum += s.h[at(q1++)];
    x.lineWidth = (2 * sum) / (q1 - q0);
    x.beginPath();
    if (s.closed && q0 === 0 && q1 >= b) {
      x.moveTo(s.x[0], s.y[0]);
      for (let q = 1; q < s.n; q++) x.lineTo(s.x[q], s.y[q]);
      x.closePath();
    } else {
      const [from, to] = [q0 > 0 || s.closed ? q0 - 1 : q0, q1 < b || s.closed ? q1 + 1 : q1];
      x.moveTo(s.x[at(from)], s.y[at(from)]);
      for (let q = from + 1; q <= to; q++) x.lineTo(s.x[at(q)], s.y[at(q)]);
    }
    x.stroke();
    q0 = q1;
  }
}
