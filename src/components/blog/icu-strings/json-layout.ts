export type Json =
  | string
  | number
  | boolean
  | null
  | readonly Json[]
  | { readonly [key: string]: Json };

/** One line of JSON: arrays as `[a, b]`, objects as `{ "k": v }`. */
export function inlineJson(value: Json): string {
  if (Array.isArray(value)) return `[${value.map(inlineJson).join(', ')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    return entries.length
      ? `{ ${entries.map(([k, v]) => `${JSON.stringify(k)}: ${inlineJson(v)}`).join(', ')} }`
      : '{}';
  }
  return JSON.stringify(value);
}

const isScalar = (v: Json) => !v || typeof v !== 'object';

/**
 * JSON that stays on one line while it fits in `width` columns, and otherwise opens a line per item;
 * an array of plain values never breaks, an array keeps its leading items on its opening line when that line fits,
 * and closing brackets end the last line.
 * `lead` counts the columns before the value on its first line.
 */
export function layoutJson(
  value: Json,
  width: number,
  indent = 0,
  lead = indent
): string {
  const flat = inlineJson(value);
  if (
    lead + flat.length <= width ||
    isScalar(value) ||
    (Array.isArray(value) && value.every(isScalar))
  )
    return flat;
  const pad = ' '.repeat(indent + 2);
  if (Array.isArray(value)) {
    const items = value as readonly Json[];
    const last = items.at(-1)!;
    const head = `[${items
      .slice(0, -1)
      .map((v) => `${inlineJson(v)}, `)
      .join('')}`;
    const hug = `${head}${layoutJson(last, width, indent, lead + head.length)}]`;
    const first = hug.split('\n')[0]!;
    if (!isScalar(last) && lead + first.length <= width && !first.endsWith('['))
      return hug;
    return `[\n${items.map((v) => pad + layoutJson(v, width, indent + 2)).join(',\n')}]`;
  }
  const entries = Object.entries(value as { readonly [key: string]: Json });
  return `{\n${entries
    .map(([k, v]) => {
      const key = `${pad}${JSON.stringify(k)}: `;
      return key + layoutJson(v, width, indent + 2, key.length);
    })
    .join(',\n')} }`;
}
