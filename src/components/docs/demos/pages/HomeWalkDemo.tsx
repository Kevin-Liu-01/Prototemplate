'use client';

import { useState } from 'react';

import { Shipped, Sites, WalkFeature } from '@/app/home/Walk';

import { Choice } from '../controls';
import Plate from '../Plate';

import '@/app/prototemplate.css';
import './pages.css';

type Part = 'walk' | 'shipped' | 'sites';

/**
 * The walk through the redesign, live in the article's own column: the
 * feature panel that opens the presentation and lists what the page shows
 * next, the site that shipped in its crop frame, and the three full sites,
 * each a seam between its home and its enterprise page.
 */
export default function HomeWalkDemo() {
  const [part, setPart] = useState<Part>('walk');
  return (
    <Plate
      tag={part === 'walk' ? '<WalkFeature />' : part === 'shipped' ? '<Shipped />' : '<Sites />'}
      label='The walk through the redesign'
      fit
      controls={
        <Choice
          label='Part'
          options={[
            { value: 'walk', label: 'Walk' },
            { value: 'shipped', label: 'Shipped' },
            { value: 'sites', label: 'Sites' },
          ]}
          value={part}
          onChange={setPart}
        />
      }
    >
      <div className='pt-root hmx-article'>
        <div className='pt-rail'>
          <div className='pt-post'>{part === 'walk' ? <WalkFeature /> : part === 'shipped' ? <Shipped /> : <Sites />}</div>
        </div>
      </div>
    </Plate>
  );
}
