/** A 4 px ordered-dither tile with `dots` of its 16 cells lit, at 1 px a cell, as a CSS background. */
function tile(color: string, dots: [x: number, y: number][]) {
  const cells = dots
    .map(
      ([x, y]) =>
        `<rect x='${x}' y='${y}' width='1' height='1' fill='${color}'/>`
    )
    .join('');
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' shape-rendering='crispEdges'>${cells}</svg>`
  )}")`;
}

const QUARTER: [number, number][] = [
  [0, 0],
  [2, 2],
  [2, 0],
  [0, 2],
];

/** FluidVoice azure at a quarter coverage. */
export const DITHER = tile('#4db5f9', QUARTER);

/** The figures' muted grey at a quarter coverage. */
export const DITHER_MUTED = tile('#a1a1aa', QUARTER);
