'use client';

import { useState } from 'react';

import { IndexPane } from '@/app/home/IndexPane';
import type { Law } from '@/app/home/laws';
import type { Place } from '@/app/home/places';
import { Group, LawRow, lawFigures, pageShot, PlaceRow } from '@/app/home/rows';
import { cn } from '@/lib/cn';

import { Choice } from '../controls';
import Plate from '../Plate';

import '@/app/home/home.css';
import '@/app/home/laws.css';
import './pages.css';

type Layout = 'wide' | 'narrow';

/**
 * The home page's index, live: real rows of the hub beside the pane that
 * shows the row pointed at, tabbed to or scrolled past the read line. Wide
 * holds the two columns at any plate width above a phone's; Narrow lets the
 * home's own container rule run, which drops the pane and gives each row
 * its cut and each law its figure.
 */
export default function HomeIndexDemo({ places, laws }: { places: readonly Place[]; laws: readonly Law[] }) {
  const [layout, setLayout] = useState<Layout>('wide');
  const first = places[0];
  if (!first) return null;
  return (
    <Plate
      tag='<IndexPane />'
      label='The home index beside its pane'
      fit
      controls={
        <Choice
          label='Layout'
          options={[
            { value: 'wide', label: 'Wide' },
            { value: 'narrow', label: 'Narrow' },
          ]}
          value={layout}
          onChange={setLayout}
        />
      }
    >
      <div className={cn('hm', 'hmx', layout === 'wide' && 'is-wide')}>
        <IndexPane key={layout} first={{ id: first.id, name: first.name, line: first.line, ...pageShot(first.id) }} figures={lawFigures(laws)}>
          <Group title='The identity'>
            {places.map((place) => (
              <PlaceRow key={place.id} place={place} />
            ))}
          </Group>
          <Group title='What building it taught'>
            {laws.map((law) => (
              <LawRow key={law.n} law={law} />
            ))}
          </Group>
        </IndexPane>
      </div>
    </Plate>
  );
}
