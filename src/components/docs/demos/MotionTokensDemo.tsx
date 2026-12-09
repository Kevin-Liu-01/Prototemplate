'use client';

import { useRef, useState } from 'react';

import '@/components/motion/motion.css';
import { arrive, EASE_MOVE, EASE_OUT, MS, play, springEasing } from '@/lib/chrome-motion';

import { Action, Choice } from './controls';
import Plate from './Plate';

const EASES = [
  { value: 'out', label: 'Out' },
  { value: 'move', label: 'Move' },
  { value: 'spring', label: 'Spring' },
] as const;

type Ease = (typeof EASES)[number]['value'];

const CURVE: Record<Ease, string> = { out: EASE_OUT, move: EASE_MOVE, spring: springEasing(MS.move) };

/**
 * The chrome motion tokens, live: each of the five durations moves a mark
 * across its track on the chosen ease when Play is pressed, Arrive plays
 * arrive() on the card, and the card's button sinks on press with
 * .gt-press. Under reduced motion play() returns null and every mark lands
 * where it ends.
 */
export default function MotionTokensDemo() {
  const [ease, setEase] = useState<Ease>('out');
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const run = () => {
    for (const mark of marks.current) {
      const ms = Number(mark?.dataset.ms ?? 0);
      if (mark) play(mark, [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: ms, easing: CURVE[ease], fill: 'forwards' });
    }
  };
  return (
    <Plate
      fit
      moves
      tag='MS · EASE_OUT · EASE_MOVE · springEasing()'
      label='The chrome motion durations and eases, each moving a mark over its own time'
      controls={
        <>
          <Action onClick={run}>Play</Action>
          <Choice label='Ease' options={EASES} value={ease} onChange={setEase} />
          <Action onClick={() => card.current && arrive(card.current, { rise: 6, ms: MS.enter })}>Arrive</Action>
        </>
      }
    >
      <div className='gt-motion dmo-motion'>
        <ol className='dmo-motion-tracks'>
          {Object.entries(MS).map(([name, ms], i) => (
            <li key={name}>
              <span className='dmo-motion-name'>
                {name} <span>{ms} ms</span>
              </span>
              <span className='dmo-motion-track'>
                <span
                  className='dmo-motion-mark'
                  data-ms={ms}
                  ref={(el) => {
                    marks.current[i] = el;
                  }}
                />
              </span>
            </li>
          ))}
        </ol>
        <div className='dmo-motion-card' ref={card}>
          <span>A result the press caused</span>
          <button className='gt-press dmo-btn' type='button'>
            Press
          </button>
        </div>
      </div>
    </Plate>
  );
}
