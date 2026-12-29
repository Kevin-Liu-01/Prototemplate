/* Prints a story's cover into a folio's canvas in the press material: the
   picture's light cut to three inks (navy, cobalt, sky) through a 4x4
   Bayer screen, two canvas pixels per cell. */

/** The 4x4 Bayer threshold matrix, row by row: cell (x, y) is BAYER_4[(y & 3) * 4 + (x & 3)]. */
export const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const INKS: readonly (readonly [number, number, number])[] = [
  [11, 22, 54],
  [52, 84, 230],
  [191, 226, 241],
];

/** Draws the picture, then calls `done`, which also runs when there is no picture or it fails to load; the returned
    function stops a load still in flight. */
export function ditherCover(
  canvas: HTMLCanvasElement,
  src: string,
  done?: () => void
): () => void {
  let alive = true;
  if (!src) {
    done?.();
    return () => {};
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (!alive) return;
    const cells = document.createElement('canvas');
    const w = (cells.width = Math.ceil(canvas.width / 2));
    const h = (cells.height = Math.ceil(canvas.height / 2));
    const ctx = cells.getContext('2d', { willReadFrequently: true });
    const out = canvas.getContext('2d');
    if (!ctx || !out) return;
    // cover-fit the picture into the canvas
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      (img.naturalWidth - sw) / 2,
      (img.naturalHeight - sh) / 2,
      sw,
      sh,
      0,
      0,
      w,
      h
    );
    const image = ctx.getImageData(0, 0, w, h);
    const data = image.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const lum =
          (0.2126 * data[o]! + 0.7152 * data[o + 1]! + 0.0722 * data[o + 2]!) /
          255;
        const v = Math.min(1, Math.max(0, (lum - 0.04) * 1.7)) * 2;
        const base = Math.floor(v);
        const t = (BAYER_4[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;
        const level = Math.min(2, base + (v - base > t ? 1 : 0));
        const ink = INKS[level]!;
        data[o] = ink[0];
        data[o + 1] = ink[1];
        data[o + 2] = ink[2];
        data[o + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    out.imageSmoothingEnabled = false;
    out.drawImage(cells, 0, 0, w * 2, h * 2);
    done?.();
  };
  img.onerror = () => {
    if (alive) done?.();
  };
  img.src = src;
  return () => {
    alive = false;
  };
}
