'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import {
  CODE,
  codeText,
  Ground,
  Panel,
  stacked,
  Tokens,
} from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';

import type { CodeToken } from '@/components/blog/figure/figure';

const WORDS = [
  [
    ['de', 'Bestellen'],
    ['es', 'Pedir'],
    ['zh', '下单'],
  ],
  [
    ['de', 'Bestellung'],
    ['es', 'Pedido'],
    ['zh', '订单'],
  ],
  [
    ['de', 'Reihenfolge'],
    ['es', 'Orden'],
    ['zh', '顺序'],
  ],
] as const;

const LANG = { de: 'de', es: 'es', zh: 'zh-Hans' } as const;

type Props = { json: CodeToken[][]; uses: CodeToken[][] };

export default function OrderSensesLive({ json, uses }: Props) {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(uses.length, 2800);
  const senses = [gt('Verb'), gt('Noun'), gt('Sequence')];

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/paraglide-js-context/grounds/u10.webp'
      label={gt(
        'One message, order, translated three ways by where it is used'
      )}
      testId='order-senses'
    >
      <div className='grid gap-4'>
        <Panel
          title='messages/en.json'
          copy={codeText(json)}
          className='sm:w-max'
        >
          <div className={`px-4 py-3 whitespace-pre ${CODE}`}>
            {json.map((line, i) => (
              <div
                key={i}
                className='-mx-4 px-4'
                style={{
                  backgroundColor:
                    i === 1 ? 'var(--fig-accent-band)' : undefined,
                }}
              >
                <Tokens line={line} />
              </div>
            ))}
          </div>
        </Panel>

        <div className='grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]'>
          <div className='grid content-start gap-2' role='group'>
            {uses.map((line, i) => (
              <button
                key={i}
                type='button'
                aria-pressed={i === index}
                onClick={() => go(i)}
                className={`flex items-center gap-3 overflow-x-auto rounded-md border px-4 py-3 text-left [overflow-wrap:anywhere] whitespace-pre-wrap transition-colors ${CODE} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none ${
                  i === index
                    ? 'border-(--fig-accent-line) bg-(--fig-panel)'
                    : 'border-(--fig-hair) bg-(--fig-panel) hover:border-(--fig-muted)'
                }`}
                data-testid={`order-sense-${i + 1}`}
              >
                <span
                  aria-hidden='true'
                  className={`size-[7px] shrink-0 transition-colors motion-reduce:transition-none ${
                    i === index
                      ? 'bg-(--fig-accent-line)'
                      : 'border border-(--fig-muted)'
                  }`}
                />
                <span>
                  <Tokens line={line} />
                </span>
              </button>
            ))}
          </div>

          <Panel
            title={
              <span className='grid font-sans text-[15px] text-(--fig-ink)'>
                {senses.map((sense, i) => (
                  <span
                    key={sense}
                    className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
                    style={stacked(i === index)}
                  >
                    {sense}
                  </span>
                ))}
              </span>
            }
          >
            <div className='grid px-4 py-3' aria-live='polite'>
              {WORDS.map((words, i) => (
                <dl
                  key={i}
                  className='grid grid-cols-[2rem_1fr] gap-y-2 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [grid-area:1/1] motion-reduce:transition-none'
                  style={stacked(i === index, true)}
                >
                  {words.map(([loc, word]) => (
                    <React.Fragment key={loc}>
                      <dt className='self-center font-mono text-[14px] text-(--fig-muted)'>
                        {loc}
                      </dt>
                      <dd lang={LANG[loc]} className='text-[22px]'>
                        {word}
                      </dd>
                    </React.Fragment>
                  ))}
                </dl>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </Ground>
  );
}
