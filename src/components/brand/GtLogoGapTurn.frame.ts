import type { GT_LOGO_GAP_TURN } from './GtLogoGapTurn.geometry';

/**
 * The gap turn loader's frames as a pure function of time, shared by the
 * component and the scripts that check it. The meridian and the latitude
 * keep their own ellipses. Once a lap each line's arcs slide one full turn
 * along their ellipse, and the logo's gaps beside the crossings (`cuts`)
 * stay where they are as masks the arcs slide through. An arc's length is
 * kept on its centre line outside the cuts, so the ink each line draws
 * never changes and only its open gaps travel. Each end is the logo's own
 * face at rest and squares off about its centre point as the arc leaves,
 * and back as it lands. The ring, the bar and the stem never move. The stem
 * is cut wherever the latitude is drawn across it, by the latitude widened
 * by the logo's gap, so a gap passing the stem closes it. Its only import
 * is a type, so Node's type stripping loads it as written.
 *
 * A lap (GtLogoGapTurn.geometry.ts, `lap`): `rest` seconds of the still
 * logo, then `turn` seconds in which both lines' arcs make one turn,
 * clockwise, easing in and out, landing where they started. Staggered
 * (`stagger`), the latitude makes its turn and the meridian starts its own
 * `overlap` seconds before the latitude lands, so the lap ends as the
 * meridian lands.
 */
export type GapTurnGeometry = typeof GT_LOGO_GAP_TURN;
type Line = GapTurnGeometry['lines']['meridian'] | GapTurnGeometry['lines']['latitude'];
type Face = { readonly out: number; readonly mid: number; readonly in: number };
type Span = { readonly from: Face; readonly to: Face };

export type GapTurnFrame = {
  /** false on the rest beat, where the component shows the logo's own path */
  moving: boolean;
  /** the meridian's arcs, filled, to be drawn under its cuts mask */
  meridian: string;
  /** the latitude's arcs, filled, to be drawn under its cuts mask */
  latitude: string;
  /** the latitude's arcs widened by the stem's gap each side: where the stem is cut */
  stemCut: string;
};

const DEG = Math.PI / 180;
/** points of the arc-length table round each ellipse */
const SAMPLES = 2048;
/** the longest step, in the logo's units, between the points of a drawn edge */
const STEP = 1.5;

type Table = { t: Float64Array; s: Float64Array; length: number };
const TABLES = new WeakMap<Line, Table>();

/** Arc length along the centre line against t, by Simpson's rule between samples. */
function tableOf(line: Line): Table {
  const cached = TABLES.get(line);
  if (cached) return cached;
  const speed = (t: number) => {
    const u = (t + line.phase) * DEG;
    return Math.hypot(line.rx * Math.sin(u), line.ry * Math.cos(u)) * DEG;
  };
  const t = new Float64Array(SAMPLES + 1);
  const s = new Float64Array(SAMPLES + 1);
  for (let i = 1; i <= SAMPLES; i++) {
    const a = (360 * (i - 1)) / SAMPLES;
    const b = (360 * i) / SAMPLES;
    t[i] = b;
    s[i] = s[i - 1] + ((b - a) / 6) * (speed(a) + 4 * speed((a + b) / 2) + speed(b));
  }
  const made = { t, s, length: s[SAMPLES] };
  TABLES.set(line, made);
  return made;
}

/** Arc length at t degrees; t past 360 or below 0 counts whole turns. */
function lengthAt(T: Table, t: number): number {
  const turns = Math.floor(t / 360);
  const x = (t - 360 * turns) / (360 / SAMPLES);
  const i = Math.min(SAMPLES - 1, Math.floor(x));
  return turns * T.length + T.s[i] + (T.s[i + 1] - T.s[i]) * (x - i);
}

/** t degrees at arc length s, any number of turns round. */
function angleAt(T: Table, s: number): number {
  const turns = Math.floor(s / T.length);
  const r = s - turns * T.length;
  let lo = 0;
  let hi = SAMPLES;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (T.s[mid] <= r) lo = mid;
    else hi = mid;
  }
  const k = (r - T.s[lo]) / (T.s[hi] - T.s[lo]);
  return 360 * turns + T.t[lo] + (T.t[hi] - T.t[lo]) * k;
}

/** The point h units out from the centre line at t (outward, away from the ellipse's centre). */
function pointAt(line: Line, t: number, h: number): [number, number] {
  const u = (t + line.phase) * DEG;
  const c = Math.cos(u);
  const s = Math.sin(u);
  const nx = line.ry * c;
  const ny = line.rx * s;
  const n = Math.hypot(nx, ny);
  return [line.cx + line.rx * c + (h * nx) / n, line.cy + line.ry * s + (h * ny) / n];
}

const f = (v: number) => Math.round(v * 1000) / 1000;

/** Points across a face, besides its two ends: the face is curved, so a straight cut between its ends misses the logo's by a quarter unit. */
const FACE_POINTS = 4;

/** Units a cut reaches past each edge of the stroke, so no antialiased hairline of the stroke shows through it. */
const CUT_MARGIN = 1;

/** Share of a turn over which a face squares off as its arc leaves its rest place, and back as it lands. */
const SQUARE = 0.06;

/**
 * Where a face crosses the line h units out, as arc length: the parabola
 * through its outer edge, centre line and inner edge, carried on past the
 * edges for a wider band. `lean` 1 is the logo's face, 0 a square cut
 * through the same centre point.
 */
function faceAt(T: Table, face: Face, h: number, half: number, lean: number): number {
  const out = lengthAt(T, face.out);
  const mid = lengthAt(T, face.mid);
  const inner = lengthAt(T, face.in);
  const x = h / half;
  return mid + lean * (((out - inner) / 2) * x + ((out + inner) / 2 - mid) * x * x);
}

/** Points from a to b arc length along the line h(i) units out, n + 1 of them. */
function run(line: Line, T: Table, n: number, s: (i: number) => number, h: (i: number) => number): string[] {
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    const [x, y] = pointAt(line, angleAt(T, s(i)), h(i));
    out.push(`${f(x)} ${f(y)}`);
  }
  return out;
}

/** One edge of an arc, from arc length a to b, h units out. */
function edge(line: Line, T: Table, a: number, b: number, h: number): string[] {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / STEP));
  return run(
    line,
    T,
    n,
    (i) => a + ((b - a) * i) / n,
    () => h
  );
}

/** The inside points of a face shifted o along the line, from h to -h. */
function across(line: Line, T: Table, face: Face, o: number, h: number, half: number, lean: number): string[] {
  const k = FACE_POINTS + 1;
  const hAt = (i: number) => h - (2 * h * i) / k;
  return run(line, T, k, (i) => faceAt(T, face, hAt(i), half, lean) + o, hAt).slice(1, -1);
}

/** The band `width` wide between two faces, each shifted along the line by its own offset. */
function band(line: Line, T: Table, span: Span, oFrom: number, oTo: number, half: number, width: number, lean: number): string {
  const h = width / 2;
  const outer = edge(line, T, faceAt(T, span.from, h, half, lean) + oFrom, faceAt(T, span.to, h, half, lean) + oTo, h);
  const end = across(line, T, span.to, oTo, h, half, lean);
  const inner = edge(line, T, faceAt(T, span.to, -h, half, lean) + oTo, faceAt(T, span.from, -h, half, lean) + oFrom, -h);
  const start = across(line, T, span.from, oFrom, -h, half, lean);
  return `M${[...outer, ...end, ...inner, ...start].join('L')}Z`;
}

/**
 * Arc length on a line counted outside its cuts, and back. `fold` takes arc
 * length to it; `unfold` takes it back, to a cut's near side for an arc's
 * leading end and its far side for its trailing end, so no end rests in a cut.
 */
const EPS = 1e-9;
type Track = { length: number; fold: (s: number) => number; unfold: (u: number, leading: boolean) => number };
const TRACKS = new WeakMap<Line, Track>();

function trackOf(line: Line): Track {
  const cached = TRACKS.get(line);
  if (cached) return cached;
  const T = tableOf(line);
  const L = T.length;
  /* each cut as [start, end) in arc length within one turn, split where it runs over the start */
  const cuts: [number, number][] = [];
  for (const cut of line.cuts) {
    const a = lengthAt(T, cut.from.mid) % L;
    const b = a + lengthAt(T, cut.to.mid) - lengthAt(T, cut.from.mid);
    if (b > L) cuts.push([a, L], [0, b - L]);
    else cuts.push([a, b]);
  }
  cuts.sort((x, y) => x[0] - y[0]);
  const skipped = cuts.reduce((sum, [a, b]) => sum + b - a, 0);
  const U = L - skipped;
  const fold = (s: number) => {
    const turns = Math.floor(s / L);
    const r = s - turns * L;
    let u = r;
    for (const [a, b] of cuts) u -= Math.min(Math.max(r - a, 0), b - a);
    return turns * U + u;
  };
  const unfold = (u: number, leading: boolean) => {
    const turns = Math.floor(u / U);
    const v = u - turns * U;
    let r = v;
    for (const [a, b] of cuts) {
      const at = fold(a);
      if (leading ? at < v - EPS : at <= v + EPS) r += b - a;
    }
    return turns * L + r;
  };
  const made = { length: U, fold, unfold };
  TRACKS.set(line, made);
  return made;
}

/** A line's arcs slid `shift` of its track along it, each filled as one band `width` wide. */
function arcsAt(line: Line, weight: number, width: number, shift: number): string {
  const T = tableOf(line);
  const K = trackOf(line);
  const o = shift * K.length;
  const lean = 1 - easeInOut(Math.min(shift, 1 - shift) / SQUARE);
  let d = '';
  for (const arc of line.arcs) {
    const from = lengthAt(T, arc.from.mid);
    const to = lengthAt(T, arc.to.mid);
    const start = K.unfold(K.fold(from) + o, false);
    const end = K.unfold(K.fold(to) + o, true);
    d += band(line, T, arc, start - from, end - to, weight / 2, width, lean);
  }
  return d;
}

/** A line's cuts, the logo's own gaps, filled `width` wide so they clear the stroke's antialiased edges. */
function cutsOf(line: Line, weight: number, width: number): string {
  const T = tableOf(line);
  return line.cuts.map((cut) => band(line, T, cut, 0, 0, weight / 2, width, 1)).join('');
}

/** Ease in and out, zero speed at both ends: 0 to 1 as u runs 0 to 1. */
export function easeInOut(u: number): number {
  const v = Math.min(1, Math.max(0, u));
  return v * v * v * (v * (6 * v - 15) + 10);
}

/** One lap in seconds. */
export function gapTurnLap(G: GapTurnGeometry, stagger = false): number {
  if (!stagger) return G.lap.rest + G.lap.turn;
  const S = G.stagger;
  return S.rest + 2 * S.turn - S.overlap;
}

/** The lines with their arcs slid `meridian` and `latitude` of a turn (0 and 1 are the logo, under the cuts). */
export function gapTurnAt(G: GapTurnGeometry, meridian: number, latitude = meridian): Omit<GapTurnFrame, 'moving'> {
  const lines = G.lines;
  return {
    meridian: arcsAt(lines.meridian, G.weight, G.weight, meridian),
    latitude: arcsAt(lines.latitude, G.weight, G.weight, latitude),
    stemCut: arcsAt(lines.latitude, G.weight, G.weight + 2 * G.stem.gap, latitude),
  };
}

/** Each line's cuts as one filled path, for the masks the moving arcs are drawn under; they never move. */
export function gapTurnCuts(G: GapTurnGeometry): { meridian: string; latitude: string } {
  const { meridian, latitude } = G.lines;
  const width = G.weight + 2 * CUT_MARGIN;
  return { meridian: cutsOf(meridian, G.weight, width), latitude: cutsOf(latitude, G.weight, width) };
}

/** The frame `t` seconds into the lap, with both lines turning at once or, `stagger`ed, the latitude's turn then the meridian's. */
export function gapTurnFrame(G: GapTurnGeometry, t: number, stagger = false): GapTurnFrame {
  const lap = gapTurnLap(G, stagger);
  const s = ((t % lap) + lap) % lap;
  const { rest, turn } = stagger ? G.stagger : G.lap;
  if (s < rest) return { moving: false, ...gapTurnAt(G, 0) };
  const shift = (start: number) => easeInOut((s - start) / turn);
  if (!stagger) return { moving: true, ...gapTurnAt(G, shift(rest)) };
  return { moving: true, ...gapTurnAt(G, shift(rest + turn - G.stagger.overlap), shift(rest)) };
}
