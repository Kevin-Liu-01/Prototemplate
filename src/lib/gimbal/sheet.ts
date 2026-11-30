/**
 * The glyph sheet drawn on a 2D canvas: each glyph fitted inside its own box of the sheet (glyphSheet in ./motion), its ink centred in the
 * box and scaled down until it fits, and clipped to the box, so no glyph reaches into another's box and none stacks on another. The caller
 * cuts the drawn sheet with the logo's outline.
 *
 * One source for the films (pnpm build:armillary-metal serves this file to headless Chrome with its types stripped) and the live
 * component. It imports nothing at run time.
 */

/** One glyph of the sheet: its box's top left corner and side in px, its character and its alpha. */
export type SheetGlyph = readonly [x: number, y: number, s: number, ch: string, a: number];

/** a glyph's size as a share of its box's side, before it is fitted */
const EM = 1;
/** the share of its box's side a glyph's ink may fill, across and down, so a thin margin stays round every glyph */
const FILL = 0.9;

/** each character's ink box at 100 px in a family, [left, right, ascent, descent] from its origin, once the faces have loaded */
const inks = new Map<string, readonly [number, number, number, number]>();

/** Draws `list` on `x` in its current fill, each glyph set in `family` at weight 500 and fitted into its box. */
export function drawGlyphSheet(x: CanvasRenderingContext2D, list: readonly SheetGlyph[], family: string) {
  x.save();
  x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
  const loaded = typeof document === 'undefined' || document.fonts.status === 'loaded';
  for (const [bx, by, s, ch, a] of list) {
    const key = `${family}\u0000${ch}`;
    let ink = inks.get(key);
    if (!ink) {
      x.font = `500 100px ${family}`;
      const m = x.measureText(ch);
      ink = [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent];
      /* a face still loading measures its fallback, so a measure is kept only once every face is in */
      if (loaded) inks.set(key, ink);
    }
    const [l, r, up, down] = ink;
    const [w, h] = [l + r, up + down];
    if (w <= 0 || h <= 0) continue;
    const size = Math.min(s * EM, (FILL * s * 100) / w, (FILL * s * 100) / h);
    const k = size / 100;
    x.save();
    x.beginPath();
    x.rect(bx, by, s, s);
    x.clip();
    x.globalAlpha = a;
    x.font = `500 ${size}px ${family}`;
    x.fillText(ch, bx + s / 2 - ((r - l) / 2) * k, by + s / 2 + ((up - down) / 2) * k);
    x.restore();
  }
  x.restore();
}
