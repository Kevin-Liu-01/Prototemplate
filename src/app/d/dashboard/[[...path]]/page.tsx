import { notFound } from 'next/navigation';

import { seoRoute } from '@/lib/seo/route';

import { everyPath, matchRoute, type View } from '../_lib/routes';
import DashPage from '../_views/DashPage';

type PageProps = { params: Promise<{ path?: string[] }> };

const DESCRIPTIONS: Record<View['kind'], string> = {
  home: 'Version 1 of the General Translation dashboard redesign: every enterprise, organization and project in one switcher.',
  enterprise: 'An enterprise and the organizations it holds, in version 1 of the General Translation dashboard redesign.',
  projects: "An organization's projects, in version 1 of the General Translation dashboard redesign.",
  overview: "A project's locales, delivery and review settings, in version 1 of the General Translation dashboard redesign.",
  locadex: "Locadex for an organization: what to ask it, its agents, conversations and runs, in the dashboard redesign.",
  'project-locadex': "Locadex's agents, the ones a project runs on every change, and its runs, in the dashboard redesign.",
  translations: "A project's files on each branch and how far every locale has got, in the dashboard redesign.",
  context: 'Context groups, the glossaries and prompts an organization shares with its projects, in the dashboard redesign.',
  connections: 'The accounts and repositories an organization connects for its projects, in the dashboard redesign.',
  stub: 'A page the version 1 prototype of the General Translation dashboard redesign does not draw yet.',
};

/** Every address the fixture workspace answers; anything else is the 404. */
export function generateStaticParams() {
  return everyPath().map((path) => ({ path }));
}

function routeFor(segments: string[], kind: View['kind']) {
  return seoRoute({
    path: `/d/dashboard/${segments.join('/')}`,
    title: 'Dashboard v1',
    section: 'Directions',
    kind: 'direction',
    description: DESCRIPTIONS[kind],
  });
}

export async function generateMetadata({ params }: PageProps) {
  const segments = (await params).path ?? [];
  const match = matchRoute(segments);
  return routeFor(segments, match?.view.kind ?? 'stub').metadata;
}

/**
 * The dashboard redesign of gt-cloud's apps/dashboard-start as a static
 * prototype: one optional catch-all under BASE answers every address of
 * the fixture workspace, and the layout's shell reads the same address for
 * the sidebar. An address that names nothing throws to ../not-found.tsx,
 * which renders inside the shell with a real 404.
 */
export default async function DashboardPage({ params }: PageProps) {
  const segments = (await params).path ?? [];
  const match = matchRoute(segments);
  if (!match) notFound();
  return <DashPage match={match} />;
}

