/** The sample an arrow key moves to: one step from the scrubbed sample, or from a selected release the nearest sample on that side of its date. */
export function stepSample(
  dates: readonly string[],
  step: 1 | -1,
  scrub: number | null,
  releaseDate: string | null
): number {
  const last = dates.length - 1;
  if (scrub === null && releaseDate !== null) {
    const i =
      step > 0
        ? dates.findIndex((d) => d > releaseDate)
        : dates.findLastIndex((d) => d < releaseDate);
    return i === -1 ? (step > 0 ? last : 0) : i;
  }
  return Math.min(last, Math.max(0, (scrub ?? last) + step));
}
