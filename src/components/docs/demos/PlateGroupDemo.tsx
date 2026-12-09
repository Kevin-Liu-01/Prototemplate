'use client';

import { useState } from 'react';

import PlateGroup from '@/components/motion/PlateGroup';
import '@/components/motion/motion.css';

import Plate from './Plate';

const ROWS = ['Overview', 'Translations', 'Glossary', 'Automations', 'Settings'];
const TABS = ['General', 'API keys', 'Members', 'Billing'];

/**
 * PlateGroup, live, as the new dashboard uses it: the sidebar's rows share
 * one hover plate and one active plate (shape fill), and the page head's
 * tabs share one underline (shape underline). A click moves the active
 * plate; the hover plate follows the pointer between rows.
 */
export default function PlateGroupDemo() {
  const [row, setRow] = useState(ROWS[0] ?? '');
  const [tab, setTab] = useState(TABS[0] ?? '');
  return (
    <Plate fit moves tag="<PlateGroup activeKey={key} shape='fill' />" label='Rows that share one hover plate and one sliding active plate'>
      <div className='gt-motion dmo-plates'>
        <PlateGroup activeKey={row} className='dmo-plates-rows'>
          {ROWS.map((name) => (
            <button
              aria-current={name === row ? 'page' : undefined}
              className='gt-press dmo-plates-row'
              data-plate-key={name}
              key={name}
              type='button'
              onClick={() => setRow(name)}
            >
              {name}
            </button>
          ))}
        </PlateGroup>
        <PlateGroup activeKey={tab} shape='underline' className='dmo-plates-tabs'>
          {TABS.map((name) => (
            <button
              aria-current={name === tab ? 'page' : undefined}
              className='gt-press dmo-plates-tab'
              data-plate-key={name}
              key={name}
              type='button'
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </PlateGroup>
      </div>
    </Plate>
  );
}
