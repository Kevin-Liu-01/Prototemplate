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
import { ICU_GUIDE } from '@/components/blog/icu-strings/links';
import { MISTAKES } from '@/components/blog/icu-strings/mistakes';
import { reveal } from '@/components/blog/icu-strings/reveal';
import {
  boxedLine,
  CodeBody,
  lineY,
  Threaded,
} from '@/components/blog/icu-strings/threads';

import type { CodeLine, Seg } from '@/components/blog/icu-strings/threads';
import type { Code, Mistake } from '@/components/blog/icu-strings/mistakes';

const TAB: Record<string, string> = {
  plurla: 'plurla',
  nmae: 'nmae',
  'in-progress': 'in-progress',
  onee: 'onee',
  'missing-member': 'member',
};
const WIDTH = 34;

/** Breaks a snippet at spaces into lines of at most WIDTH characters, keeping the mistaken token whole and boxed. */
function lines([before, bad, after]: Code, tone: Seg['tone']): CodeLine[] {
  const words = [
    ...before.split(/(?<= )/).map((text) => ({ text, box: false })),
    { text: bad, box: true },
    ...after.split(/(?<= )/).map((text) => ({ text, box: false })),
  ].filter((w) => w.text);
  const out: CodeLine[] = [{ segs: [] }];
  let width = 0;
  for (const w of words) {
    const afterSpace = out.at(-1)!.segs.at(-1)?.text.endsWith(' ') ?? false;
    if (afterSpace && width > 2 && width + w.text.trimEnd().length > WIDTH) {
      out.push({ segs: [{ text: '  ' }] });
      width = 2;
    }
    out
      .at(-1)!
      .segs.push({ text: w.text, box: w.box, tone: w.box ? tone : 'ink' });
    width += w.text.length;
  }
  return out;
}

/** Five mistakes as an ICU string, which TypeScript passes, and as a tagged template, which it stops; the mistake joined across both. */
export default function SyntaxCatches() {
  const gt = useGT();
  const { index, go, rootProps } = useStepper(MISTAKES.length, 5000);
  const outcome = (o: Mistake['icuOutcome']) =>
    o.kind === 'throws'
      ? gt('Throws at runtime: {text}', { text: o.text })
      : o.kind === 'unwritable'
        ? gt("ICU cannot write it. The parser's rule: {text}", { text: o.text })
        : o.text
          ? gt('No error. Renders "{text}"', { text: o.text })
          : gt('No error. Renders nothing for member.');
  const title = (name: string, checker: string) => (
    <>
      <span className='text-(--fig-ink)'>{name}</span>
      <span className='ml-auto truncate font-sans text-[13px]'>{checker}</span>
    </>
  );

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/rethinking-icu-strings-in-typescript/grounds/u29.webp'
      label={gt(
        'Five mistakes in an ICU string, which TypeScript passes, and in a tagged template, which it reports'
      )}
      source={
        <Source
          label={gt('Source')}
          links={[{ href: ICU_GUIDE, text: gt('ICU message format') }]}
        />
      }
      palette={ICU_PALETTE}
      testId='syntax-catches'
    >
      <Picker
        items={MISTAKES.map((m) => (
          <span key={m.id} className='font-mono'>
            {TAB[m.id] ?? m.id}
          </span>
        ))}
        index={index}
        onPick={go}
        label={gt('Mistake')}
        testId='syntax-catches-pick'
      />
      <div className='mt-8 grid'>
        {MISTAKES.map((m, i) => {
          const active = i === index;
          const icu = lines(m.icu, 'red');
          const template = lines(m.template, 'ink');
          return (
            <div
              key={m.id}
              aria-hidden={!active}
              className='transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(active)}
              data-testid={`syntax-catches-${m.id}`}
            >
              <Threaded
                on={active}
                delayStep={300}
                rows={[
                  {
                    key: 'icu',
                    marks: [lineY(boxedLine(icu))],
                    lit: 0,
                    children: (
                      <Panel
                        title={title(
                          gt('ICU string'),
                          gt('TypeScript: no error')
                        )}
                      >
                        <CodeBody lines={icu} lit={active} />
                        <p
                          className={`border-t border-(--fig-hair) px-4 py-3 text-[14px] leading-snug transition-opacity duration-300 motion-reduce:transition-none sm:text-[15px] ${m.icuOutcome.kind === 'silent' ? 'text-(--fig-red)' : 'text-(--fig-ink)'}`}
                          style={reveal(active, 550)}
                        >
                          {outcome(m.icuOutcome)}
                        </p>
                      </Panel>
                    ),
                  },
                  {
                    key: 'template',
                    marks: [lineY(boxedLine(template))],
                    lit: 0,
                    children: (
                      <Panel
                        title={title(
                          gt('tagged template'),
                          gt('TypeScript, as you type')
                        )}
                      >
                        <CodeBody lines={template} lit={active} />
                        <code
                          className='block border-t border-(--fig-hair) px-4 py-3 font-mono text-[13px] leading-6 text-(--fig-accent-line) transition-opacity duration-300 motion-reduce:transition-none sm:text-[14px]'
                          style={reveal(active, 850)}
                        >
                          {m.templateError}
                        </code>
                      </Panel>
                    ),
                  },
                ]}
              />
            </div>
          );
        })}
      </div>
      <p className='mt-6 text-[14px] text-(--fig-muted) sm:text-[15px]'>
        {gt(
          'The same mistake twice: TypeScript reads the ICU string as plain text and passes it, and stops the template as you type.'
        )}
      </p>
    </Ground>
  );
}
