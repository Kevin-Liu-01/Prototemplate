'use client';

import React from 'react';
import { useGT } from 'gt-next';

import {
  CODE,
  Ground,
  LABEL,
  stacked,
  ENTER,
  enter,
} from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';
import Picker from '@/components/blog/figure/Picker';
import Retype from '@/components/blog/figure/Retype';
import BranchTree, {
  messageRows,
  rowOf,
} from '@/components/blog/icu-strings/BranchTree';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ROUND_TRIP } from '@/components/blog/icu-strings/examples';
import {
  BOX_CLASS,
  boxStyle,
  boxedLine,
  CodeBody,
  codeLines,
} from '@/components/blog/icu-strings/threads';

import type { Json } from '@/components/blog/icu-strings/json-layout';
import type { CodeLine } from '@/components/blog/icu-strings/threads';

const json = (v: Json) => JSON.stringify(v).replace(/","/g, '", "');

const CURRENCIES = ['USD', 'EUR'] as const;

/** The printer's ICU string with line breaks only where ICU ignores white space: after the argument's comma and between branches. */
const icuText = ROUND_TRIP.plural.back
  .replace('plural,', 'plural,\n')
  .replace('} other', '}\nother');

const priceSource = (currency: string) =>
  [
    't`Total: ${num({ price }, {',
    '  style: "currency",',
    `  currency: "${currency}",`,
    '  minimumFractionDigits: 2,',
    '})}`',
  ].join('\n');
const priceFormats = (currency: string) => ({
  price: { currency, minimumFractionDigits: 2 },
});

const { icu: dateIcu, formats: dateFormats } = ROUND_TRIP.date.back;
const zone = dateFormats.when.timeZone;
const zoneJson = `"timeZone": "${zone}"`;

/** ICU number arguments, each skeleton token over the Intl options it stands for. */
const ICU_OPTIONS: { text: string; box?: boolean; intl?: string[] }[] = [
  { text: '{price, number, ' },
  {
    text: '::currency/USD',
    box: true,
    intl: ['style: "currency"', 'currency: "USD"'],
  },
  { text: ' ' },
  {
    text: '.00}',
    intl: ['minimumFractionDigits: 2', 'maximumFractionDigits: 2'],
  },
];

function IcuOptions({ lit }: { lit: boolean }) {
  return (
    <div
      className={`flex flex-wrap items-start py-3 pr-4 pl-[calc(1rem+2ch)] ${CODE}`}
    >
      {ICU_OPTIONS.map((t) => (
        <span
          key={t.text}
          className='flex flex-col whitespace-pre first:-ml-[2ch]'
        >
          <span
            className={t.box ? BOX_CLASS : undefined}
            style={t.box ? boxStyle(lit) : undefined}
          >
            {t.text}
          </span>
          {t.intl?.map((o) => (
            <span
              key={o}
              className='text-[12px] leading-[18px] text-(--fig-accent-line) sm:text-[13px] sm:leading-[20px]'
            >
              {o}
            </span>
          ))}
        </span>
      ))}
    </div>
  );
}

/** The centre of a body's code line in a sheet row: 16px of padding, the label line, then the body's 12px padding. */
const nodeY = (narrow: number, wide = narrow) =>
  `calc(28px + var(--lh) * (${narrow + 1.5} + var(--wide) * ${wide - narrow}))`;

const STEP_MS = 320;
const EASE = 'duration-300 motion-reduce:transition-none';

/** Ruled rows with a spine down the left: each row types in from the left, then its node and its boxed part light in turn. */
function Sheet({
  rows,
  on,
}: {
  rows: {
    key: string;
    label: React.ReactNode;
    y: string;
    body: React.ReactNode;
  }[];
  on: boolean;
}) {
  return (
    <div
      className={`[--lh:22px] [--wide:0] sm:[--lh:26px] sm:[--wide:1] ${CODE}`}
    >
      {rows.map((r, i) => {
        const first = i === 0;
        const last = i === rows.length - 1;
        const lightMs = 260 + i * STEP_MS;
        const lit = {
          transitionDelay: on ? `${lightMs}ms` : '0ms',
        } as React.CSSProperties;
        return (
          <div
            key={r.key}
            className='grid grid-cols-[16px_minmax(0,1fr)] gap-x-2 border-t border-(--fig-hair) pt-4 pb-3 first:border-t-0 sm:grid-cols-[20px_minmax(0,1fr)] sm:gap-x-3'
          >
            <div aria-hidden='true' className='relative'>
              <span
                className={`absolute left-1/2 w-0.5 -translate-x-1/2 transition-colors ${EASE} ${on ? 'bg-(--fig-accent-line)' : 'bg-(--fig-hair)'}`}
                style={{
                  top: first ? `calc(${r.y} - 16px)` : '-1rem',
                  bottom: last ? undefined : '-0.75rem',
                  height: last ? r.y : undefined,
                  ...lit,
                }}
              />
              <span
                className={`absolute left-1/2 h-0.5 w-[calc(50%+8px+12px)] transition-colors sm:w-[calc(50%+12px+12px)] ${EASE} ${on ? 'bg-(--fig-accent-line)' : 'bg-transparent'}`}
                style={{ top: `calc(${r.y} - 17px)`, ...lit }}
              />
              <span
                className={`absolute left-1/2 size-3 -translate-x-1/2 border-2 transition-colors ${EASE} ${on ? 'border-(--fig-accent-line) bg-(--fig-accent-line)' : 'border-(--fig-hair) bg-(--fig-ground)'}`}
                style={{ top: `calc(${r.y} - 22px)`, ...lit }}
              />
            </div>
            <div className={`min-w-0 ${ENTER}`} style={enter(on, i * 120)}>
              <div className={`flex h-(--lh) items-center gap-3 px-4 ${LABEL}`}>
                {r.label}
              </div>
              {r.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

type Row = {
  title: React.ReactNode;
  lines?: CodeLine[];
  /** The lines from the sm breakpoint, when they differ from `lines`. */
  wide?: CodeLine[];
  body?: (lit: boolean) => React.ReactNode;
  /** Code lines the thread meets, or the boxed line when absent. */
  at?: number[];
};

/** Messages written as templates, stored as trees, keyed by their tree and printed back as ICU strings, the same part joined across the plates. */
export default function RoundTrip() {
  const t = useGT();
  const money = useStepper(CURRENCIES.length, 1800);
  const currency = CURRENCIES[money.index]!;

  const toggle = (
    <span role='group' aria-label={t`Currency`} className='ml-auto flex gap-1'>
      {CURRENCIES.map((c, i) => (
        <button
          key={c}
          type='button'
          aria-pressed={i === money.index}
          onClick={() => money.go(i)}
          data-testid={`round-trip-currency-${c}`}
          className={`cursor-pointer rounded-md px-2 py-0.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${c === currency ? 'bg-(--fig-accent-band-strong) text-(--fig-ink)' : 'text-(--fig-muted) hover:text-(--fig-ink)'}`}
        >
          {c}
        </button>
      ))}
    </span>
  );

  const examples: { id: string; tab: string; rows: Row[] }[] = [
    {
      id: 'braces',
      tab: t`Braces`,
      rows: [
        {
          title: 'src/Inbox.tsx',
          lines: codeLines('t`Use {curly braces} here`', '{curly braces}'),
        },
        {
          title: t`message tree`,
          lines: codeLines(json(ROUND_TRIP.bracesTree), '{curly braces}'),
        },
        {
          title: t`ICU string`,
          lines: codeLines(ROUND_TRIP.bracesBack, "'{curly braces}'"),
        },
      ],
    },
    {
      id: 'plural',
      tab: t`Plural`,
      rows: [
        {
          title: 'src/Inbox.tsx',
          lines: codeLines(
            [
              't`You have ${plural(',
              '  { count },',
              '  {',
              '    one: part`${n} new message`,',
              '    other: part`${n} new messages`,',
              '  },',
              ')}`',
            ].join('\n'),
            'one: part`${n} new message`'
          ),
          wide: codeLines(
            [
              't`You have ${plural({ count }, {',
              '  one: part`${n} new message`,',
              '  other: part`${n} new messages`,',
              '})}`',
            ].join('\n'),
            'one: part`${n} new message`'
          ),
        },
        {
          title: t`message tree`,
          body: (lit) => (
            <BranchTree
              tree={ROUND_TRIP.plural.tree}
              box='" new message"'
              lit={lit}
            />
          ),
          at: [rowOf(messageRows(ROUND_TRIP.plural.tree), '" new message"')],
        },
        {
          title: t`ICU string`,
          lines: codeLines(icuText, 'one{# new message}'),
        },
      ],
    },
    {
      id: 'options',
      tab: t`Options`,
      rows: [
        {
          title: t`ICU string`,
          body: (lit) => <IcuOptions lit={lit} />,
          at: [0],
        },
        {
          title: 'src/Cart.tsx',
          lines: codeLines(
            [
              'num({ price }, {',
              '  style: "currency",',
              '  currency,',
              '  minimumFractionDigits: 2,',
              '  maximumFractionDigits: 2,',
              '})',
            ].join('\n'),
            'style: "currency"'
          ),
        },
      ],
    },
    {
      id: 'key',
      tab: t`Key`,
      rows: [
        {
          title: (
            <>
              src/Cart.tsx
              {toggle}
            </>
          ),
          lines: codeLines(priceSource(currency), `"${currency}"`),
        },
        {
          title: (
            <>
              {t`message`}
              <span className='ml-auto'>
                key{' '}
                <Retype
                  text={ROUND_TRIP.price.key[currency]}
                  sizes={CURRENCIES.map((c) => ROUND_TRIP.price.key[c])}
                  className='text-(--fig-accent-line)'
                />
              </span>
            </>
          ),
          body: (lit) => (
            <BranchTree
              tree={ROUND_TRIP.price.tree}
              formats={priceFormats(currency)}
              box={`"${currency}"`}
              lit={lit}
            />
          ),
          at: [
            rowOf(
              messageRows(ROUND_TRIP.price.tree, priceFormats(currency)),
              `"${currency}"`
            ),
          ],
        },
      ],
    },
    {
      id: 'back',
      tab: t`Date`,
      rows: [
        {
          title: 'src/Inbox.tsx',
          lines: codeLines(
            [
              't`See you ${date({ when }, {',
              '  weekday: "long",',
              '  hour: "numeric",',
              '  timeZoneName: "short",',
              `  timeZone: "${zone}",`,
              '})}`',
            ].join('\n'),
            `timeZone: "${zone}"`
          ),
        },
        { title: t`ICU string`, lines: codeLines(dateIcu), at: [] },
        {
          title: t`formats`,
          lines: codeLines(`{"when": {\n  ${zoneJson}}}`, zoneJson),
          wide: codeLines(`{"when": {${zoneJson}}}`, zoneJson),
        },
      ],
    },
  ];
  const { index, go, rootProps } = useStepper(examples.length, 5200);

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u47.webp'
      label={t`Messages written as tagged templates, stored as trees, keyed by their tree, and printed back as standard ICU strings`}
      palette={ICU_PALETTE}
      testId='round-trip'
    >
      <Picker
        items={examples.map((e) => e.tab)}
        index={index}
        onPick={go}
        label={t`Pick a message`}
        testId='round-trip-pick'
      />
      <div className='mt-4 grid'>
        {examples.map((e, i) => {
          const active = i === index;
          return (
            <section
              key={e.id}
              {...(e.id === 'key' ? money.rootProps : {})}
              aria-hidden={!active}
              className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(active)}
              data-testid={`round-trip-${e.id}`}
            >
              <Sheet
                on={active}
                rows={e.rows.map((r, s) => ({
                  key: `${e.id}-${s}`,
                  label: r.title,
                  y: r.at
                    ? nodeY(r.at[0] ?? 0)
                    : nodeY(
                        boxedLine(r.lines ?? []),
                        boxedLine(r.wide ?? r.lines ?? [])
                      ),
                  body: r.body ? (
                    r.body(active)
                  ) : (
                    <CodeBody
                      lines={r.lines ?? []}
                      wide={r.wide}
                      lit={active}
                    />
                  ),
                }))}
              />
            </section>
          );
        })}
      </div>
    </Ground>
  );
}
