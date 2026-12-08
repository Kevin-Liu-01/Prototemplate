'use client';

import { useState } from 'react';

import GtLogoAscii from '@/components/brand/GtLogoAscii';

import { Choice } from './controls';
import Plate from './Plate';

const PALETTES = [
  { value: 'ink', label: 'Ink' },
  { value: 'image', label: 'Image' },
] as const;

/** The ASCII loader at 360 pixels wide; Palette sets its glyphs in the text color or in the reference's blues on its own ground. */
export default function GtLogoAsciiDemo() {
  const [palette, setPalette] = useState<'ink' | 'image'>('ink');
  return (
    <Plate
      fit
      moves
      label='The ASCII loader, the logo turned on its sphere in a monospace grid'
      stageClassName='dmo-logo-motion'
      tag={`<GtLogoAscii palette='${palette}' />`}
      controls={<Choice label='Palette' options={PALETTES} value={palette} onChange={setPalette} />}
    >
      <GtLogoAscii width={360} palette={palette} label='Loading' />
    </Plate>
  );
}
