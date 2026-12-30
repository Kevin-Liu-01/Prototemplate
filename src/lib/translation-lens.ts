/**
 * The translation lens: a round glass over a line of type, inside which the
 * line reads in another language. The canvas lies over the real text and
 * draws only the glass, so the page keeps its own selectable words. The
 * glass magnifies its middle and meets the page's scale at its rim; its rim
 * shade and its shadow are the 8 by 8 Bayer screen on 2 CSS px cells fixed
 * to the page, so they do not crawl as the glass moves.
 *
 * The glass's shape is worked out once per radius: for every pixel, how far
 * the picture is pulled in and how much tone it carries. A frame only reads
 * the translated line through that map, which keeps it cheap on the CPU.
 */

import { BAYER_8 } from '@/lib/dither';

export type LensColors = { ink: string; paper: string };

/** The line under the glass, and where the page's own line stands, in CSS px. */
export type LensLine = { text: string; rtl?: boolean; family: string; centre: { x: number; y: number }; width: number; size: number };

export type TranslationLens = {
  /** the canvas's CSS size */
  resize: (width: number, height: number) => void;
  setLine: (line: LensLine) => void;
  setColors: (colors: LensColors) => void;
  /** draws the glass centred at a point in CSS px */
  draw: (x: number, y: number) => void;
};

const CELL = 2;
/** The magnified middle: a pixel there reads this share of its distance from the centre. */
const PULL = 0.68;
/** How far the shadow reaches, in radii. */
const REACH = 1.34;

type Glass = { side: number; pull: Float32Array; tone: Float32Array; inside: Uint8Array };

function smooth(a: number, b: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function buildGlass(radius: number, dpr: number): Glass {
  const half = Math.ceil(radius * REACH);
  const side = half * 2 + 1;
  const pull = new Float32Array(side * side);
  const tone = new Float32Array(side * side);
  const inside = new Uint8Array(side * side);
  for (let y = -half, i = 0; y <= half; y++) {
    for (let x = -half; x <= half; x++, i++) {
      const r = Math.hypot(x, y) / radius;
      if (r <= 1) {
        inside[i] = 1;
        pull[i] = PULL + (1 - PULL) * r ** 4;
        /* the shade gathers at the lower right, away from the light */
        const away = 0.5 + (0.5 * (x + y)) / (radius * Math.SQRT2 * Math.max(r, 0.001));
        tone[i] = r > 1 - (1.25 * dpr) / radius ? 2 : smooth(0.74, 1, r) * (0.12 + 0.4 * away);
      } else {
        const s = Math.hypot(x - radius * 0.04, y - radius * 0.09) / radius;
        tone[i] = 0.34 * (1 - smooth(0.94, REACH - 0.09, s));
      }
    }
  }
  return { side, pull, tone, inside };
}

function rgb(css: string): [number, number, number] {
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe) return [0, 0, 0];
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** A lens of `radius` CSS px on `canvas`, or null where the canvas has no 2D context. */
export function createTranslationLens(canvas: HTMLCanvasElement, radius: number): TranslationLens | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const glass = buildGlass(radius * dpr, dpr);
  const image = ctx.createImageData(glass.side, glass.side);
  const cell = Math.round(CELL * dpr);
  let mask = new Uint8Array(0);
  let width = 0;
  let height = 0;
  let ink: [number, number, number] = [0, 0, 0];
  let paper: [number, number, number] = [255, 255, 255];
  let last: { x: number; y: number } | null = null;

  return {
    resize(w, h) {
      width = Math.round(w * dpr);
      height = Math.round(h * dpr);
      canvas.width = width;
      canvas.height = height;
      mask = new Uint8Array(width * height);
      last = null;
    },
    setLine({ text, rtl, family, centre, width: span, size }) {
      const sheet = document.createElement('canvas');
      sheet.width = width;
      sheet.height = height;
      const pen = sheet.getContext('2d', { willReadFrequently: true });
      if (!pen || !width || !height) return;
      pen.direction = rtl ? 'rtl' : 'ltr';
      pen.textAlign = 'center';
      pen.textBaseline = 'alphabetic';
      pen.font = `500 100px ${family}`;
      const px = Math.min(size * 1.12, (span / pen.measureText(text).width) * 100) * dpr;
      pen.font = `500 ${px}px ${family}`;
      const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = pen.measureText(text);
      pen.fillText(text, centre.x * dpr, centre.y * dpr + (up - down) / 2);
      const { data } = pen.getImageData(0, 0, width, height);
      for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] ?? 0;
    },
    setColors(colors) {
      ink = rgb(colors.ink);
      paper = rgb(colors.paper);
    },
    draw(x, y) {
      const { side, pull, tone, inside } = glass;
      const half = (side - 1) / 2;
      const cx = Math.round(x * dpr);
      const cy = Math.round(y * dpr);
      const { data } = image;
      for (let j = 0, i = 0; j < side; j++) {
        const py = cy - half + j;
        const row = BAYER_8[Math.floor(py / cell) & 7];
        for (let k = 0; k < side; k++, i++) {
          const px = cx - half + k;
          const o = i * 4;
          const t = tone[i] ?? 0;
          let cover = t > ((row?.[Math.floor(px / cell) & 7] ?? 32) + 0.5) / 64 ? 1 : 0;
          if (inside[i]) {
            if (t < 2) {
              const sx = Math.round(cx + (k - half) * (pull[i] ?? 1));
              const sy = Math.round(cy + (j - half) * (pull[i] ?? 1));
              if (sx >= 0 && sx < width && sy >= 0 && sy < height) cover = Math.max(cover, (mask[sy * width + sx] ?? 0) / 255);
            }
            for (let c = 0; c < 3; c++) data[o + c] = (paper[c] ?? 0) + ((ink[c] ?? 0) - (paper[c] ?? 0)) * cover;
            data[o + 3] = 255;
          } else {
            for (let c = 0; c < 3; c++) data[o + c] = ink[c] ?? 0;
            data[o + 3] = cover * 255;
          }
        }
      }
      if (last) ctx.clearRect(last.x - half, last.y - half, side, side);
      ctx.putImageData(image, cx - half, cy - half);
      last = { x: cx, y: cy };
    },
  };
}
