import Link from 'next/link';

import PrismaticField from '@/components/shared/PrismaticField';
import { DATED_STUDY_NOTE, directionPageHref } from '@/lib/directions';

import { REFERENCE, SITES } from '../directions/sections';
import SiteCompare from '../SiteCompare';

/**
 * The walk through the redesign: the feature panel that opens the
 * presentation and lists what the page shows next, then what shipped, then
 * the three full sites, each a seam between its home and its enterprise
 * page. Server markup around two client parts, the field and the seam.
 */

/** What the walk covers, in the order the page shows it. */
export const WALK = [
  { n: '01', name: 'The presentation', note: 'the case, the principles, every prototype, the verdict' },
  { n: '02', name: 'What shipped', note: 'generaltranslation.com, rebuilt page for page' },
  { n: '03', name: 'The three sites', note: 'each home over its enterprise page' },
  { n: '04', name: 'The flagship, dissected', note: 'every section in four states' },
  { n: '05', name: 'What building it taught', note: 'the laws the build settled' },
  { n: '06', name: 'Every direction', note: 'what survived review, and the archive' },
] as const;

export function WalkFeature() {
  return (
    <section className='pt-sec pt-feature-sec'>
      <div className='pt-feature'>
        <PrismaticField className='pt-feature-field' preset='1' speed={0.4} params={{ exposureScale: 4600 }} offThread />
        <div>
          <h2>Walk the whole thing</h2>
          <p>
            The presentation walks the redesign from the case for it to the verdict. The rest of this page shows what
            came out: the shipped site, the three full sites, and the flagship taken apart section by section.
          </p>
          <Link className='pt-feature-cta' href='/present'>
            ▶ Open the presentation
          </Link>
        </div>
        <div className='pt-deck'>
          {WALK.map((row) => (
            <div className='pt-deck-row' key={row.n}>
              <b>
                {row.n} {row.name}
              </b>
              <span>{row.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SiteLinks({ slug }: { slug: string }) {
  return (
    <p className='pt-site-links'>
      <Link href={directionPageHref(slug)}>open the home</Link>
      <span aria-hidden> · </span>
      <Link href={`/d/${slug}/enterprise`}>open the enterprise page</Link>
    </p>
  );
}

/** The site that shipped, boxed in the opener's crop frame beside its copy. */
export function Shipped() {
  if (!REFERENCE) return null;
  return (
    <section className='pt-sec pt-post-sec pt-shipped' data-gv-id={REFERENCE.slug}>
      <div className='pt-shipped-copy'>
        <h2>What shipped</h2>
        <p>
          The three below are proposals. This is what came out of them: the site now live at generaltranslation.com,
          rebuilt here page for page so it can be read beside the directions that produced it. Most of it comes from
          Dossier, and the rest is what held up in a real codebase.
        </p>
      </div>

      <div className='pt-shipped-box'>
        <i className='pt-xline is-h is-top' />
        <i className='pt-xline is-h is-bot' />
        <i className='pt-xline is-v is-l' />
        <i className='pt-xline is-v is-r' />
        <h3>
          {REFERENCE.name}
          <span className='pt-site-flag'>generaltranslation.com</span>
        </h3>
        <p>{REFERENCE.signature}</p>
        <SiteCompare slug={REFERENCE.slug} name={REFERENCE.name} />
        <SiteLinks slug={REFERENCE.slug} />
      </div>
    </section>
  );
}

/** The three full sites: an intro with their captures fanned at its corner, then one column each. */
export function Sites() {
  return (
    <>
      <section className='pt-sec pt-post-sec pt-sites-intro'>
        <h2>The three sites</h2>
        <p>
          The three strongest ideas grew into complete sites: a home built on the toolchain system, each with its own
          take on the hero terminal, over an enterprise page built on the singularity gate. Dossier is the completed
          direction. Signal and Orbit keep their own heroes and carry the sections it retired. Drag the seam to sweep
          between each site&rsquo;s two faces. {DATED_STUDY_NOTE}
        </p>
        <p className='pt-site-links'>
          <Link href='/compare'>Compare any two, live →</Link>
        </p>
        <span aria-hidden className='pt-sites-fan'>
          {SITES.map((site, i) => (
            <span className='pt-sites-fan-shot' key={site.slug} style={{ '--i': i }}>
              <img alt='' className='is-light' draggable={false} loading='lazy' src={`/shots/light/${site.slug}.jpg`} />
              <img alt='' className='is-dark' draggable={false} loading='lazy' src={`/shots/dark/${site.slug}.jpg`} />
            </span>
          ))}
        </span>
      </section>

      <div className='pt-sites'>
        {SITES.map((site) => (
          <section className='pt-sec pt-site' key={site.slug} data-gv-id={site.slug}>
            <h3>
              {site.name}
              {site.slug === 'singularity-dossier' && <span className='pt-site-flag'>the completed direction</span>}
            </h3>
            <p>{site.signature}</p>
            <SiteCompare slug={site.slug} name={site.name} />
            <SiteLinks slug={site.slug} />
          </section>
        ))}
      </div>
    </>
  );
}
