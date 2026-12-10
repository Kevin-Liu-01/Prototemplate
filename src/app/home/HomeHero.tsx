import { brandFontVariables } from '@/lib/brand-fonts';
import { cn } from '@/lib/cn';

import PrototemplateHero from '../PrototemplateHero';

import '../prototemplate.css';

/**
 * The nameplate, unchanged: the hero component under its own .pt-root, so it
 * keeps the article token family and the two nameplate faces it was drawn
 * in. data-gv-top tells the gallery's read line that the top of the page
 * marks nothing in the sidebar.
 */
export function HomeHero({ className }: { className?: string }) {
  return (
    <section className={cn('pt-root', 'hm-hero', brandFontVariables, className)} data-gv-top=''>
      <PrototemplateHero />
    </section>
  );
}
