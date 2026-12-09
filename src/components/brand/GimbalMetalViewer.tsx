'use client';

import { useState } from 'react';

import GimbalMetal from '@/components/brand/GimbalMetal';
import type { GimbalApproach, GimbalEnding, GimbalRings, GimbalState, GimbalStyle } from '@/components/brand/gimbal-metal';

import { Action, Choice, Toggle } from '@/components/docs/demos/controls';
import Plate from '@/components/docs/demos/Plate';

type Transition = 'settle' | 'turn' | 'sweep' | 'glyph' | 'trace' | 'dither';

/** each transition into the logo as the component's approach and ending */
const TRANSITIONS: Record<Transition, { label: string; approach: GimbalApproach; ending: Exclude<GimbalEnding, 'alternate'> }> = {
  settle: { label: 'Settle', approach: 'together', ending: 'none' },
  turn: { label: 'In turn', approach: 'turn', ending: 'none' },
  sweep: { label: 'Light sweep', approach: 'together', ending: 'sweep' },
  glyph: { label: 'Glyphs', approach: 'together', ending: 'glyph' },
  trace: { label: 'Trace', approach: 'together', ending: 'trace' },
  dither: { label: 'Dither', approach: 'together', ending: 'dither' },
};
const TRANSITION_OPTIONS = (Object.keys(TRANSITIONS) as Transition[]).map((value) => ({ value, label: TRANSITIONS[value].label }));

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

const SPEEDS = [
  { value: '0.5', label: '0.5×' },
  { value: '1', label: '1×' },
  { value: '2', label: '2×' },
  { value: '4', label: '4×' },
] as const;
type Speed = (typeof SPEEDS)[number]['value'];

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

const ENDING_SAYS: Record<string, string> = { sweep: 'light sweep', glyph: 'glyphs', trace: 'trace', dither: 'dither' };

/** the states in which it heads into the logo */
const TOWARD = new Set<GimbalState>(['approach', 'form', 'ending', 'flat']);

export type GimbalMetalViewerProps = {
  /** the style it opens in, and the one Home brings back */
  variant?: GimbalStyle;
};

/**
 * The gimbal viewer: GimbalMetal live on a plate with the controls that set every prop. Logo brings it into the logo through the transition chosen and back again, from whatever it is doing, and a click on the
 * gimbal does the same. Style, Transition, Rings, Ground and Speed set its props, and Turn stops the idle turn. Home brings back the
 * gimbal it opened with: every control at its first value and the rings turning from their first pose. `variant` sets the style it opens in.
 */
export default function GimbalMetalViewer({ variant: initial = 'metal' }: GimbalMetalViewerProps) {
  const [variant, setVariant] = useState<GimbalStyle>(initial);
  const [transition, setTransition] = useState<Transition>('sweep');
  const [rings, setRings] = useState<GimbalRings>('plain');
  const [ground, setGround] = useState<'auto' | 'dark' | 'light'>('auto');
  const [speed, setSpeed] = useState<Speed>('1');
  const [autoplay, setAutoplay] = useState(true);
  const [logo, setLogo] = useState(false);
  const [home, setHome] = useState(0);
  const [now, setNow] = useState<{ state: GimbalState; ending: string }>({ state: 'idle', ending: 'sweep' });
  const goHome = () => {
    setVariant(initial);
    setTransition('sweep');
    setRings('plain');
    setGround('auto');
    setSpeed('1');
    setAutoplay(true);
    setLogo(false);
    setNow({ state: 'idle', ending: 'sweep' });
    setHome((n) => n + 1);
  };
  const { approach, ending } = TRANSITIONS[transition];
  return (
    <Plate
      bare
      fit
      moves
      lazy
      label='The General Translation logo as a metal gimbal, drawn live: press Logo or click it to turn it into the logo and again to bring it back'
      tag={`<GimbalMetal variant='${variant}' approach='${approach}' ending='${ending}' rings='${rings}' />`}
      controls={
        <>
          <Action onClick={goHome} title='Every control back to its first value, the rings turning from their first pose'>
            Home
          </Action>
          <Toggle label='Logo' pressed={logo} onChange={setLogo} />
          <Choice label='Transition' options={TRANSITION_OPTIONS} value={transition} onChange={setTransition} />
          <Choice label='Style' options={STYLES} value={variant} onChange={setVariant} />
          <Choice label='Rings' options={RINGS} value={rings} onChange={setRings} />
          <Choice label='Ground' options={GROUNDS} value={ground} onChange={setGround} />
          <Choice label='Speed' options={SPEEDS} value={speed} onChange={setSpeed} />
          <Toggle label='Turn' pressed={autoplay} onChange={setAutoplay} />
          <p className='dmo-bar-status' aria-live='polite'>
            {SAYS[now.state]}
            {now.state === 'ending' || now.state === 'unending' ? `, ${ENDING_SAYS[now.ending] ?? now.ending}` : ''}
          </p>
        </>
      }
    >
      <GimbalMetal
        key={home}
        variant={variant}
        approach={approach}
        ending={ending}
        logo={logo}
        rings={rings}
        theme={ground}
        autoplay={autoplay}
        speed={Number(speed)}
        size={520}
        onStateChange={(state, e) => {
          setNow({ state, ending: e });
          setLogo(TOWARD.has(state));
        }}
      />
    </Plate>
  );
}
