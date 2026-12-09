'use client';

import { useState } from 'react';

import { Lock } from '@/components/viewer/Lock';

import { Toggle } from '../controls';
import Plate from '../Plate';

import './interactables.css';

/**
 * Lock, live: the glyph after a row's name at the name's cap height, and
 * beside a page title at half the title's size. Signed in shows the open
 * lock the shell draws once a visitor has signed in.
 */
export default function LockDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Plate
      fit
      tag={open ? '<Lock open />' : '<Lock />'}
      label='The lock glyph after a row name and beside a page title'
      controls={<Toggle label='Signed in' pressed={open} onChange={setOpen} />}
    >
      <div className='dmo-lock'>
        <span className='dmo-lock-title'>
          Sign-in
          <Lock open={open} title />
        </span>
        <span className='dmo-lock-row'>
          Onboarding
          <Lock open={open} />
        </span>
      </div>
    </Plate>
  );
}
