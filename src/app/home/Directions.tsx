import Link from 'next/link';

import { ARCHIVE, archiveDate, archiveDesc, archiveShot } from '@/lib/archive';
import { DATED_STUDY_NOTE, directionPageHref } from '@/lib/directions';

import { EXPLORATIONS } from '../directions/sections';
import { FUNNEL } from './cells';

/**
 * Every direction that survived review, one row each with its capture,
 * then the archive of retired versions. A direction row carries data-gv-id,
 * so the viewer shell's read line marks it in the sidebar as it passes.
 */
export function Directions() {
  return (
    <>
      <section className='pt-sec pt-post-sec'>
        <h2>Every direction</h2>
        <p>
          {FUNNEL.built} directions got built and {FUNNEL.kept} survived review. Some are quiet evolutions of the
          earlier site, some are physics experiments with type. Each row opens the direction&rsquo;s own page, with its
          live prototype and its captures. {DATED_STUDY_NOTE}
        </p>
      </section>

      <div className='pt-rows pt-post-rows'>
        {EXPLORATIONS.map((direction) => (
          <Link className='pt-row' href={directionPageHref(direction.slug)} key={direction.slug} data-gv-id={direction.slug}>
            <span className='pt-row-label'>{direction.label}</span>
            <span className='pt-row-main'>
              <h3>{direction.name}</h3>
              <p>{direction.concept}</p>
            </span>
            <span aria-hidden='true' className='pt-row-shot'>
              <img alt='' className='is-light' loading='lazy' src={`/shots/light/${direction.slug}.jpg`} />
              <img alt='' className='is-dark' loading='lazy' src={`/shots/dark/${direction.slug}.jpg`} />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

/** The versions retired from the site, each opening its full-page capture. */
export function Archive() {
  if (ARCHIVE.length === 0) return null;
  return (
    <div data-previous-mark=''>
      <section className='pt-sec pt-post-sec' data-gv-anchor='archive'>
        <h2>Archive</h2>
        <p>
          The versions retired from the site. Each row opens its full-page capture, and the code stays in the repository
          history under the commit the capture names. The captures were taken before the logo, so they show the previous
          mark.
        </p>
      </section>

      <div className='gv-arows'>
        {ARCHIVE.map((entry) => (
          <Link className='gv-arow' key={entry.slug} href={`/archive/${entry.slug}`} prefetch={false}>
            <span className='gv-arow-date'>{archiveDate(entry)}</span>
            <span className='gv-arow-main'>
              <h3>{entry.name}</h3>
              <p>{archiveDesc(entry)}</p>
            </span>
            <span aria-hidden='true' className='gv-arow-shot'>
              <img alt='' loading='lazy' src={archiveShot(entry)} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
