#!/usr/bin/env node
/* oxlint-disable no-console -- a generator reporting what it wrote. */
/**
 * Writes src/components/brand/GtLogoGapTurn.geometry.ts, the numbers the
 * gap turn loader (GtLogoGapTurn.tsx) draws from: the meridian and the
 * latitude as ellipses (src/lib/logo-construction.json), the arcs of each
 * that the logo draws, the bar, and the stem's cut. It reads the arcs off the logo
 * itself: Chromium tests points of GtLogoMotion.geometry.ts's rest path
 * along each ellipse's centre line and both its edges, so each face is the
 * logo's own, a parabola through the three points where the centre line and
 * each edge leave the ink. The G's start runs into the ring and the bar and
 * has no face of its own, so it is cut square at the right node, where the
 * construction starts it. The logo's gaps where the lines cross are `cuts`,
 * which stay in place: a short gap between two arcs, and the stretch
 * between a line's end and the other line where its end sits beside a
 * crossing. The arcs either side of a short gap are one arc that the cut
 * masks. Angles are degrees, clockwise on screen from each ellipse's start:
 * the meridian's north pole and the latitude's left node.
 *
 * Requires: Chrome for Testing (pnpm exec playwright-core install chromium)
 * or CHROME_PATH.
 *
 * Usage:
 *   node scripts/build/logo-gap-turn.mjs           (pnpm build:logo-gap-turn)
 *   node scripts/build/logo-gap-turn.mjs --check   exit 1 when the file differs from what this writes
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium } from 'playwright-core';

import { helpIfAsked } from '../lib/help.mjs';
import { ROOT } from '../lib/root.mjs';
import { chromePath } from '../lib/site-pages.mjs';

helpIfAsked(import.meta.url);

const CHECK = process.argv.includes('--check');
const OUT = 'src/components/brand/GtLogoGapTurn.geometry.ts';
const C = JSON.parse(readFileSync(join(ROOT, 'src/lib/logo-construction.json'), 'utf8')).new;
const motion = readFileSync(join(ROOT, 'src/components/brand/GtLogoMotion.geometry.ts'), 'utf8');
const REST = /rest: \{\s*d: '([^']+)'/.exec(motion)?.[1];
if (!REST) throw new Error('logo-gap-turn: no rest path in GtLogoMotion.geometry.ts');

const W = C.weight;
/** an ellipse point at t degrees: x = cx + rx cos(t + phase), y = cy + ry sin(t + phase), y down, so t runs clockwise on screen */
const LINES = {
  meridian: { cx: C.meridian.cx, cy: C.meridian.cy, rx: C.meridian.rx, ry: C.meridian.ry, phase: -90 },
  latitude: { cx: C.latitude.cx, cy: C.latitude.cy, rx: C.latitude.rx, ry: C.latitude.ry, phase: 180 },
};
/** an ink run on a centre line shorter than this is another line crossing it, not an arc of its own */
const ARC_MIN = 20;
/** units the bar reaches in under the meridian, so the two overlap and no seam shows where they meet */
const BAR_UNDER = 1.5;
/** degrees between a face's edges past which the end runs into the ring and the bar rather than ending on a face */
const MERGE = 10;
/** the edges are tested this far inside the stroke, then the face is carried out to the stroke's edge */
const INSET = 0.3;
/** degrees: a gap between two arcs shorter than this is a cut where the other line crosses, not an open end */
const CROSS_GAP = 12;
/** degrees: an open end this close to where the other line crosses is cut beside that line */
const CROSS_NEAR = 15;

const D = Math.PI / 180;
const pointOf = (L, t) => [L.cx + L.rx * Math.cos((t + L.phase) * D), L.cy + L.ry * Math.sin((t + L.phase) * D)];
/** where each line's centre line crosses the other's, as t on that line */
const crossings = (L, O) => {
  const inside = (t) => {
    const [x, y] = pointOf(L, t);
    return ((x - O.cx) / O.rx) ** 2 + ((y - O.cy) / O.ry) ** 2 - 1;
  };
  const found = [];
  for (let t = 0; t < 360; t += 0.5) {
    let a = t;
    let b = t + 0.5;
    if (inside(a) * inside(b) > 0) continue;
    for (let i = 0; i < 50; i++) {
      const m = (a + b) / 2;
      if (inside(a) * inside(m) <= 0) b = m;
      else a = m;
    }
    found.push((a + b) / 2);
  }
  return found;
};
const CROSSINGS = { meridian: crossings(LINES.meridian, LINES.latitude), latitude: crossings(LINES.latitude, LINES.meridian) };

/* the latitude's centre line where it crosses the stem */
const bottomAtStem = LINES.latitude.cy + LINES.latitude.ry * Math.sqrt(1 - ((C.stem.centre - LINES.latitude.cx) / LINES.latitude.rx) ** 2);

const browser = await chromium.launch({ executablePath: chromePath() });
const page = await browser.newPage();
await page.setContent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path id="logo" d="${REST}"/></svg>`);

const measured = await page.evaluate(
  ({ LINES, W, INSET, ARC_MIN, STEM, BELOW, MERGE, CROSSINGS, CROSS_GAP, CROSS_NEAR }) => {
    const el = document.getElementById('logo');
    const svg = el.ownerSVGElement;
    const q = svg.createSVGPoint();
    const ink = (x, y) => {
      q.x = x;
      q.y = y;
      return el.isPointInFill(q);
    };
    const D = Math.PI / 180;
    /** the point h units out from the centre line (outward from the ellipse's centre) at t */
    const at = (L, t, h) => {
      const u = (t + L.phase) * D;
      const nx = L.ry * Math.cos(u);
      const ny = L.rx * Math.sin(u);
      const n = Math.hypot(nx, ny);
      return [L.cx + L.rx * Math.cos(u) + (h * nx) / n, L.cy + L.ry * Math.sin(u) + (h * ny) / n];
    };
    const inkAt = (L, t, h) => ink(...at(L, t, h));
    /** where ink starts (rising) or stops along edge h, searched outward from t0 within 12 degrees, to 0.0005 degrees */
    const edge = (L, t0, h, rising) => {
      const step = 0.01;
      const want = (t) => inkAt(L, t, h) === rising;
      /* from t0 walk to the side where the state is the one before the transition, then forward to the change */
      let a = t0;
      for (let i = 0; i < 1200 && want(a); i++) a -= step;
      let b = a;
      for (let i = 0; i < 2400 && !want(b); i++) b += step;
      for (let i = 0; i < 40; i++) {
        const m = (a + b) / 2;
        if (want(m)) b = m;
        else a = m;
      }
      return (a + b) / 2;
    };
    const out = {};
    for (const [name, L] of Object.entries(LINES)) {
      const N = 36000;
      const state = Array.from({ length: N }, (_, i) => inkAt(L, (i * 360) / N, 0));
      /* runs of ink, read round from a gap so a run over 0 stays one */
      const k = state.findIndex((v) => !v);
      const runs = [];
      let start = null;
      for (let j = 1; j <= N; j++) {
        const i = (k + j) % N;
        const t = ((k + j) * 360) / N;
        if (state[i] && start === null) start = t;
        if (!state[i] && start !== null) {
          runs.push([start, t]);
          start = null;
        }
      }
      const arcs = runs.filter(([a, b]) => b - a >= ARC_MIN);
      const h = W / 2 - INSET;
      const x = W / 2 / h;
      /* the face through three measured points, its centre line and both edges INSET inside, carried out to the edges on the parabola through them */
      const face = (t, rising, merge = true) => {
        const mid = edge(L, t, 0, rising);
        const o = edge(L, mid, h, rising) - mid;
        const i = edge(L, mid, -h, rising) - mid;
        const lin = (o - i) / 2;
        const sq = (o + i) / 2;
        /* an end that runs into the ring and the bar has no face of its own: cut it square at the node or pole, where the construction starts the line */
        if (merge && Math.abs(o - i) > MERGE) {
          const node = Math.round(mid / 90) * 90;
          return { out: node, mid: node, in: node };
        }
        return { out: mid + lin * x + sq * x * x, mid, in: mid - lin * x + sq * x * x };
      };
      const plus = (f, turns) => ({ out: f.out + 360 * turns, mid: f.mid + 360 * turns, in: f.in + 360 * turns });
      /* a span's start in [0, 360) and its end after its start */
      const span = (from, to) => {
        const k = Math.floor(from.mid / 360);
        const a = plus(from, -k);
        let b = plus(to, -k);
        while (b.mid < a.mid) b = plus(b, 1);
        return { from: a, to: b };
      };
      const measuredArcs = arcs.map(([a, b]) => ({ from: face(a, true), to: face(b, false) }));
      /* each arc with the gap after it, round the ellipse */
      const n = measuredArcs.length;
      const gapAfter = measuredArcs.map((arc, k) => span(arc.to, measuredArcs[(k + 1) % n].from));
      const short = gapAfter.map((g) => g.to.mid - g.from.mid < CROSS_GAP);
      const cuts = gapAfter.filter((_, k) => short[k]);
      /* the arcs joined across the short gaps, starting after an open one */
      const first = (short.findIndex((v) => !v) + 1) % n;
      const joined = [];
      for (let j = 0; j < n; j++) {
        const k = (first + j) % n;
        if (j === 0 || !short[(k - 1 + n) % n]) joined.push({ from: measuredArcs[k].from, to: measuredArcs[k].to });
        else joined[joined.length - 1].to = measuredArcs[k].to;
      }
      const joinedArcs = joined.map((a) => span(a.from, a.to));
      /* an open end beside a crossing is cut from its face to the other line's edge */
      for (const g of gapAfter.filter((_, k) => !short[k])) {
        for (const c of CROSSINGS[name]) {
          let t = c;
          while (t < g.from.mid) t += 360;
          if (t > g.to.mid) continue;
          if (t - g.from.mid < CROSS_NEAR) cuts.push(span(g.from, face(t, true, false)));
          else if (g.to.mid - t < CROSS_NEAR) cuts.push(span(face(t, false, false), g.to));
        }
      }
      cuts.sort((a, b) => a.from.mid - b.from.mid);
      out[name] = { arcs: joinedArcs, cuts };
    }
    /* the stem's cut: where ink leaves and returns down the stem's centre line */
    const down = (y0, rising) => {
      let y = y0;
      while (ink(STEM, y) !== rising) y += 0.01;
      let a = y - 0.01;
      let b = y;
      for (let i = 0; i < 40; i++) {
        const m = (a + b) / 2;
        if (ink(STEM, m) === rising) b = m;
        else a = m;
      }
      return (a + b) / 2;
    };
    const top = down(140, false);
    const bottom = down(BELOW, true);
    return { arcs: out, stemCut: [top, bottom] };
  },
  { LINES, W, INSET, ARC_MIN, STEM: C.stem.centre, BELOW: bottomAtStem + W / 2 + 0.5, MERGE, CROSSINGS, CROSS_GAP, CROSS_NEAR }
);
await browser.close();

const r4 = (n) => Math.round(n * 10000) / 10000;
const stemGap = r4((bottomAtStem - W / 2 - measured.stemCut[0] + (measured.stemCut[1] - bottomAtStem - W / 2)) / 2);

/* the bar runs from under the meridian, BAR_UNDER past the logo's end, into the ring's centre line */
const B = C.bar;
const bar = `M${r4(B.leftEnd - BAR_UNDER)} ${B.top}H${r4(128 + C.ring.mid)}V${r4(B.bottomRight)}H${C.stem.centre}V${r4(B.bottomLeft)}H${r4(B.leftEnd - BAR_UNDER)}Z`;

const spanText = (spans) =>
  spans
    .map((a) => `{ from: { out: ${r4(a.from.out)}, mid: ${r4(a.from.mid)}, in: ${r4(a.from.in)} }, to: { out: ${r4(a.to.out)}, mid: ${r4(a.to.mid)}, in: ${r4(a.to.in)} } }`)
    .join(',\n      ');
const lineText = (name) => {
  const l = LINES[name];
  return `${name}: {
    cx: ${l.cx},
    cy: ${l.cy},
    rx: ${l.rx},
    ry: ${l.ry},
    phase: ${l.phase},
    arcs: [
      ${spanText(measured.arcs[name].arcs)},
    ],
    cuts: [
      ${spanText(measured.arcs[name].cuts)},
    ],
  }`;
};

const text = `/* Written by pnpm build:logo-gap-turn (scripts/build/logo-gap-turn.mjs) from src/lib/logo-construction.json and the logo's rest path. Do not edit by hand. */

/**
 * The gap turn loader's drawing, in the logo's 256 unit square, y down.
 * Each line is an ellipse, x = cx + rx cos(t + phase), y = cy + ry sin(t +
 * phase), t in degrees clockwise on screen. \`arcs\` are the stretches that
 * move, \`cuts\` the gaps beside the crossings that stay; each end of
 * either is a face through the t where its outer edge (\`out\`, away from
 * the ellipse's centre), its centre line (\`mid\`) and its inner edge
 * (\`in\`) end. The logo is the arcs at rest less the cuts.
 * \`bar\` is the bar, from just under the meridian into the ring. \`stem\`
 * is the stem: its sides, the gap its cut leaves each side of the
 * latitude, the rows where the logo's cut starts and ends, and its end in
 * the ring. \`lap\` is in seconds. \`stagger\` is the staggered loader's
 * timing: its rest, each line's turn, and how long the meridian's turn
 * starts before the latitude's lands.
 */
export const GT_LOGO_GAP_TURN = {
  weight: ${W},
  lap: { rest: 0.4, turn: 2.4 },
  stagger: { rest: 0.2, turn: 2, overlap: 0.3 },
  lines: {
  ${lineText('meridian')},
  ${lineText('latitude')},
  },
  bar: '${bar}',
  stem: { left: ${C.stem.left}, right: ${C.stem.right}, gap: ${stemGap}, top: ${r4(measured.stemCut[0])}, bottom: ${r4(measured.stemCut[1])}, end: ${r4(128 + C.ring.mid)} },
} as const;
`;

const file = join(ROOT, OUT);
let old = null;
try {
  old = readFileSync(file, 'utf8');
} catch {
  old = null;
}
if (old !== text) {
  if (CHECK) {
    console.error(`logo-gap-turn: ${OUT} is out of date; run pnpm build:logo-gap-turn`);
    process.exit(1);
  }
  writeFileSync(file, text);
  console.log(`logo-gap-turn: ${OUT} (${(text.length / 1024).toFixed(1)} KB)`);
} else if (CHECK) {
  console.log(`logo-gap-turn: ${OUT} current`);
}
