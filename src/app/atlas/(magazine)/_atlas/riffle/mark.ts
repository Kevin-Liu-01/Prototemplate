/* Atlas's imprint as the magazine's back cover prints it: a book with GT
   cut through its board, the cut in the color given. */

export const atlasMark = (cut: string) =>
  `<svg viewBox="0 0 34 46" aria-hidden="true"><path d="M2 3.5v40.5h28" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="5" y="0.5" width="28.5" height="41" rx="1.2" fill="currentColor"/><g transform="translate(7.6 4) scale(.34)" fill="none" style="stroke:${cut}"><path d="M21.04 7.25A10.5 10.5 0 1 0 23.5 14H15.5" stroke-width="3.6"/><path d="M25 3.5H42M33.5 3.5V24.5" stroke-width="3.6"/></g></svg>`;
