import type { GT_LOGO_GAP_TURN } from './GtLogoGapTurn.geometry';

/**
 * The gap turn loader's frames as a pure function of time, shared by the
 * component and the scripts that check it. The meridian and the latitude
 * keep their own ellipses and the arcs the logo draws on them; once a lap
 * the arcs slide one full turn along their ellipse, so every arc keeps its
 * length, measured on its centre line, and only the gaps between them
 * travel. Each end is the logo's own cut face at rest and squares off about
 * its centre point as the arc leaves, and back as it lands. The
 * ring, the bar and the stem never move. The stem is cut wherever the
 * latitude is drawn across it, by the latitude widened by the logo's gap,
 * so a gap passing the stem closes it. Its only import is a type, so Node's
 * type stripping loads it as written.
 *
 * A lap (GtLogoGapTurn.geometry.ts, `lap`): `rest` seconds of the still
 * logo, then `turn` seconds in which both lines' arcs make one turn,
 * clockwise, easing in and out, landing where they started.
 */
export type GapTurnGeometry = typeof GT_LOGO_GAP_TURN;
type Line = GapTurnGeometry['lines']['meridian'] | GapTurnGeometry['lines']['latitude'];
type Face = { readonly out: number; readonly mid: number; readonly in: number };

export type GapTurnFrame = {
  /** false on the rest beat, where the component shows the logo's own path */
  moving: boolean;
  /** the meridian's arcs, filled */
  meridian: string;
  /** the latitude's arcs, filled */
  latitude: string;
  /** the latitude's arcs widened by the stem's gap each side: where the stem is cut */
  cut: string;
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

/** A line's arcs slid `shift` of a turn along it, each filled as one band `width` wide. */
function arcsAt(line: Line, weight: number, width: number, shift: number): string {
  const T = tableOf(line);
  const o = shift * T.length;
  const half = weight / 2;
  const h = width / 2;
  const lean = 1 - easeInOut(Math.min(shift, 1 - shift) / SQUARE);
  let d = '';
  for (const arc of line.arcs) {
    const outer = edge(line, T, faceAt(T, arc.from, h, half, lean) + o, faceAt(T, arc.to, h, half, lean) + o, h);
    const end = across(line, T, arc.to, o, h, half, lean);
    const inner = edge(line, T, faceAt(T, arc.to, -h, half, lean) + o, faceAt(T, arc.from, -h, half, lean) + o, -h);
    const start = across(line, T, arc.from, o, -h, half, lean);
    d += `M${[...outer, ...end, ...inner, ...start].join('L')}Z`;
  }
  return d;
}

/** Ease in and out, zero speed at both ends: 0 to 1 as u runs 0 to 1. */
export function easeInOut(u: number): number {
  const v = Math.min(1, Math.max(0, u));
  return v * v * v * (v * (6 * v - 15) + 10);
}

/** One lap in seconds. */
export function gapTurnLap(G: GapTurnGeometry): number {
  return G.lap.rest + G.lap.turn;
}

/** The lines with their arcs slid `shift` of a turn (0 and 1 are the logo). */
export function gapTurnAt(G: GapTurnGeometry, shift: number): Omit<GapTurnFrame, 'moving'> {
  const { meridian, latitude } = G.lines;
  return {
    meridian: arcsAt(meridian, G.weight, G.weight, shift),
    latitude: arcsAt(latitude, G.weight, G.weight, shift),
    cut: arcsAt(latitude, G.weight, G.weight + 2 * G.stem.gap, shift),
  };
}

/** The frame `t` seconds into the lap. */
export function gapTurnFrame(G: GapTurnGeometry, t: number): GapTurnFrame {
  const lap = gapTurnLap(G);
  const s = ((t % lap) + lap) % lap;
  if (s < G.lap.rest) return { moving: false, ...gapTurnAt(G, 0) };
  return { moving: true, ...gapTurnAt(G, easeInOut((s - G.lap.rest) / G.lap.turn)) };
}
