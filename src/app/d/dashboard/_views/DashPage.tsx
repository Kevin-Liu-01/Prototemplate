'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import type { Match } from '../_lib/routes';
import { OrgConnectionsView, ProjectConnectionsView } from './ConnectionsView';
import { OrgContextView, ProjectContextView } from './ContextView';
import EnterpriseView from './EnterpriseView';
import HomeView from './HomeView';
import { OrgLocadexView, ProjectLocadexView } from './LocadexView';
import OverviewView from './OverviewView';
import ProjectsView from './ProjectsView';
import StubView from './StubView';

function View({ match, orgView, message }: { match: Match; orgView: boolean; message: string }) {
  const { scope, view } = match;
  if (view.kind === 'home') return <HomeView />;
  if (view.kind === 'stub') return <StubView title={view.title} />;
  if (scope.kind === 'enterprise') return <EnterpriseView enterpriseId={scope.enterpriseId} />;
  if (scope.kind === 'org') {
    if (view.kind === 'locadex') return <OrgLocadexView orgId={scope.orgId} tab={view.tab} message={message} />;
    if (view.kind === 'context') return <OrgContextView orgId={scope.orgId} />;
    if (view.kind === 'connections') return <OrgConnectionsView orgId={scope.orgId} />;
    return <ProjectsView orgId={scope.orgId} />;
  }
  if (scope.kind !== 'project') return null;
  const { orgId, projectId } = scope;
  if (view.kind === 'project-locadex') {
    return <ProjectLocadexView orgId={orgId} projectId={projectId} tab={view.tab} orgView={orgView} />;
  }
  if (view.kind === 'context') {
    return orgView ? <OrgContextView orgId={orgId} inProject /> : <ProjectContextView orgId={orgId} projectId={projectId} />;
  }
  if (view.kind === 'connections') {
    return orgView ? <OrgConnectionsView orgId={orgId} inProject /> : <ProjectConnectionsView projectId={projectId} />;
  }
  return <OverviewView projectId={projectId} />;
}

function WithSearch({ match }: { match: Match }) {
  const params = useSearchParams();
  return <View match={match} orgView={params.get('scope') === 'org'} message={params.get('message') ?? ''} />;
}

/** The page for one address. `?scope=org` and `?message=` are read on the client, so the prerendered page is the project's own view with an empty composer. */
export default function DashPage({ match }: { match: Match }) {
  return (
    <Suspense fallback={<View match={match} orgView={false} message='' />}>
      <WithSearch match={match} />
    </Suspense>
  );
}
