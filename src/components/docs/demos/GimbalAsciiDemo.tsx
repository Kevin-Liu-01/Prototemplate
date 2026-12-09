'use client';

import { useRef, useState } from 'react';

import GimbalAscii, { gimbalAsciiText } from '@/components/brand/GimbalAscii';
import { GIMBAL_ASCII } from '@/components/brand/GimbalAscii.frames';
import { useMountEffect } from '@/lib/use-mount-effect';

import { Action, Choice } from './controls';
import Plate from './Plate';

const MOTION = [
  { value: 'turning', label: 'Turning' },
  { value: 'still', label: 'Still' },
] as const;

/** the still with 256-color grays for a dark terminal, as public/ascii/gimbal-ansi.txt holds it */
function ansiText(): string {
  return gimbalAsciiText(0)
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
  text: { label: 'Copy Text', done: 'Text Copied', text: () => gimbalAsciiText(0).split('\n').map((row) => row.trimEnd()).join('\n') },
  ansi: { label: 'Copy ANSI', done: 'ANSI Copied', text: ansiText },
  command: { label: 'Copy Command', done: 'Command Copied', text: () => 'curl -sO https://www.prototemplate.com/ascii/gimbal.mjs && node gimbal.mjs --spin --color' },
} as const;

/** The gimbal in 20 lines at 440 pixels wide, turning or still, with the still to copy as plain text or with ANSI grays, and the command that turns it in a terminal. */
export default function GimbalAsciiDemo() {
  const [motion, setMotion] = useState<'turning' | 'still'>('turning');
  const [copied, setCopied] = useState<keyof typeof COPIES | null>(null);
  const timer = useRef(0);
  useMountEffect(() => () => window.clearTimeout(timer.current));

  const copy = async (key: keyof typeof COPIES) => {
    try {
      await navigator.clipboard.writeText(COPIES[key].text());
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
      label='The gimbal in 20 lines of text, its rings parted and turning'
      stageClassName='dmo-logo-motion'
      tag={motion === 'still' ? '<GimbalAscii turning={false} />' : '<GimbalAscii />'}
      controls={
        <>
          <Choice label='Motion' options={MOTION} value={motion} onChange={setMotion} />
          {(Object.keys(COPIES) as (keyof typeof COPIES)[]).map((key) => (
            <Action key={key} onClick={() => copy(key)}>
              <span aria-live='polite'>{copied === key ? COPIES[key].done : COPIES[key].label}</span>
            </Action>
          ))}
        </>
      }
    >
      <GimbalAscii key={motion} width={440} turning={motion === 'turning'} />
    </Plate>
  );
}
