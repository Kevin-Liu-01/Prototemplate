/** An 8 px ordered-dither tile with `dots` of its 16 cells lit, at 2 px a cell, as a CSS background. */
function tile(color: string, dots: readonly [x: number, y: number][]) {
  const cells = dots
    .map(
      ([x, y]) =>
        `<rect x='${x}' y='${y}' width='1' height='1' fill='${color}'/>`
    )
    .join('');
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 4 4' shape-rendering='crispEdges'>${cells}</svg>`
  )}")`;
}

const QUARTER: [number, number][] = [
  [0, 0],
  [2, 2],
  [2, 0],
  [0, 2],
];

/** A dither tile in `color` at a quarter coverage, the figures' one material. */
export const ditherTile = (color: string) => tile(color, QUARTER);

/** The figures' muted grey at a quarter coverage. */
export const DITHER_MUTED = ditherTile('#a1a1aa');
