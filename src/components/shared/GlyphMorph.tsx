'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { createGlyphMorph, type GlyphMorph as Engine } from '@/lib/glyph-morph';
import { useLayoutWork } from '@/lib/use-layout-work';
import { useMountEffect } from '@/lib/use-mount-effect';

import './glyph-morph.css';

export type GlyphMorphProps = {
  /** Names the content: a new value morphs the printed text into the new children. */
  value: string;
  children: ReactNode;
  className?: string;
};

type Shown = { value: string; children: ReactNode };

/**
 * Prints its children and, when `value` changes, morphs the old text into the
 * new one glyph by glyph. The host owns the clock: the component never runs a
 * timer. Mark a block with `data-morph-lane` to keep its characters from
 * pairing with characters outside it.
 */
export default function GlyphMorph({ value, children, className }: GlyphMorphProps) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const print = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [shown, setShown] = useState<Shown>({ value, children });
  const [from, setFrom] = useState<Shown | null>(null);

  if (value !== shown.value) {
    setFrom(shown);
    setShown({ value, children });
  }

  useLayoutWork(
    () => {
      if (!from || !host.current || !layer.current || !print.current || !ghost.current) return;
      engine.current ??= createGlyphMorph(host.current, layer.current);
      engine.current.run(ghost.current, print.current);
      setFrom(null);
    },
    { dependencies: [from] },
  );

  useMountEffect(() => () => engine.current?.destroy());

  return (
    <div className={className ? `pt-gm ${className}` : 'pt-gm'} data-testid='glyph-morph' ref={host}>
      <div className='pt-gm-print' ref={print}>
        {children}
      </div>
      {from ? (
        <div aria-hidden className='pt-gm-ghost' ref={ghost}>
          {from.children}
        </div>
      ) : null}
      <div aria-hidden className='pt-gm-layer' ref={layer} />
    </div>
  );
}
