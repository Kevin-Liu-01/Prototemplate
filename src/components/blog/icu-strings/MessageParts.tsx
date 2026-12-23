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
import BranchTree from '@/components/blog/icu-strings/BranchTree';
import { ICU_PALETTE } from '@/components/blog/icu-strings/palette';
import { TAG_EXAMPLES } from '@/components/blog/icu-strings/tag-examples';
import { useTagTabs } from '@/components/blog/icu-strings/tag-tabs';

/** The two parts each TagSplit example becomes: `tree`, what the message says, and `formats`, how its values are displayed. */
export default function MessageParts() {
  const t = useGT();
  const tabs = useTagTabs();
  const { index, go, rootProps } = useStepper(TAG_EXAMPLES.length, 5200);

  return (
    <Ground
      {...rootProps}
      ground='/static/blogs/typescript-native-icu/grounds/u45.webp'
      label={t`Each message as a tree, what it says, and formats, how its values are displayed`}
      palette={ICU_PALETTE}
      testId='message-parts'
    >
      <Picker
        items={tabs}
        index={index}
        onPick={go}
        label={t`Pick a message`}
        testId='message-parts-pick'
      />
      <div className={`mt-6 grid ${CODE}`}>
        {TAG_EXAMPLES.map((e, i) => {
          const active = i === index;
          return (
            <section
              key={e.id}
              aria-hidden={!active}
              className='flex flex-col transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none'
              style={stacked(active)}
              data-testid={`message-parts-${e.id}`}
            >
              <p className={LABEL}>{t`message`}</p>
              <div
                className={`[&>div]:px-0 ${ENTER}`}
                style={enter(active, 80)}
              >
                <BranchTree tree={e.tree} formats={e.formats} lit={active} />
              </div>
            </section>
          );
        })}
      </div>
    </Ground>
  );
}
