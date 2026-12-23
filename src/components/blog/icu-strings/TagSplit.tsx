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
import { BranchRow } from '@/components/blog/icu-strings/BranchTree';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TAG_EXAMPLES } from '@/components/blog/icu-strings/tag-examples';
import { useTagTabs } from '@/components/blog/icu-strings/tag-tabs';

type Example = (typeof TAG_EXAMPLES)[number];
type Run = { text: string; value: number | null };

const FADE =
  'transition-[opacity,background-color,color] duration-300 motion-reduce:transition-none';

/** A numbered disc that names one `${}` value, in the template and in the call. */
function Pin({ n, lit }: { n: number; lit: boolean }) {
  return (
    <span
      className={`inline-grid size-[18px] shrink-0 place-items-center rounded-full indent-0 font-sans text-[11px] leading-none font-medium tabular-nums sm:size-5 ${FADE} ${lit ? 'bg-(--fig-accent-line) text-(--fig-ground)' : 'bg-(--fig-hair) text-(--fig-muted)'}`}
    >
      {n + 1}
    </span>
  );
}

/** The template as lines of runs, each run either text or the `${}` value it belongs to. */
function lines(e: Example): Run[][] {
  const runs: Run[] = [];
  let from = 0;
  e.values.forEach((v, i) => {
    const needle = `\${${v}}`;
    const at = e.source.indexOf(needle, from);
    runs.push({ text: e.source.slice(from, at), value: null });
    runs.push({ text: needle, value: i });
    from = at + needle.length;
  });
  runs.push({ text: e.source.slice(from), value: null });
  const out: Run[][] = [[]];
  for (const r of runs)
    r.text.split('\n').forEach((part, k) => {
      if (k > 0) out.push([]);
      if (part) out.at(-1)!.push({ text: part, value: r.value });
    });
  return out;
}

/** The template once with a pin before each `${}` value, forking below into the strings and the values the tag receives. */
function Template({ e, lit }: { e: Example; lit: boolean }) {
  const pinned = new Set<number>();
  return (
    <>
      <div className={`px-4 pt-3 sm:px-5 ${CODE}`}>
        {lines(e).map((line, i) => (
          <div
            key={i}
            className='pl-[4ch] -indent-[4ch] [overflow-wrap:anywhere] whitespace-pre-wrap'
          >
            {line.map((r, k) => {
              const pin = r.value !== null && !pinned.has(r.value);
              if (pin) pinned.add(r.value!);
              return (
                <React.Fragment key={k}>
                  {pin ? (
                    <span className='mr-1 inline-flex align-middle'>
                      <Pin n={r.value!} lit={lit} />
                    </span>
                  ) : null}
                  <span
                    className={`${FADE} ${r.value === null ? 'text-(--fig-ink)' : lit ? 'text-(--fig-accent-line)' : 'text-(--fig-muted)'}`}
                  >
                    {r.text}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>
      <div className={`px-4 pt-1 pb-3 sm:px-5 ${CODE}`}>
        <BranchRow lasts={[false]} lit={lit}>
          <span className='text-(--fig-muted)'>strings</span>
          {e.text.map((t, i) => (
            <span
              key={i}
              className='rounded-md bg-(--fig-head) px-1 text-(--fig-ink)'
            >
              {JSON.stringify(t)}
            </span>
          ))}
        </BranchRow>
        <BranchRow lasts={[true]} lit={lit}>
          <span className='text-(--fig-muted)'>values</span>
          {e.values.length ? (
            e.values.map((v, i) => <Pin key={v} n={i} lit={lit} />)
          ) : (
            <span className='text-(--fig-muted)'>[]</span>
          )}
        </BranchRow>
      </div>
    </>
  );
}

/** Tagged templates and what a tag function receives for each: the text between the `${}`s as one array, then each value. */
export default function TagSplit() {
  const t = useGT();
  const tabs = useTagTabs();
  const { index, go, rootProps } = useStepper(TAG_EXAMPLES.length, 5200);

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u37.webp'
      label={t`Tagged templates and the text and values a tag function receives for each`}
      palette={ICU_PALETTE}
      testId='tag-split'
    >
      <Picker
        items={tabs}
        index={index}
        onPick={go}
        label={t`Pick a message`}
        testId='tag-split-pick'
      />
      <div className='mt-6 grid'>
        {TAG_EXAMPLES.map((e, i) => {
          const active = i === index;
          return (
            <section
              key={e.id}
              aria-hidden={!active}
              className='flex flex-col transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(active)}
              data-testid={`tag-split-${e.id}`}
            >
              <p className={LABEL}>src/App.tsx</p>
              <div
                className={`[&>div]:px-0 ${ENTER}`}
                style={enter(active, 80)}
              >
                <Template e={e} lit={active} />
              </div>
            </section>
          );
        })}
      </div>
    </Ground>
  );
}
