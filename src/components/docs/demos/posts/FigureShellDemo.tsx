'use client';

import { CODE, codeText, Ground, Panel, Source, stacked, Tokens } from '@/components/blog/figure/figure';
import type { CodeToken } from '@/components/blog/figure/figure';
import Picker from '@/components/blog/figure/Picker';
import useStepper from '@/components/blog/figure/useStepper';

import FigurePlate from './FigurePlate';

/** The figure's own palette variables, which Ground sets, so the demo writes no colors of its own. */
const KEY = 'var(--fig-accent-line)';
const TEXT = 'var(--fig-ink)';
const MUTED = 'var(--fig-muted)';

/** Two states of one file, as Shiki's tokens: the string as written, then the call that reads it from a dictionary. */
const STATES: { name: string; lines: CodeToken[][] }[] = [
  {
    name: 'Hard-coded',
    lines: [
      [{ text: 'export function ', color: MUTED }, { text: 'Hello', color: KEY }, { text: '() {', color: TEXT }],
      [{ text: '  return ', color: MUTED }, { text: '<h1>Hello, world</h1>', color: TEXT }, { text: ';', color: TEXT }],
      [{ text: '}', color: TEXT }],
    ],
  },
  {
    name: 'Translated',
    lines: [
      [{ text: 'export function ', color: MUTED }, { text: 'Hello', color: KEY }, { text: '() {', color: TEXT }],
      [{ text: '  return ', color: MUTED }, { text: '<h1><T>Hello, world</T></h1>', color: TEXT }, { text: ';', color: TEXT }],
      [{ text: '}', color: TEXT }],
    ],
  },
];

/**
 * The figure shell on its own: a two-state figure built from the parts every
 * post figure shares. Ground lays the dithered picture and the palette,
 * Picker and useStepper step the states on their own while the figure is in
 * view, stacked() keeps both states in one grid cell, Panel frames the code
 * with its copy button, and Source adds the strip under the ground.
 */
export default function FigureShellDemo() {
  const { index, go, rootProps } = useStepper(STATES.length, 2600);
  return (
    <FigurePlate tag='<Ground> · <Panel> · <Picker> · useStepper()' label='A two-state figure built from the shared figure shell'>
      <Ground
        {...rootProps}
        ground='/static/blogs/fluidvoice/grounds/u41.webp'
        label='A component before and after its string is wrapped for translation'
        testId='figure-shell'
        source={<Source label='Source' links={[{ href: 'https://generaltranslation.com/docs', text: 'generaltranslation.com/docs' }]} />}
      >
        <div className='grid gap-4'>
          <Picker items={STATES.map((s) => s.name)} index={index} onPick={go} label='State' testId='figure-shell-pick' />
          <Panel title='src/Hello.tsx' copy={codeText(STATES[index]?.lines ?? [])}>
            <div className='grid px-4 py-3'>
              {STATES.map((state, i) => (
                <div key={state.name} className={`whitespace-pre transition-opacity duration-300 [grid-area:1/1] ${CODE}`} style={stacked(i === index)}>
                  {state.lines.map((line, n) => (
                    <div key={n}>
                      <Tokens line={line} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </Ground>
    </FigurePlate>
  );
}
