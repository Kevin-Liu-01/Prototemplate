'use client';

import { useState } from 'react';

import { CELLS } from '@/app/home/cells';
import { FunnelFigure } from '@/app/home/FunnelFigure';

import { Choice } from '../controls';
import Plate from '../Plate';

import '@/app/home/home.css';
import '@/app/home/funnel.css';
import './pages.css';

type Dir = 'h' | 'v';

/**
 * The distillation, live: every direction built, drawn from its own capture
 * inside one corridor that narrows at each throat, the retired ones under
 * the hatch. Across is the drawing the home page's pane shows; Down is the
 * one that stands under the redesign's heading on a narrow stage.
 */
export default function FunnelDemo() {
  const [dir, setDir] = useState<Dir>('h');
  return (
    <Plate
      tag='<FunnelFigure />'
      label='Every direction, from the field to the site that shipped'
      fit
      controls={
        <Choice
          label='Direction'
          options={[
            { value: 'h', label: 'Across' },
            { value: 'v', label: 'Down' },
          ]}
          value={dir}
          onChange={setDir}
        />
      }
    >
      <div className='hm hmx'>
        <FunnelFigure cells={CELLS} dir={dir} />
      </div>
    </Plate>
  );
}
