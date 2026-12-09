'use client';

import { useRef, useState } from 'react';

import GimbalAscii, { type GimbalAsciiLap, gimbalAsciiText } from '@/components/brand/GimbalAscii';
import { GIMBAL_ASCII } from '@/components/brand/GimbalAscii.frames';
import { useMountEffect } from '@/lib/use-mount-effect';

import { Action, Choice } from './controls';
import Plate from './Plate';

const LAP = [
  { value: 'turn', label: 'Turn' },
  { value: 'logo', label: 'Logo' },
] as const;

const MOTION = [
  { value: 'turning', label: 'Turning' },
  { value: 'still', label: 'Still' },
] as const;

/** the lap's first frame with 256-color grays for a dark terminal, as public/ascii/gimbal-ansi.txt and gimbal-logo-ansi.txt hold it */
function ansiText(lap: GimbalAsciiLap): string {
  return gimbalAsciiText(0, lap)
    .split('\n')
    .map((row) => {
      let out = '';
      let last = -1;
      for (const ch of row.trimEnd()) {
        const k = GIMBAL_ASCII.ramp.indexOf(ch);
        if (k >= 0 && k !== last) out += `\x1b[38;5;${GIMBAL_ASCII.ansi[k]}m`;
        if (k >= 0) last = k;
        out += ch;
      }
      return out + (last >= 0 ? '\x1b[0m' : '');
    })
    .join('\n');
}

const COPIES = {
  text: {
    label: 'Copy Text',
    done: 'Text Copied',
    text: (lap: GimbalAsciiLap) =>
      gimbalAsciiText(0, lap)
        .split('\n')
        .map((row) => row.trimEnd())
        .join('\n'),
  },
  ansi: { label: 'Copy ANSI', done: 'ANSI Copied', text: ansiText },
  command: {
    label: 'Copy Command',
    done: 'Command Copied',
    text: (lap: GimbalAsciiLap) => `curl -sO https://www.prototemplate.com/ascii/gimbal.mjs && node gimbal.mjs ${lap === 'logo' ? '--logo' : '--spin'} --color`,
  },
} as const;

/**
 * The gimbal in 20 lines at 440 pixels wide in either lap, turning or still, with the lap's first frame to copy as plain text or with
 * ANSI grays, and the command that plays the lap in a terminal.
 */
export default function GimbalAsciiDemo() {
  const [lap, setLap] = useState<GimbalAsciiLap>('turn');
  const [motion, setMotion] = useState<'turning' | 'still'>('turning');
  const [copied, setCopied] = useState<keyof typeof COPIES | null>(null);
  const timer = useRef(0);
  useMountEffect(() => () => window.clearTimeout(timer.current));

  const copy = async (key: keyof typeof COPIES) => {
    try {
      await navigator.clipboard.writeText(COPIES[key].text(lap));
      setCopied(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  return (
    <Plate
      fit
      moves
      label={lap === 'logo' ? 'The gimbal in 20 lines of text, from the logo through a turn back to the logo' : 'The gimbal in 20 lines of text, its rings parted and turning'}
      stageClassName='dmo-logo-motion'
      tag={`<GimbalAscii${lap === 'logo' ? " lap='logo'" : ''}${motion === 'still' ? ' turning={false}' : ''} />`}
      controls={
        <>
          <Choice label='Lap' options={LAP} value={lap} onChange={setLap} />
          <Choice label='Motion' options={MOTION} value={motion} onChange={setMotion} />
          {(Object.keys(COPIES) as (keyof typeof COPIES)[]).map((key) => (
            <Action key={key} onClick={() => copy(key)}>
              <span aria-live='polite'>{copied === key ? COPIES[key].done : COPIES[key].label}</span>
            </Action>
          ))}
        </>
      }
    >
      <GimbalAscii key={`${lap}-${motion}`} width={440} lap={lap} turning={motion === 'turning'} />
    </Plate>
  );
}
