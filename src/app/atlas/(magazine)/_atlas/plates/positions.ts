import type { Block } from '../parse';

/** The desktop stage changes on the text introducing a figure. Figure placeholders
 * are hidden there, so consecutive figures need separate paragraphs to trigger them. */
export function platesFor(blocks: Block[]): number[] {
  const positions: number[] = [];
  let plate = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i]?.kind !== 'figure') {
      positions.push(plate);
      continue;
    }
    const first = i;
    positions.push(++plate);
    while (blocks[i + 1]?.kind === 'figure') {
      i++;
      positions.push(++plate);
    }
    // Start on the block directly above, reaching back only within consecutive paragraphs.
    if (first === 0) continue;
    positions[first - 1] = plate;
    for (let offset = 1; offset <= i - first; offset++) {
      const target = first - 1 - offset;
      if (
        blocks[target]?.kind !== 'para' ||
        blocks[target + 1]?.kind !== 'para'
      )
        break;
      positions[target] = plate - offset;
    }
  }
  return positions;
}

/** Spaces nearby figure triggers and keeps the last reachable before the end of the scroll. */
export function stageStops(
  positions: readonly number[],
  height: number,
  end: number
) {
  if (!positions.length || end <= 0) return [];
  const gap = Math.min(
    180,
    Math.max(120, height * 0.15),
    end / positions.length
  );
  let previous = -gap;
  return positions.map((y, index) => {
    // Reserve space for every remaining picture, including any sharing this paragraph.
    const latest = end - (positions.length - index - 1) * gap;
    previous = Math.min(latest, Math.max(y, previous + gap));
    return previous;
  });
}

/** Zero denotes the cover. Each crossed stop advances one figure, even on a jump. */
export function stageAt(stops: readonly number[], y: number) {
  return stops.findLastIndex((stop) => stop <= y) + 1;
}
