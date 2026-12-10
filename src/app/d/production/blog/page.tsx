import { DirectionCorner } from '@/components/viewer/DirectionCorner';
import SmoothScroll from '@/components/shared/SmoothScroll';
import { seoRoute } from '@/lib/seo/route';

import ProdFooter from '../sections/ProdFooter';
import ProdNav from '../sections/ProdNav';

import BlogList from '../sections/BlogList';

import '../../toolchain/sections/logos-icons.css';
import '../../toolchain/styles.css';
import '../../_v0/v0-pages.css';
import '../sections/blog-index.css';

/* The live description, "News and notes from the field", runs 29
   characters; lint:seo wants 50 to 160, so the mirror names whose
   notes they are. */
const route = seoRoute({
  path: '/d/production/blog',
  title: 'Blog',
  section: 'Shipped',
  kind: 'mirror',
  description:
    'News and notes from the field, from the General Translation team.',
});

export const metadata = route.metadata;

/**
 * PRODUCTION · BLOG — the shipped blog index, not a direction.
 *
 * The real page is three sections deep and nothing more
 * (apps/landing/src/components/pages/blog/BlogPage.tsx → BlogList): a
 * terminus masthead whose two ticker canvases clack "news" through the
 * catalog's scripts while "General Translation Blog" lands on flap cells;
 * the changelog as a horizontal departures board carrying all 55 devlog
 * releases, newest first; and the essays deck (filter pills, a search
 * box and an RSS button), which leads with the newest post on a
 * two-column card and runs in date order (gt-cloud #6469 dropped
 * content's blog/order.json).
 *
 * CHROME. The shipped blog route wraps its content in the same site
 * Header and SiteFooterMount as the landing page, so this page mounts the
 * production final's reproductions of those, ProdNav and ProdFooter, rather
 * than the singularity TopNav/SiteFooter the proposal subpages use. The
 * root also carries `blog-root`, exactly as the real
 * app/[locale]/blog/layout.tsx does, because the blog sheet is scoped to
 * that class.
 */
export default function ProductionBlogPage() {
  return (
    <SmoothScroll>
      <div className='toolchain-root sgdh-root prod-root blog-root' id='top'>
        <ProdNav />

        <main className='tc-rail blog-index'>
          <BlogList />
          {/* the shipped page hangs its footer off the layout, in its own
              rail below main; this concept's other pages all close the
              rail with ProdFooter inside main, and the seam is identical */}
          <ProdFooter />
        </main>
      </div>
      <DirectionCorner slug='production' />
    </SmoothScroll>
  );
}
