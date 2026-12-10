'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import {
  Ground,
  Panel,
  Source,
  stacked,
} from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { ROUND_TRIP } from '@/components/blog/icu-strings/examples';
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import {
  boxedLine,
  CodeBody,
  codeLines,
  lineY,
  Threaded,
} from '@/components/blog/icu-strings/threads';

type Json = string | readonly Json[] | { readonly [key: string]: Json };
const json = (v: Json) => JSON.stringify(v).replace(/","/g, '", "');

/** The plural tree, laid out over lines as the cover shows it. */
function treeText() {
  const [num, space, plural] = ROUND_TRIP.plural.tree;
  const branches = Object.entries(plural[2]).map(
    ([k, v], i, all) =>
      `    ${json(k)}: ${json(v)}${i < all.length - 1 ? ',' : ''}`
  );
  return [
    '[',
    `  ${json(num)},`,
    `  ${json(space)},`,
    `  ${json(plural.slice(0, 2)).slice(0, -1)}, {`,
    ...branches,
    '  }]',
    ']',
  ].join('\n');
}

/** The printer's ICU string with line breaks only where ICU ignores white space: after the argument's comma and between branches. */
const icuText = ROUND_TRIP.plural.back
  .replace('plural,', 'plural,\n')
  .replace('} other', '}\nother');

/** Two messages written as templates, stored as trees and printed back as ICU strings, the same part joined across all three. */
export default function RoundTrip() {
  const gt = useGT();
  const examples = [
    {
      id: 'braces',
      tab: gt('Plain text'),
      forms: [
        codeLines('t`Use {curly braces} here`', '{curly braces}'),
        codeLines(json(ROUND_TRIP.bracesTree), '{curly braces}'),
        codeLines(ROUND_TRIP.bracesBack, "'{curly braces}'"),
      ],
      caption: gt(
        'Braces are just characters in a template and in the tree. The ICU string quotes them.'
      ),
    },
    {
      id: 'plural',
      tab: gt('A plural'),
      forms: [
        codeLines(
          [
            't`${num({ count })} ${plural(',
            '  { count },',
            '  {',
            '    one: "new message",',
            '    other: "new messages",',
            '  },',
            ')}`',
          ].join('\n'),
          'one: "new message"'
        ),
        codeLines(treeText(), '"one": "new message"'),
        codeLines(icuText, 'one{new message}'),
      ],
      caption: gt(
        'The tree prints back as standard ICU, which other tools read.'
      ),
    },
  ];
  const titles = ['src/Inbox.tsx', gt('message tree'), gt('ICU string')];
  const { index, go, rootProps } = useStepper(examples.length, 5200);

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u47.webp'
      label={gt(
        'Two messages written as tagged templates, stored as trees, and printed back as standard ICU strings'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='round-trip'
    >
      <Picker
        items={examples.map((e) => e.tab)}
        index={index}
        onPick={go}
        label={gt('Pick a message')}
        testId='round-trip-pick'
      />
      <div className='mt-8 grid'>
        {examples.map((e, i) => {
          const active = i === index;
          return (
            <div
              key={e.id}
              aria-hidden={!active}
              className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(active)}
              data-testid={`round-trip-${e.id}`}
            >
              <Threaded
                on={active}
                delayStep={350}
                rows={e.forms.map((lines, s) => ({
                  key: titles[s]!,
                  marks: [lineY(boxedLine(lines))],
                  lit: 0,
                  children: (
                    <Panel title={titles[s]}>
                      <CodeBody lines={lines} lit={active} />
                    </Panel>
                  ),
                }))}
              />
              <p className='mt-6 text-[14px] text-(--fig-muted) sm:text-[15px]'>
                {e.caption}
              </p>
            </div>
          );
        })}
      </div>
    </Ground>
  );
}
