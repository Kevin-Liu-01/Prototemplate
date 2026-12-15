import { seoRoute } from '@/lib/seo/route';

import NotFoundView from './_views/NotFoundView';

const route = seoRoute({
  path: '/d/dashboard/missing',
  title: 'Page not found',
  section: 'Directions',
  kind: 'error',
  description: 'The address names no page of the General Translation dashboard redesign prototype.',
  notFound: true,
});

export const metadata = route.metadata;

/** The dashboard's 404 inside its shell: the copy on the left, an artifact picture on the right. */
export default function DashboardNotFound() {
  return <NotFoundView />;
}
