import JsonLd from '@/lib/seo/JsonLd';
import { seoRoute } from '@/lib/seo/route';

import GalleryViewer from './GalleryViewer';
import Home from './home/Home';

const route = seoRoute({
  path: '/',
  title: 'Prototemplate',
  kind: 'page',
  description:
    "Prototemplate is Kevin Liu's hub and working wiki for General Translation: the design lab, the brand book, the deck, the handbook, the skills and the docs.",
  source: '',
});

export const metadata = route.metadata;

/**
 * The home page: a server page that mounts the viewer shell (GalleryViewer,
 * a client component) around the article. The article is server markup
 * passed in as a node, so its lists and figures ship no client code beyond
 * the index pane and the funnel's link handler.
 */
export default function IndexPage() {
  return (
    <>
      <JsonLd nodes={route.jsonLd} />
      <GalleryViewer article={<Home />} />
    </>
  );
}
