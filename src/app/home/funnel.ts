import type { Cell } from './cells';

/**
 * The distillation as geometry: every direction a cell in the field, the
 * retired ones hatched, then the three sites cascaded, then the shipped
 * site, inside one corridor whose walls narrow at each throat. Two
 * orientations from one function: across the page on a wide stage, down
 * the page on a phone. Units are the SVG's own; the figure scales whole.
 */

export type Box = { x: number; y: number; w: number; h: number };
export type PlacedCell = Cell & Box;
export type FunnelLayout = {
  w: number;
  h: number;
  cells: PlacedCell[];
  /** the two walls, one path each */
  walls: [string, string];
  /** the hatched pockets outside each throat */
  shoulders: string[];
  /** where each stage's caption sits: the stage's box */
  stages: { field: Box; sites: Box; shipped: Box };
};

const AR = 9 / 16;

export function funnelLayout(cells: readonly Cell[], dir: 'h' | 'v'): FunnelLayout {
  const field = cells.filter((c) => c.stage === 'kept' || c.stage === 'retired');
  const sites = cells.filter((c) => c.stage === 'site');
  const shipped = cells.find((c) => c.stage === 'shipped');
  const placed: PlacedCell[] = [];

  if (dir === 'h') {
    const W = 1000;
    const H = 240;
    const cols = 7;
    const gap = 7;
    const cw = 60;
    const ch = cw * AR;
    const rows = Math.ceil(field.length / cols);
    const fw = cols * cw + (cols - 1) * gap;
    const fh = rows * ch + (rows - 1) * gap;
    const fy = (H - fh) / 2;
    field.forEach((c, i) => placed.push({ ...c, x: (i % cols) * (cw + gap), y: fy + Math.floor(i / cols) * (ch + gap), w: cw, h: ch }));

    const sw = 130;
    const sh = sw * AR;
    const step = 14;
    const sx = 572;
    const sboxH = sh + step * (sites.length - 1);
    const sy = (H - sboxH) / 2;
    sites.forEach((c, i) => placed.push({ ...c, x: sx + i * 12, y: sy + i * step, w: sw, h: sh }));

    const pw = 150;
    const ph = pw * AR;
    const px = W - pw;
    const py = (H - ph) / 2;
    if (shipped) placed.push({ ...shipped, x: px, y: py, w: pw, h: ph });

    const pad = 9;
    const t1 = fy - pad;
    const b1 = fy + fh + pad;
    const t2 = sy - pad;
    const b2 = sy + sboxH + pad;
    const t3 = py - pad;
    const b3 = py + ph + pad;
    const x1 = fw + 14;
    const x2 = sx - 16;
    const x3 = sx + sw + 12 * (sites.length - 1) + 14;
    const x4 = px - 16;
    return {
      w: W,
      h: H,
      cells: placed,
      walls: [
        `M0,${t1} H${x1} L${x2},${t2} H${x3} L${x4},${t3} H${W}`,
        `M0,${b1} H${x1} L${x2},${b2} H${x3} L${x4},${b3} H${W}`,
      ],
      shoulders: [
        `${x1},${t1} ${x2},${t2} ${x2},${t1}`,
        `${x1},${b1} ${x2},${b2} ${x2},${b1}`,
        `${x3},${t2} ${x4},${t3} ${x4},${t2}`,
        `${x3},${b2} ${x4},${b3} ${x4},${b2}`,
      ],
      stages: {
        field: { x: 0, y: fy, w: fw, h: fh },
        sites: { x: sx, y: sy, w: x3 - 14 - sx, h: sboxH },
        shipped: { x: px, y: py, w: pw, h: ph },
      },
    };
  }

  const W = 360;
  const cols = 5;
  const gap = 6;
  const cw = (W - 24 - (cols - 1) * gap) / cols;
  const ch = cw * AR;
  const rows = Math.ceil(field.length / cols);
  const fw = cols * cw + (cols - 1) * gap;
  const fh = rows * ch + (rows - 1) * gap;
  const fx = (W - fw) / 2;
  field.forEach((c, i) => placed.push({ ...c, x: fx + (i % cols) * (cw + gap), y: (Math.floor(i / cols)) * (ch + gap), w: cw, h: ch }));

  const sw = 170;
  const sh = sw * AR;
  const sy = fh + 70;
  const sboxW = sw + 14 * (sites.length - 1);
  const sx = (W - sboxW) / 2;
  sites.forEach((c, i) => placed.push({ ...c, x: sx + i * 14, y: sy + i * 12, w: sw, h: sh }));
  const sboxH = sh + 12 * (sites.length - 1);

  const pw = 150;
  const ph = pw * AR;
  const py = sy + sboxH + 70;
  const px = (W - pw) / 2;
  if (shipped) placed.push({ ...shipped, x: px, y: py, w: pw, h: ph });
  const H = py + ph;

  const pad = 9;
  const l1 = fx - pad;
  const r1 = fx + fw + pad;
  const l2 = sx - pad;
  const r2 = sx + sboxW + pad;
  const l3 = px - pad;
  const r3 = px + pw + pad;
  const y1 = fh + 14;
  const y2 = sy - 16;
  const y3 = sy + sboxH + 14;
  const y4 = py - 16;
  return {
    w: W,
    h: H,
    cells: placed,
    walls: [
      `M${l1},0 V${y1} L${l2},${y2} V${y3} L${l3},${y4} V${H}`,
      `M${r1},0 V${y1} L${r2},${y2} V${y3} L${r3},${y4} V${H}`,
    ],
    shoulders: [
      `${l1},${y1} ${l2},${y2} ${l1},${y2}`,
      `${r1},${y1} ${r2},${y2} ${r1},${y2}`,
      `${l2},${y3} ${l3},${y4} ${l2},${y4}`,
      `${r2},${y3} ${r3},${y4} ${r2},${y4}`,
    ],
    stages: {
      field: { x: fx, y: 0, w: fw, h: fh },
      sites: { x: sx, y: sy, w: sboxW, h: sboxH },
      shipped: { x: px, y: py, w: pw, h: ph },
    },
  };
}
