import { ARCHIVE, archiveDesc, archiveShot } from '@/lib/archive';
import { directionPageHref, directionShots } from '@/lib/directions';

import { EXPLORATIONS, REFERENCE, SITES } from '../directions/sections';
import { CELLS, FUNNEL } from './cells';
import { FunnelFigure } from './FunnelFigure';
import { HomeFoot } from './HomeFoot';
import { HomeHero } from './HomeHero';
import { IndexPane } from './IndexPane';
import { LAWS } from './laws';
import type { Place } from './places';
import { MORE, PLACES } from './places';
import { PlaceLink } from './PlaceLink';
import { Group, LawRow, lawFigures, pageShot, PlaceRow, pvAttrs } from './rows';

import './home.css';
import './funnel.css';
import './laws.css';

/**
 * The home page. The nameplate, then the whole site as one ruled index in
 * four groups, the identity, the knowledge, the output and the redesign,
 * with the laws last; a pane beside it shows the first fold of the row in
 * view or a law's figure. The redesign group's heading shows the
 * distillation figure in the pane, and on a narrow stage the figure stands
 * under the heading, drawn down the page.
 */

const byId = (id: string): Place => {
  const place = [...PLACES, ...MORE].find((p) => p.id === id);
  if (!place) throw new Error(`no place ${id}`);
  return place;
};

export default function Home() {
  const first = byId('brand');
  const figures = (
    <>
      {lawFigures(LAWS)}
      <div className='hm-fig' data-fig='funnel'>
        <FunnelFigure cells={CELLS} dir='h' className='hm-funnel' />
      </div>
    </>
  );

  return (
    <div className='hm'>
      <HomeHero />

      <IndexPane first={{ id: first.id, name: first.name, line: first.line, ...pageShot(first.id) }} figures={figures}>
        <p className='hm-say'>Prototemplate is Kevin Liu&rsquo;s hub for General Translation design work, and the record of how it is done.</p>

        <Group title='The identity'>
          {['brand', 'marks', 'deck'].map((id) => (
            <PlaceRow key={id} place={byId(id)} />
          ))}
        </Group>

        <Group title='How the work is done'>
          {['docs', 'handbook', 'components', 'skills'].map((id) => (
            <PlaceRow key={id} place={byId(id)} />
          ))}
        </Group>

        <Group title='What it made'>
          {['graphics', 'motion', 'blog', 'atlas', 'socials', 'transcreate', 'ideas'].map((id) => (
            <PlaceRow key={id} place={byId(id)} />
          ))}
        </Group>

        <Group
          title='The redesign'
          pv={{ pv: 'funnel', name: `${FUNNEL.built} directions built`, line: `${FUNNEL.retired} retired, ${FUNNEL.sites} full sites, one shipped.` }}
          lead={<FunnelFigure cells={CELLS} dir='v' className='hm-funnel-inline' />}
        >
          {REFERENCE ? (
            <PlaceLink href={directionPageHref(REFERENCE.slug)} className='hm-row is-dir'>
              <span className='hm-row-in' data-gv-id={REFERENCE.slug} {...pvAttrs({ pv: REFERENCE.slug, name: 'Shipped', line: 'The site live at generaltranslation.com, rebuilt here page for page.', ...pageShot('production') })}>
                <span className='hm-row-n' />
                <span className='hm-row-name'>Shipped</span>
                <span className='hm-row-count'>generaltranslation.com</span>
              </span>
            </PlaceLink>
          ) : null}
          {[...SITES, ...EXPLORATIONS].map((d) => (
            <PlaceLink key={d.slug} href={directionPageHref(d.slug)} className='hm-row is-dir'>
              <span className='hm-row-in' data-gv-id={d.slug} {...pvAttrs({ pv: d.slug, name: d.name, line: d.signature, ...directionShots(d.slug) })}>
                <span className='hm-row-n'>{d.label}</span>
                <span className='hm-row-name'>{d.name}</span>
                <span className='hm-row-count'>{d.site ? 'Full site' : ''}</span>
              </span>
            </PlaceLink>
          ))}
          {['present', 'compare'].map((id) => {
            const place = byId(id);
            return (
              <PlaceLink key={id} href={place.href} className='hm-row is-dir'>
                <span className='hm-row-in' {...pvAttrs({ pv: id, name: place.name, line: place.line, ...pageShot(id) })}>
                  <span className='hm-row-n' />
                  <span className='hm-row-name'>{place.name}</span>
                  <span className='hm-row-count' />
                </span>
              </PlaceLink>
            );
          })}
          <details className='hm-archive' data-gv-anchor='archive' data-previous-mark=''>
            <summary className='hm-row is-dir'>
              <span className='hm-row-in'>
                <span className='hm-row-n' />
                <span className='hm-row-name'>Archive</span>
                <span className='hm-row-count'>{ARCHIVE.length} retired, captured before the logo</span>
              </span>
            </summary>
            {ARCHIVE.map((entry) => (
              <PlaceLink key={entry.slug} href={`/archive/${entry.slug}`} className='hm-row is-dir'>
                <span className='hm-row-in' {...pvAttrs({ pv: entry.slug, name: entry.name, line: archiveDesc(entry), light: archiveShot(entry) })}>
                  <span className='hm-row-n' />
                  <span className='hm-row-name'>{entry.name}</span>
                  <span className='hm-row-count' />
                </span>
              </PlaceLink>
            ))}
          </details>
        </Group>

        <Group title='What building it taught'>
          {LAWS.map((law) => (
            <LawRow key={law.n} law={law} />
          ))}
        </Group>
      </IndexPane>

      <HomeFoot />
    </div>
  );
}
