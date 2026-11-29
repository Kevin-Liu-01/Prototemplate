'use client';

import { useState } from 'react';

import GimbalMetal from '@/components/brand/GimbalMetal';
import type { GimbalEnding, GimbalRings, GimbalState, GimbalStyle } from '@/components/brand/gimbal-metal';

import { Choice, Toggle } from './controls';
import Plate from './Plate';

const ENDINGS = [
  { value: 'alternate', label: 'Alternate' },
  { value: 'sweep', label: 'Light sweep' },
  { value: 'glyph', label: 'Glyphs' },
  { value: 'none', label: 'None' },
] as const;

const STYLES = [
  { value: 'metal', label: 'Metal' },
  { value: 'line', label: 'Line' },
  { value: 'ascii', label: 'Dots' },
  { value: 'chars', label: 'ASCII' },
] as const;

const RINGS = [
  { value: 'plain', label: 'Plain' },
  { value: 'full', label: 'Full' },
] as const;

const GROUNDS = [
  { value: 'auto', label: 'Page' },
  { value: 'dark', label: 'Ink' },
  { value: 'light', label: 'Paper' },
] as const;

const SAYS: Record<GimbalState, string> = {
  idle: 'Turning',
  approach: 'Settling into the logo',
  form: 'Settling into the logo',
  ending: 'Turning flat',
  flat: 'The logo',
  unending: 'Turning back to metal',
  unform: 'Turning back to metal',
  depart: 'Parting',
};

/**
 * The gimbal live: a click or a tap runs it into the logo through the ending chosen, and another click runs it back. Style, Ending, Rings
 * and Ground set its props, and Turn stops the idle turn. `variant` sets the style it opens in.
 */
export default function GimbalMetalDemo({ variant: initial = 'metal' }: { variant?: GimbalStyle }) {
  const [variant, setVariant] = useState<GimbalStyle>(initial);
  const [ending, setEnding] = useState<GimbalEnding>('alternate');
  const [rings, setRings] = useState<GimbalRings>('plain');
  const [ground, setGround] = useState<'auto' | 'dark' | 'light'>('auto');
  const [autoplay, setAutoplay] = useState(true);
  const [now, setNow] = useState<{ state: GimbalState; ending: string }>({ state: 'idle', ending: 'sweep' });
  return (
    <Plate
      bare
      fit
      moves
      lazy
      label='The General Translation logo as a metal gimbal, drawn live: click it to turn it into the logo and again to bring it back'
      tag={`<GimbalMetal variant='${variant}' ending='${ending}' rings='${rings}' />`}
      controls={
        <>
          <Choice label='Style' options={STYLES} value={variant} onChange={setVariant} />
          <Choice label='Ending' options={ENDINGS} value={ending} onChange={setEnding} />
          <Choice label='Rings' options={RINGS} value={rings} onChange={setRings} />
          <Choice label='Ground' options={GROUNDS} value={ground} onChange={setGround} />
          <Toggle label='Turn' pressed={autoplay} onChange={setAutoplay} />
          <p className='dmo-bar-status' aria-live='polite'>
            {SAYS[now.state]}
            {now.state === 'ending' || now.state === 'unending' ? (now.ending === 'glyph' ? ', glyphs' : ', light sweep') : ''}
          </p>
        </>
      }
    >
      <GimbalMetal variant={variant} ending={ending} rings={rings} theme={ground} autoplay={autoplay} size={520} onStateChange={(state, e) => setNow({ state, ending: e })} />
    </Plate>
  );
}
