import PrototemplateHero from '../PrototemplateHero';

/**
 * The nameplate, unchanged, as the column's first section. The page root
 * carries .pt-root and the two nameplate faces it was drawn in.
 * data-gv-top tells the gallery's read line that the top of the page marks
 * nothing in the sidebar.
 */
export function HomeHero() {
  return (
    <section className='pt-sec' data-gv-top=''>
      <PrototemplateHero />
    </section>
  );
}
