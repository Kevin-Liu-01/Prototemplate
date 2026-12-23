import React from 'react';

import { CODE } from '@/components/blog/figure/figure';
import { BOX_CLASS, boxStyle } from '@/components/blog/icu-strings/threads';

import type { Json } from '@/components/blog/icu-strings/json-layout';

type Part = { kind: 'key' | 'text' | 'name' | 'type'; text: string };
type Row = { lasts: boolean[]; parts: Part[] };

const FADE =
  'transition-[color,background-color,box-shadow] duration-300 motion-reduce:transition-none';
const str = (s: string) => JSON.stringify(s);

/** An options object as parts, `{`, one part per entry and `}`, so a phone wraps it between entries. */
function options(o: Json): Part[] {
  const entries = Object.entries(o as Record<string, Json>);
  return [
    { kind: 'type', text: '{' },
    ...entries.map(([k, v], i) => ({
      kind: 'type' as const,
      text: `${k}: ${typeof v === 'string' ? str(v) : String(v)}${i < entries.length - 1 ? ',' : ''}`,
    })),
    { kind: 'type', text: '}' },
  ];
}

/** One message-tree node as rows: a string is a text leaf, a number is the plural's own value, a tuple is a variable whose plural or select branches fork below it. */
function nodeRows(node: Json, lasts: boolean[], key?: string): Row[] {
  const lead: Part[] = key ? [{ kind: 'key', text: key }] : [];
  if (typeof node === 'string')
    return [{ lasts, parts: [...lead, { kind: 'text', text: str(node) }] }];
  if (typeof node === 'number')
    return [{ lasts, parts: [...lead, { kind: 'type', text: String(node) }] }];
  const [name, type, arg] = node as readonly Json[];
  const parts: Part[] = [...lead, { kind: 'name', text: String(name) }];
  if (type) parts.push({ kind: 'type', text: String(type) });
  if (typeof arg === 'string') parts.push({ kind: 'type', text: arg });
  const forks = type === 'plural' || type === 'select';
  if (arg && typeof arg === 'object' && !forks) parts.push(...options(arg));
  if (!forks) return [{ lasts, parts }];
  const arms = Object.entries(arg as Record<string, Json>);
  return [
    { lasts, parts },
    ...arms.flatMap(([k, v], i) =>
      branchRows(v, [...lasts, i === arms.length - 1], k)
    ),
  ];
}

/** A branch's value: a lone string or node stays on the key's row; several nodes hang below the key. */
function branchRows(value: Json, lasts: boolean[], key: string): Row[] {
  const nodes = typeof value === 'string' ? [value] : (value as Json[]);
  if (nodes.length === 1) return nodeRows(nodes[0]!, lasts, key);
  return [
    { lasts, parts: [{ kind: 'key', text: key }] },
    ...nodes.flatMap((n, i) => nodeRows(n, [...lasts, i === nodes.length - 1])),
  ];
}

/** The rows of a message: with `formats`, a `tree` root and a `formats` root each forking into their entries; without, the tree's nodes alone. */
export function messageRows(tree: Json, formats?: Json): Row[] {
  const nodes = typeof tree === 'string' ? [tree] : (tree as Json[]);
  if (formats === undefined) return nodes.flatMap((n) => nodeRows(n, []));
  const entries = Object.entries(formats as Record<string, Json>);
  return [
    { lasts: [], parts: [{ kind: 'key', text: 'tree' }] },
    ...nodes.flatMap((n, i) => nodeRows(n, [i === nodes.length - 1])),
    {
      lasts: [],
      parts: [
        { kind: 'key', text: 'formats' },
        ...(entries.length ? [] : [{ kind: 'type', text: '{}' } as const]),
      ],
    },
    ...entries.map(([k, v], i) => ({
      lasts: [i === entries.length - 1],
      parts: [{ kind: 'name', text: k } as const, ...options(v)],
    })),
  ];
}

/** The row holding the first part that contains `text`, for a thread mark. */
export const rowOf = (rows: Row[], text: string) =>
  Math.max(
    0,
    rows.findIndex((r) => r.parts.some((p) => p.text.includes(text)))
  );

/** The branch lines left of one row: a trunk for each open ancestor, then an elbow into the row's first line. */
export function Guides({ lasts, lit }: { lasts: boolean[]; lit: boolean }) {
  const ink = `${FADE} ${lit ? 'bg-(--fig-accent-line)' : 'bg-(--fig-hair)'}`;
  return lasts.map((last, d) => {
    const own = d === lasts.length - 1;
    return (
      <span key={d} aria-hidden='true' className='relative w-[3ch] shrink-0'>
        {own ? (
          <>
            <span
              className={`absolute top-0 left-[1ch] w-0.5 ${last ? 'h-[0.5lh]' : 'h-full'} ${ink}`}
            />
            <span
              className={`absolute top-[0.5lh] left-[1ch] h-0.5 w-[1.25ch] -translate-y-1/2 ${ink}`}
            />
          </>
        ) : last ? null : (
          <span className={`absolute top-0 left-[1ch] h-full w-0.5 ${ink}`} />
        )}
      </span>
    );
  });
}

/** One row of a branch drawing: its guides, then its content wrapping between parts. */
export function BranchRow({
  lasts,
  lit,
  children,
}: {
  lasts: boolean[];
  lit: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className='flex items-stretch whitespace-pre'>
      <Guides lasts={lasts} lit={lit} />
      <span className='flex min-w-0 flex-wrap items-center gap-x-[1ch]'>
        {children}
      </span>
    </div>
  );
}

/** A variable's name as a chip, filled while `lit`. */
export function NameChip({ text, lit }: { text: string; lit: boolean }) {
  return (
    <span
      className={`rounded-md px-1 ${FADE} ${lit ? 'bg-(--fig-accent-band-strong) text-(--fig-ink)' : 'text-(--fig-muted)'}`}
    >
      {text}
    </span>
  );
}

const TONE = {
  key: 'text-(--fig-muted)',
  text: 'text-(--fig-ink)',
  type: 'text-(--fig-muted)',
};

/** A message drawn as branches: each row one node, plural and select arms forking below their variable; the first part containing `box` is boxed. */
export default function BranchTree({
  tree,
  formats,
  box,
  lit,
}: {
  tree: Json;
  formats?: Json;
  box?: string;
  lit: boolean;
}) {
  const rows = messageRows(tree, formats);
  const boxAt = box === undefined ? -1 : rowOf(rows, box);
  return (
    <div className={`px-4 py-3 ${CODE}`}>
      {rows.map((r, i) => (
        <BranchRow key={i} lasts={r.lasts} lit={lit}>
          {r.parts.map((p, k) =>
            p.kind === 'name' ? (
              <NameChip key={k} text={p.text} lit={lit} />
            ) : (
              <span key={k} className={TONE[p.kind]}>
                {i === boxAt && box && p.text.includes(box) ? (
                  <>
                    {p.text.slice(0, p.text.indexOf(box))}
                    <span className={BOX_CLASS} style={boxStyle(lit)}>
                      {box}
                    </span>
                    {p.text.slice(p.text.indexOf(box) + box.length)}
                  </>
                ) : (
                  p.text
                )}
              </span>
            )
          )}
        </BranchRow>
      ))}
    </div>
  );
}
