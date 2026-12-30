import { BAYER } from '@/components/docs/demos/dither-lab/screens';
import { fillTone, isPicture, type LoadedSource } from '@/components/docs/demos/dither-lab/sources';
import { MOOD_PICTURES } from '@/components/plate/brand/moodPictures';
import { isShaped } from '@/lib/glyph-morph';
import type { Area, SocialSize } from '@/lib/social-sizes';

/**
 * Draws one social picture: the lockup at the top of the safe area (beside
 * a partner's logo when there is one), the headline and its detail, and a
 * dithered picture that bleeds off the far edge. The preview and the saved
 * file run this same function at different scales, so they agree.
 */

export type PictureColors = { ground: string; ink: string; quiet: string; dither: string };

export type PictureContent = {
  headline: string;
  detail: string;
  /** the lockup, already in the colour the ground takes */
  lockup: HTMLImageElement;
  /** a partner's logo, printed in the ground's one ink */
  partner: HTMLImageElement | null;
  source: LoadedSource | null;
  colors: PictureColors;
  family: string;
};

const RTL = /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u;

const OPENS = /[\p{Ps}\p{Pi}]$/u;
const KATAKANA_END = /[\p{Script=Katakana}ー]$/u;
const KATAKANA_START = /^[\p{Script=Katakana}ー]/u;

/** A feed shows a picture about 540 CSS px wide, so this many px of it are one CSS px there. */
const FEED_WIDTH = 540;
const CELL_CSS = 2;

type Block = { lines: string[]; size: number; height: number };
type Face = { weight: 400 | 500; leading: number; tracking: number; family: string };

function setFace(ctx: CanvasRenderingContext2D, face: Face, size: number, text: string): void {
  ctx.font = `${face.weight} ${size}px ${face.family}`;
  /* tracking would pull joined scripts apart */
  ctx.letterSpacing = isShaped(text) ? '0px' : `${face.tracking * size}px`;
}

/** The text's lines at the current font: the reader's own breaks, then breaks between words. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = new Intl.Segmenter(undefined, { granularity: 'word' });
  return text.split('\n').flatMap((paragraph) => {
    const units: string[] = [];
    for (const { segment, isWordLike } of words.segment(paragraph)) {
      const before = units.at(-1);
      /* a space or a closing mark stays with the word before it, a word with the opening mark before it, and a katakana word whole */
      const joins = before !== undefined && (!isWordLike || OPENS.test(before) || (KATAKANA_END.test(before) && KATAKANA_START.test(segment)));
      if (joins) units[units.length - 1] += segment;
      else units.push(segment);
    }
    const lines: string[] = [];
    let line = '';
    for (const unit of units) {
      if (line && ctx.measureText((line + unit).trimEnd()).width > width) {
        lines.push(line.trimEnd());
        line = unit;
      } else {
        line += unit;
      }
    }
    lines.push(line.trimEnd());
    return lines;
  });
}

/** The largest size, from `max` down, at which the text fits the box. */
function fit(ctx: CanvasRenderingContext2D, text: string, face: Face, box: { w: number; h: number }, max: number): Block {
  const min = max * 0.2;
  let size = max;
  for (;;) {
    setFace(ctx, face, size, text);
    const lines = wrap(ctx, text, box.w);
    const height = lines.length * size * face.leading;
    const wide = lines.some((line) => ctx.measureText(line).width > box.w);
    if ((height <= box.h && !wide) || size <= min) return { lines: balance(ctx, text, lines, box.w), size, height };
    size *= 0.96;
  }
}

/** The same number of lines at the narrowest width that keeps it, so no word is left alone on the last line. */
function balance(ctx: CanvasRenderingContext2D, text: string, lines: string[], width: number): string[] {
  if (lines.length < 2) return lines;
  let lo = width / 2;
  let hi = width;
  let best = lines;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const tried = wrap(ctx, text, mid);
    if (tried.length === lines.length && tried.every((line) => ctx.measureText(line).width <= mid)) {
      best = tried;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

function drawBlock(ctx: CanvasRenderingContext2D, block: Block, face: Face, x: number, y: number, color: string, rtl: boolean): void {
  setFace(ctx, face, block.size, block.lines.join(''));
  ctx.fillStyle = color;
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.textBaseline = 'alphabetic';
  /* the first line's capitals start at y */
  const first = y + block.size * 0.728;
  block.lines.forEach((line, i) => ctx.fillText(line, x, first + i * block.size * face.leading));
}

/** Where the picture goes: a globe keeps its near edge whole and runs off the far one; any other picture fills the area. */
function pictureArea(source: LoadedSource, area: Area, tall: boolean): Area {
  if (!isPicture(source.id) || MOOD_PICTURES[source.id].placement.kind !== 'disc') return area;
  const d = tall ? area.w * 1.16 : area.h * 1.3;
  return tall ? { x: (area.w - d) / 2, y: area.y, w: d, h: d } : { x: area.x, y: (area.h - d) / 2, w: d, h: d };
}

/** Prints the picture's tone into `area` in square cells, a whole number of device px each. */
function drawDither(ctx: CanvasRenderingContext2D, source: LoadedSource, area: Area, size: SocialSize, scale: number, color: string): void {
  const cell = Math.max(1, Math.round((CELL_CSS * Math.min(size.w, size.h * 1.78) * scale) / FEED_WIDTH));
  const x0 = Math.round(area.x * scale);
  const y0 = Math.round(area.y * scale);
  const cols = Math.ceil((area.w * scale) / cell);
  const rows = Math.ceil((area.h * scale) / cell);
  const tone = fillTone(source, cols, rows, cell / scale, new Float32Array(cols * rows), { disc: 1 });
  const screen = BAYER[8];
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++, i++) {
      if ((tone[i] ?? 0) > (screen[((y & 7) << 3) | (x & 7)] ?? 0.5)) ctx.rect(x0 + x * cell, y0 + y * cell, cell, cell);
    }
  }
  ctx.fill();
  ctx.restore();
}

/** A logo in one flat colour, whatever colours its file has. */
function tinted(logo: HTMLImageElement, w: number, h: number, scale: number, color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

export function drawPicture(canvas: HTMLCanvasElement, size: SocialSize, content: PictureContent, scale: number): void {
  const { w, h, safe } = size;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { colors, lockup, partner, source, family } = content;
  ctx.fillStyle = colors.ground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);

  const tall = h >= w;
  const rtl = RTL.test(content.headline);
  /* a banner is short, so its type takes some of its width too */
  const unit = Math.min(w, h * 0.9 + w * 0.35);
  const textW = tall || !source ? safe.w : safe.w * 0.56;
  const left = rtl ? w - safe.x - safe.w : safe.x;
  const edge = rtl ? w - left : left;

  /* the logo row */
  const logoH = unit * 0.075;
  const logoW = (logoH * lockup.naturalWidth) / lockup.naturalHeight;
  ctx.drawImage(lockup, rtl ? edge - logoW : edge, safe.y, logoW, logoH);
  if (partner) {
    const gap = logoH * 0.5;
    const partnerH = logoH * 0.62;
    const partnerW = Math.min((partnerH * partner.naturalWidth) / partner.naturalHeight, textW - logoW - 2 * gap);
    const dir = rtl ? -1 : 1;
    const rule = edge + dir * (logoW + gap);
    ctx.fillStyle = colors.quiet;
    ctx.fillRect(rule, safe.y + logoH * 0.1, Math.max(1, unit / 540), logoH * 0.8);
    const x = rule + dir * gap;
    ctx.drawImage(tinted(partner, partnerW, partnerH, scale, colors.ink), rtl ? x - partnerW : x, safe.y + (logoH - partnerH) / 2, partnerW, partnerH);
  }

  /* the words: under the logo on a tall picture, at the foot of the safe area on a wide one */
  const head: Face = { weight: 500, leading: 1.06, tracking: -0.02, family };
  const body: Face = { weight: 400, leading: 1.35, tracking: 0, family };
  const top = safe.y + logoH + unit * 0.06;
  const room = tall && source ? safe.h * 0.42 : safe.y + safe.h - top;
  const detail = content.detail.trim() ? fit(ctx, content.detail.trim(), body, { w: textW, h: room * 0.3 }, unit * 0.034) : null;
  const between = detail ? unit * 0.032 : 0;
  const headline = fit(ctx, content.headline.trim() || ' ', head, { w: textW, h: room - between - (detail?.height ?? 0) }, unit * 0.105);
  const height = headline.height + between + (detail?.height ?? 0);
  const y = tall ? top : safe.y + safe.h - height;

  if (source) {
    const from = y + height + unit * 0.05;
    const start = safe.x + textW + unit * 0.03;
    const area = pictureArea(source, tall ? { x: 0, y: from, w, h: h - from } : { x: start, y: 0, w: w - start, h }, tall);
    drawDither(ctx, source, rtl ? { ...area, x: w - area.x - area.w } : area, size, scale, colors.dither);
  }
  drawBlock(ctx, headline, head, edge, y, colors.ink, rtl);
  if (detail) drawBlock(ctx, detail, body, edge, y + headline.height + between, colors.quiet, rtl);
}
