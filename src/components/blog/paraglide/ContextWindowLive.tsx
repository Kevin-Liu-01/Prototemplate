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
  WrappedLine,
} from '@/components/blog/figure/figure';
import useStepper from '@/components/blog/figure/useStepper';

import type { CodeToken } from '@/components/blog/figure/figure';

type Call = { line: number; id: string; entry: CodeToken[][] };

type Props = {
  file: string;
  radius: number;
  code: CodeToken[][];
  calls: Call[];
};

const lineText = (line: CodeToken[]) => line.map((t) => t.text).join('');

const ROW =
  'flex transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none';

function band(kind: 'window' | 'target' | null): React.CSSProperties {
  if (kind === 'target')
    return {
      backgroundColor: 'var(--fig-accent-band-strong)',
      boxShadow: 'inset 2px 0 var(--fig-accent-line)',
    };
  if (kind === 'window')
    return {
      backgroundColor: 'var(--fig-accent-band)',
      boxShadow: 'inset 2px 0 var(--fig-accent-line)',
    };
  return { boxShadow: 'inset 2px 0 transparent' };
}

function entryBand(line: CodeToken[]): 'window' | 'target' | null {
  const text = lineText(line).trimStart();
  if (text.startsWith('"target"')) return 'target';
  if (text.startsWith('"before"') || text.startsWith('"after"'))
    return 'window';
  return null;
}

export default function ContextWindowLive({
  file,
  radius,
  code,
  calls,
}: Props) {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(
    calls.length,
    3200,
    calls.length - 1
  );
  const target = calls[index]?.line ?? 0;
  const callAt = new Map(calls.map((c, i) => [c.line, i]));

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/paraglide-js-context/grounds/u38.webp'
      label={gt('The lines recorded around a message call')}
      testId='context-window'
    >
      <div className='grid gap-4'>
        <Panel title={file} copy={codeText(code)}>
          <div className={`py-3 ${CODE}`}>
            {code.map((line, i) => {
              const distance = Math.abs(i - target);
              const kind =
                i === target ? 'target' : distance <= radius ? 'window' : null;
              const call = callAt.get(i);
              const cells = (
                <>
                  <span className='flex w-12 shrink-0 items-center justify-end gap-2 self-start pr-3 text-(--fig-gutter) tabular-nums'>
                    {call === undefined ? null : (
                      <span
                        aria-hidden='true'
                        className={`size-[7px] border transition-colors motion-reduce:transition-none ${
                          call === index
                            ? 'border-(--fig-accent-line) bg-(--fig-accent-line)'
                            : 'border-(--fig-muted)'
                        }`}
                      />
                    )}
                    {i + 1}
                  </span>
                  <span className='flex min-w-0 pr-4'>
                    <WrappedLine line={line} />
                  </span>
                </>
              );
              return call === undefined ? (
                <div key={i} className={ROW} style={band(kind)}>
                  {cells}
                </div>
              ) : (
                <button
                  key={i}
                  type='button'
                  className={`${ROW} w-full cursor-pointer text-left hover:[background-image:linear-gradient(var(--fig-hover),var(--fig-hover))] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--fig-ink)`}
                  style={band(kind)}
                  aria-pressed={call === index}
                  aria-label={`${gt('Show the context recorded for')} m.${calls[call]!.id}`}
                  onClick={() => go(call)}
                  data-testid={`context-window-call-${calls[call]!.id}`}
                >
                  {cells}
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel
          title='messages/en.metadata.json'
          copy={codeText(calls[index]?.entry ?? [])}
        >
          <div className={`grid py-3 ${CODE}`}>
            {calls.map((call, c) => (
              <div
                key={call.id}
                className='min-w-0 transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
                style={stacked(c === index)}
              >
                {call.entry.map((line, i) => (
                  <div
                    key={i}
                    className='overflow-hidden px-4 text-ellipsis whitespace-pre'
                    style={band(entryBand(line))}
                  >
                    <Tokens line={line} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </Ground>
  );
}
