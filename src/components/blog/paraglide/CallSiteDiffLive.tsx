'use client';

import React from 'react';
import { useGT } from '@/components/plate/shims/gt-next';

import { CODE, commonPairs, Ground, Panel, Tokens } from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';

import type { CodeToken } from '@/components/blog/figure/figure';

type Props = {
  before: CodeToken[][];
  after: CodeToken[][];
  changed: number;
};

type Glyph = { ch: string; color?: string; col: number };
type Piece = { key: string; ch: string; a?: Glyph; b?: Glyph };

const lineText = (line: CodeToken[]) => line.map((t) => t.text).join('');

function glyphs(line: CodeToken[]): Glyph[] {
  const out: Glyph[] = [];
  let col = 0;
  for (const token of line) {
    for (const ch of token.text) {
      if (ch.trim()) out.push({ ch, color: token.color, col });
      col++;
    }
  }
  return out;
}

// Characters both versions share keep one node and slide; the rest fade where they stand.
function pieces(from: CodeToken[], to: CodeToken[]): Piece[] {
  const a = glyphs(from);
  const b = glyphs(to);
  const pairs = commonPairs(
    a.map((g) => g.ch),
    b.map((g) => g.ch)
  );
  const paired = new Map([...pairs].map(([j, i]) => [i, j]));
  return [
    ...a.map((g, i) => {
      const j = paired.get(i);
      return {
        key: `a${i}`,
        ch: g.ch,
        a: g,
        b: j === undefined ? undefined : b[j],
      };
    }),
    ...b.flatMap((g, j) =>
      pairs.has(j) ? [] : [{ key: `b${j}`, ch: g.ch, b: g }]
    ),
  ];
}

const SEGMENT =
  'h-8 rounded-md px-3.5 font-sans text-[16px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fig-ink) motion-reduce:transition-none';

export default function CallSiteDiffLive({ before, after, changed }: Props) {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(2, 2600);
  const isAfter = index === 1;
  const morph = pieces(before[changed] ?? [], after[changed] ?? []);
  const width = Math.max(
    ...[...before, ...after].map((l) => lineText(l).length)
  );

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/paraglide-js-context/grounds/u31.webp'
      label={gt('Header.tsx before and after it calls m.greeting')}
      testId='call-site-diff'
    >
      <Panel
        title={
          <>
            <span>src/Header.tsx</span>
            <span className='ml-auto flex gap-1' role='group'>
              {[gt('Before'), gt('After')].map((name, i) => (
                <button
                  key={name}
                  type='button'
                  aria-pressed={index === i}
                  onClick={() => go(i)}
                  className={`${SEGMENT} ${
                    index === i
                      ? 'bg-(--fig-ink) text-(--fig-ground)'
                      : 'text-(--fig-muted) hover:text-(--fig-ink)'
                  }`}
                  data-testid={`call-site-diff-${i === 0 ? 'before' : 'after'}`}
                >
                  {name}
                </button>
              ))}
            </span>
          </>
        }
      >
        <div aria-hidden='true' className={`overflow-x-auto py-3 ${CODE}`}>
          {before.map((line, i) => {
            const isChanged = i === changed;
            return (
              <div
                key={i}
                className='flex min-w-max transition-colors duration-500 motion-reduce:transition-none'
                style={{
                  backgroundColor: isChanged
                    ? isAfter
                      ? 'var(--fig-accent-band)'
                      : 'var(--fig-red-band)'
                    : undefined,
                }}
              >
                <span className='w-8 shrink-0 pr-2 text-right text-(--fig-gutter) tabular-nums sm:w-10'>
                  {i + 1}
                </span>
                <span
                  className={`w-4 shrink-0 text-center sm:w-5 ${
                    isAfter ? 'text-(--fig-accent-line)' : 'text-(--fig-red)'
                  }`}
                >
                  {isChanged ? (isAfter ? '+' : '−') : ''}
                </span>
                {isChanged ? (
                  <span
                    className='relative block h-[22px] pr-2 sm:h-[26px] sm:pr-4'
                    style={{ width: `${width}ch` }}
                  >
                    {morph.map((p) => {
                      const at = isAfter ? (p.b ?? p.a)! : (p.a ?? p.b)!;
                      const shown = isAfter ? !!p.b : !!p.a;
                      return (
                        <span
                          key={p.key}
                          className='absolute top-0 transition-[left,opacity,translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
                          style={{
                            left: `${at.col}ch`,
                            color: at.color,
                            opacity: shown ? 1 : 0,
                            translate: shown
                              ? '0 0'
                              : `0 ${isAfter ? -6 : 6}px`,
                            transitionDelay: shown
                              ? `${Math.min(at.col * 8, 200)}ms`
                              : '0ms',
                          }}
                        >
                          {p.ch}
                        </span>
                      );
                    })}
                  </span>
                ) : (
                  <span className='pr-4 whitespace-pre'>
                    <Tokens line={line} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <pre className='sr-only'>
          {(isAfter ? after : before).map(lineText).join('\n')}
        </pre>
      </Panel>
    </Ground>
  );
}
