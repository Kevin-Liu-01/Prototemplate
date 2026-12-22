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
