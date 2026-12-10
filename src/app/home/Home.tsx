import { brandFontVariables } from '@/lib/brand-fonts';
import { cn } from '@/lib/cn';

import { AnatomyWall } from './AnatomyWall';
import { Archive, Directions } from './Directions';
import { HomeFoot } from './HomeFoot';
import { HomeHero } from './HomeHero';
import { IndexPane } from './IndexPane';
import { LAWS } from './laws';
import { Opener } from './Opener';
import type { Place } from './places';
import { MORE, PLACES } from './places';
import { Group, LawRow, lawFigures, pageShot, PlaceRow } from './rows';
import { Shipped, Sites, WalkFeature } from './Walk';

import '../prototemplate.css';
import './home.css';
import './funnel.css';
import './laws.css';

/**
 * The home page: one ruled 1170px column with a hairline rail at each edge,
 * its sections parted by hatch spacers. The nameplate, the opener with the
 * distillation, the index of the hub beside its pane, then the walk through
 * the redesign: the presentation, what shipped, the three sites, the
 * flagship dissected, the laws the build settled beside their figures,
 * every direction and the archive.
 */

const byId = (id: string): Place => {
  const place = [...PLACES, ...MORE].find((p) => p.id === id);
  if (!place) throw new Error(`no place ${id}`);
  return place;
};

const GROUPS = [
  { title: 'The identity', ids: ['brand', 'marks', 'deck'] },
  { title: 'How the work is done', ids: ['docs', 'handbook', 'components', 'skills'] },
  { title: 'What it made', ids: ['graphics', 'motion', 'blog', 'atlas', 'socials', 'transcreate', 'ideas'] },
] as const;

const Hatch = () => <div className='pt-hatch' aria-hidden='true' />;

export default function Home() {
  const first = byId('brand');

  return (
    <div className={cn('pt-root', brandFontVariables)}>
      <div className='pt-rail hm'>
        <HomeHero />
        <Hatch />

        <article className='pt-post'>
          <Opener />
          <Hatch />

          <section className='pt-sec hm-index'>
            <IndexPane first={{ id: first.id, name: first.name, line: first.line, ...pageShot(first.id) }} figures={null}>
              {GROUPS.map((group) => (
                <Group key={group.title} title={group.title}>
                  {group.ids.map((id) => (
                    <PlaceRow key={id} place={byId(id)} />
                  ))}
                </Group>
              ))}
            </IndexPane>
          </section>
          <Hatch />

          <WalkFeature />
          <Hatch />

          <Shipped />
          <Hatch />

          <Sites />
          <Hatch />

          <AnatomyWall />
          <Hatch />

          <section className='pt-sec hm-index'>
            <IndexPane first={{ id: `law-${LAWS[0]?.n ?? ''}`, name: '', line: '' }} figures={lawFigures(LAWS)}>
              <Group title='What building it taught'>
                {LAWS.map((law) => (
                  <LawRow key={law.n} law={law} />
                ))}
              </Group>
            </IndexPane>
          </section>
          <Hatch />

          <Directions />
          <Hatch />

          <Archive />
        </article>

        <HomeFoot />
      </div>
    </div>
  );
}
