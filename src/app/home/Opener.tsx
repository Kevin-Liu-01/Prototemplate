import { CELLS, FUNNEL } from './cells';
import { FunnelFigure } from './FunnelFigure';

/**
 * The opener: what Prototemplate holds and where it came from, copy on the
 * left and the distillation on the right in a crop frame whose four rules
 * run out to the section's own edges and stop on the rails.
 */
export function Opener() {
  return (
    <section className='pt-sec pt-post-sec pt-opener' data-gv-top=''>
      <div className='pt-opener-copy'>
        <h1>Designing General Translation</h1>
        <p className='pt-post-byline'>
          <a href='https://www.kevinliu.studio' target='_blank' rel='noreferrer'>Kevin Liu</a> · since August 2026
        </p>
        <p>
          This site is the working file of General Translation&rsquo;s design: the logo and the brand, the marks, the
          deck, the films and graphics, and the skills and docs that record how each was made. Every page here is live.
        </p>
        <p>
          It began as a redesign of generaltranslation.com. Instead of one redesign, I built many, made them compete,
          and built the tooling to judge them, down to a pixel auditor that walks every rendered line on every page and
          fails a round on a single doubled rule. Three became full sites, and one shipped.
        </p>
        <p>
          The rules that judged the redesign now hold the rest. The same line law, typeface and dither draw the logo,
          the brand book, the deck and the films, and the skills and the handbook write each rule down so any agent can
          follow it in another project.
        </p>
      </div>

      <div
        className='pt-opener-fig'
        role='img'
        aria-label={`The distillation: ${FUNNEL.built} directions built, ${FUNNEL.retired} retired, ${FUNNEL.sites} full sites, one shipped.`}
      >
        <i className='pt-xline is-h is-top' />
        <i className='pt-xline is-h is-bot' />
        <i className='pt-xline is-v is-l' />
        <i className='pt-xline is-v is-r' />
        <FunnelFigure cells={CELLS} dir='v' />
      </div>
    </section>
  );
}
