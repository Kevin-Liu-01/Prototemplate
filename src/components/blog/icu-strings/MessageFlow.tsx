'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { Ground, Panel, stacked } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TRANSLATOR_SEES } from '@/components/blog/icu-strings/examples';
import {
  CodeBody,
  codeLines,
  lineY,
  Threaded,
} from '@/components/blog/icu-strings/threads';

type Json = string | readonly Json[] | { readonly [key: string]: Json };
const json = (v: Json) => JSON.stringify(v).replace(/","/g, '", "');
const [label, price] = TRANSLATOR_SEES.tree;

const SOURCE = [
  't`Total: ${num({ price }, {',
  '  style: "currency",',
  '  currency,',
  '})}`',
].join('\n');

const MESSAGE = [
  'tree: [',
  `  ${json(label)},`,
  `  ${json(price)}`,
  ']',
  'formats: { price: { currency } }',
].join('\n');

/** A message from the source file to its tree and formats, and from there to the catalog, the translator and the runtime, one place at a time. */
export default function MessageFlow() {
  const gt = useGT();
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(12.5);
  const places = [
    {
      tab: gt('Catalog'),
      title: gt('catalog'),
      code: 'key = hash(tree)',
      token: 'hash(tree)',
      formats: false,
      caption: gt(
        'The catalog keys the message by a hash of its tree, however the message was spelled.'
      ),
    },
    {
      tab: gt('Translator'),
      title: gt('translator'),
      code: TRANSLATOR_SEES.treeIcu,
      token: '{price, number, currency}',
      formats: false,
      caption: gt(
        'The translator sees the sentence in ICU, and nothing to break.'
      ),
    },
    {
      tab: gt('Runtime'),
      title: gt('runtime'),
      code: `Total: ${usd}`,
      token: usd,
      formats: true,
      caption: gt(
        'The runtime hands the tree and its formats to Intl with no parsing.'
      ),
    },
  ];
  const { index, go, rootProps } = useStepper(places.length, 3200);
  const place = places[index]!;
  const message = codeLines(MESSAGE, json(price)).map((l, i) =>
    i === 4 ? { ...l, band: place.formats } : l
  );

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u32.webp'
      label={gt(
        'A message, its tree and its formats, between the source file and the catalog, the translator and the runtime'
      )}
      palette={ICU_PALETTE}
      testId='message-flow'
    >
      <Picker
        items={places.map((p) => p.tab)}
        index={index}
        onPick={go}
        label={gt('Pick where the message goes')}
        testId='message-flow-out'
      />
      <div className='mt-8'>
        <Threaded
          on
          rows={[
            {
              key: 'source',
              marks: [lineY(0)],
              lit: 0,
              children: (
                <Panel title='src/Checkout.tsx'>
                  <CodeBody lines={codeLines(SOURCE, '{ price }')} lit />
                </Panel>
              ),
            },
            {
              key: 'message',
              marks: [lineY(2)],
              lit: 0,
              children: (
                <Panel title={gt('message')}>
                  <CodeBody lines={message} lit />
                </Panel>
              ),
            },
            {
              key: 'place',
              marks: [lineY(0)],
              lit: 0,
              children: (
                <Panel
                  title={
                    <span className='grid'>
                      {places.map((p, i) => (
                        <span
                          key={p.tab}
                          className='[grid-area:1/1]'
                          style={stacked(i === index)}
                        >
                          {p.title}
                        </span>
                      ))}
                    </span>
                  }
                >
                  <div className='grid'>
                    {places.map((p, i) => (
                      <div
                        key={p.tab}
                        aria-hidden={i !== index}
                        className='[grid-area:1/1]'
                        style={stacked(i === index)}
                        data-testid={`message-flow-place-${i}`}
                      >
                        <CodeBody
                          lines={codeLines(p.code, p.token)}
                          lit={i === index}
                          lang={i === 2 ? 'en-US' : undefined}
                        />
                      </div>
                    ))}
                  </div>
                </Panel>
              ),
            },
          ]}
        />
      </div>
      <div className='mt-6 grid'>
        {places.map((p, i) => (
          <p
            key={p.tab}
            aria-hidden={i !== index}
            className='text-[14px] text-(--fig-muted) [grid-area:1/1] sm:text-[15px]'
            style={stacked(i === index)}
          >
            {p.caption}{' '}
            {gt('An ICU string, {icu}, is read once into the same tree.', {
              icu: TRANSLATOR_SEES.icu,
            })}
          </p>
        ))}
      </div>
    </Ground>
  );
}
