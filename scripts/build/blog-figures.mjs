#!/usr/bin/env node
/* oxlint-disable no-console -- a generator reporting what it wrote. */
/**
 * Writes src/components/blog/paraglide/tokens.json, the highlighted code
 * the four Paraglide JS figures draw (CallSiteDiff, ContextWindow,
 * OrderSenses, TracingSteps). On generaltranslation.com each figure is an
 * async server component that highlights its code with Shiki while the
 * post renders (gt-cloud apps/landing/src/components/blog/paraglide). Here
 * the figures also mount as client plates on /docs and /components, so the
 * same code, in the same `vesper` theme, is highlighted once by this script
 * and each figure reads its props from the file. The sources below are
 * copied from those four files; a change there is copied here and rerun.
 *
 * Usage:
 *   node scripts/build/blog-figures.mjs           (pnpm build:blog-figures)
 *   node scripts/build/blog-figures.mjs --check   exit 1 when the file differs from what this writes
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { createHighlighter } from 'shiki';

import { helpIfAsked } from '../lib/help.mjs';
import { ROOT } from '../lib/root.mjs';

helpIfAsked(import.meta.url);

const CHECK = process.argv.includes('--check');
const OUT = 'src/components/blog/paraglide/tokens.json';
const THEME = 'vesper';

const highlighter = await createHighlighter({ themes: [THEME], langs: ['tsx', 'json'] });

/** Highlights code in the article graphics' theme, one token list per line (paraglide/highlight.ts). */
async function highlight(code, lang) {
  return highlighter
    .codeToTokens(code, { lang, theme: THEME })
    .tokens.map((line) => line.map((token) => ({ text: token.content, color: token.color })));
}

/* CallSiteDiff.tsx */
const file = (line) => `export function Header({ name }) {
  return (
    ${line}
  );
}`;

async function callSite() {
  const [before, after] = await Promise.all([
    highlight(file('<h1>Hello {name}!</h1>'), 'tsx'),
    highlight(file('<h1>{m.greeting({ name })}</h1>'), 'tsx'),
  ]);
  return { before, after, changed: 2 };
}

/* ContextWindow.tsx */
const FILE = 'src/routes/CheckoutSummary.tsx';
const RADIUS = 10;
const SOURCE = `import { useState } from "react";
import { m } from "../paraglide/messages.js";
import { Button } from "../components/Button";
import { ItemList } from "../components/ItemList";

export function CheckoutSummary({ items, total, count }) {
  const [isSubmitting, setSubmitting] = useState(false);
  const placeOrder = () => setSubmitting(true);
  return (
    <section className="summary">
      <h2>{m.order_summary()}</h2>
      <ItemList items={items} />
      <p className="total">
        {m.total({ amount: total })}
      </p>
      <Button
        variant="primary"
        disabled={isSubmitting}
        onClick={placeOrder}
      >
        {m.order({ count })}
      </Button>
    </section>
  );
}`;

async function contextWindow() {
  const lines = SOURCE.split('\n');
  const calls = lines.flatMap((text, line) => {
    const id = /\bm\.(\w+)\(/.exec(text)?.[1];
    return id ? [{ line, id }] : [];
  });
  const [code, ...entries] = await Promise.all([
    highlight(SOURCE, 'tsx'),
    ...calls.map(({ line, id }) =>
      highlight(
        JSON.stringify(
          {
            [id]: {
              sourceCode: {
                [FILE]: [
                  {
                    before: lines
                      .slice(Math.max(0, line - RADIUS), line)
                      .join('\n'),
                    target: lines[line],
                    after: lines.slice(line + 1, line + 1 + RADIUS).join('\n'),
                  },
                ],
              },
            },
          },
          null,
          2
        ),
        'json'
      )
    ),
  ]);
  return { file: FILE, radius: RADIUS, code, calls: calls.map((call, i) => ({ ...call, entry: entries[i] })) };
}

/* OrderSenses.tsx */
const USES = [
  '<button>{m.order()}</button>',
  '<h1>{m.order()}</h1>',
  '<select aria-label={m.order()}>',
];

async function orderSenses() {
  const [json, ...uses] = await Promise.all([
    highlight('{\n  "order": "Order"\n}', 'json'),
    ...USES.map((src) => highlight(src, 'tsx')),
  ]);
  return { json, uses: uses.map((u) => u[0] ?? []) };
}

/* TracingSteps.tsx */
const STEPS = [
  {
    file: 'src/i18n.ts',
    src: 'export { m as t } from "./paraglide/messages.js";',
    found: { 0: { label: 'Paraglide output', kind: 'dark' } },
  },
  {
    file: 'src/Header.tsx',
    src: 'import { t } from "./i18n";\nconst messages = t;\nmessages.greeting({ name });',
    found: {
      1: { label: 'Alias', kind: 'dark' },
      2: { label: 'greeting', kind: 'blue', mono: true },
    },
  },
  {
    file: 'src/Header.tsx',
    src: 'const { greeting } = messages;\n<Banner text={greeting} />\nmessages[`err_${code}`]();',
    found: {
      0: { label: 'greeting', kind: 'blue', mono: true },
      2: { label: 'err_*', kind: 'blue', mono: true },
    },
  },
  {
    file: 'src/Banner.tsx',
    src: 'function Banner({ text }) {\n  return <p>{text({ name })}</p>;',
    found: { 1: { label: 'greeting', kind: 'blue', mono: true } },
  },
];

async function tracingSteps() {
  const code = await Promise.all(STEPS.map((s) => highlight(s.src, 'tsx')));
  return { steps: STEPS.map((s, i) => ({ file: s.file, found: s.found, lines: code[i] })) };
}

const data = {
  callSite: await callSite(),
  contextWindow: await contextWindow(),
  orderSenses: await orderSenses(),
  tracingSteps: await tracingSteps(),
};
const text = `${JSON.stringify(data)}\n`;
const path = join(ROOT, OUT);
if (CHECK) {
  let current = '';
  try {
    current = readFileSync(path, 'utf8');
  } catch {}
  if (current !== text) {
    console.error(`${OUT} is stale: run pnpm build:blog-figures`);
    process.exit(1);
  }
  console.log(`${OUT} is current`);
} else {
  writeFileSync(path, text);
  console.log(`wrote ${OUT} (${(text.length / 1024).toFixed(1)} KB)`);
}
