import type { ReactNode } from 'react';

import type { Law } from './laws';
import type { Place } from './places';
import { PlaceLink } from './PlaceLink';
import { Shot } from './Shot';

/**
 * The index's rows and groups, shared by the home page and its docs plate.
 * A row carries what the pane needs as data attributes (IndexPane reads
 * them), so the rows stay server markup.
 */

/** The 1440x900 first fold of a hub page, in both themes. */
export const pageShot = (id: string) => ({ light: `/shots/pages/${id}-light.jpg`, dark: `/shots/pages/${id}-dark.jpg` });

export type RowProps = { pv: string; name: string; line: string; light?: string; dark?: string };

export const pvAttrs = ({ pv, name, line, light, dark }: RowProps) => ({
  'data-pv': pv,
  'data-pv-name': name,
  'data-pv-line': line,
  ...(light ? { 'data-pv-light': light, 'data-pv-dark': dark ?? light } : {}),
});

/** A section of the hub: its name, its line, its count, and its cut on a narrow stage. */
export function PlaceRow({ place }: { place: Place }) {
  return (
    <PlaceLink href={place.href} className='hm-row is-place'>
      <span className='hm-row-in' {...pvAttrs({ pv: place.id, name: place.name, line: place.line, ...pageShot(place.id) })}>
        <span className='hm-row-name'>{place.name}</span>
        <span className='hm-row-line'>{place.line}</span>
        <span className='hm-row-count'>{place.count ?? ''}</span>
        <Shot pair={place.thumb} className='hm-row-thumb' />
      </span>
    </PlaceLink>
  );
}

/** A law the build settled: its number, its head and line, and its figure inline on a narrow stage. */
export function LawRow({ law }: { law: Law }) {
  return (
    <div className='hm-row is-law' tabIndex={0}>
      <span className='hm-row-in' {...pvAttrs({ pv: `law-${law.n}`, name: '', line: '' })}>
        <span className='hm-row-n'>{law.n}</span>
        <span className='hm-law-text'>
          <b>{law.head}</b> {law.body}
        </span>
        <span className='hm-law-fig' aria-hidden='true'>
          {law.fig}
        </span>
      </span>
    </div>
  );
}

/** The figures a set of laws shows in the pane, one stacked box each. */
export function lawFigures(laws: readonly Law[]) {
  return laws.map((law) => (
    <div key={law.n} className='hm-fig' data-fig={`law-${law.n}`}>
      {law.fig}
    </div>
  ));
}

export function Group({ title, children, pv, lead }: { title: string; children: ReactNode; pv?: RowProps; lead?: ReactNode }) {
  return (
    <section className='hm-group'>
      <h2 {...(pv ? pvAttrs(pv) : {})}>{title}</h2>
      {lead}
      <div className='hm-rows'>{children}</div>
    </section>
  );
}
