'use client';

import { useState } from 'react';

import GtLogoGapTurn from '@/components/brand/GtLogoGapTurn';

import { Action, Choice, Toggle } from './controls';
import Plate from './Plate';

const ORDERS = [
  { value: 'together', label: 'Together' },
  { value: 'turn', label: 'In turn' },
] as const;

const SPEEDS = [
  { value: '0.5', label: '0.5×' },
  { value: '1', label: '1×' },
  { value: '2', label: '2×' },
] as const;

/**
 * The gap turn loader at 160 and 32 pixels. Order turns the lines together or one after the other, Speed scales the lap, Turn holds the
 * frame on screen, and Home brings back the still logo and starts the lap again.
 */
export default function GtLogoGapTurnDemo() {
  const [order, setOrder] = useState<'together' | 'turn'>('together');
  const [speed, setSpeed] = useState<'0.5' | '1' | '2'>('1');
  const [turning, setTurning] = useState(true);
  const [home, setHome] = useState(0);
  const stagger = order === 'turn';
  return (
    <Plate
      fit
      moves
      label='The gap turn loader: the logo’s lines turn in place and only their gaps travel'
      stageClassName='dmo-logo-motion'
      tag={stagger ? '<GtLogoGapTurn stagger />' : '<GtLogoGapTurn />'}
      controls={
        <>
          <Action onClick={() => setHome((n) => n + 1)} title='The still logo, and the lap from its start'>
            Home
          </Action>
          <Choice label='Order' options={ORDERS} value={order} onChange={setOrder} />
          <Choice label='Speed' options={SPEEDS} value={speed} onChange={setSpeed} />
          <Toggle label='Turn' pressed={turning} onChange={setTurning} />
        </>
      }
    >
      <div className='dmo-logo-motion-row' key={`${order}-${home}`}>
        <GtLogoGapTurn size={160} stagger={stagger} speed={Number(speed)} paused={!turning} label='Loading' />
        <GtLogoGapTurn size={32} stagger={stagger} speed={Number(speed)} paused={!turning} label='Loading' />
      </div>
    </Plate>
  );
}
