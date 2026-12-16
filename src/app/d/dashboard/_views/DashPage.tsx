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
import TranslationsView from './TranslationsView';

type Search = { orgView: boolean; message: string; branch: string | null };

function View({ match, search: { orgView, message, branch } }: { match: Match; search: Search }) {
  const { scope, view } = match;
  if (view.kind === 'home') return <HomeView />;
  if (view.kind === 'stub') return <StubView title={view.title} />;
  if (scope.kind === 'enterprise') return <EnterpriseView enterpriseId={scope.enterpriseId} />;
  if (scope.kind === 'org') {
    if (view.kind === 'locadex') {
      return (
        <OrgLocadexView
          orgId={scope.orgId}
          tab={view.tab}
          sessionId={view.sessionId}
          agentKey={view.agentKey}
          message={message}
        />
      );
    }
    if (view.kind === 'context') return <OrgContextView orgId={scope.orgId} />;
    if (view.kind === 'connections') return <OrgConnectionsView orgId={scope.orgId} />;
    return <ProjectsView orgId={scope.orgId} />;
  }
  if (scope.kind !== 'project') return null;
  const { orgId, projectId } = scope;
  if (view.kind === 'project-locadex') {
    return <ProjectLocadexView orgId={orgId} projectId={projectId} tab={view.tab} orgView={orgView} />;
  }
  if (view.kind === 'translations') return <TranslationsView projectId={projectId} tab={view.tab} branch={branch} />;
  if (view.kind === 'context') {
    return orgView ? <OrgContextView orgId={orgId} /> : <ProjectContextView orgId={orgId} projectId={projectId} />;
  }
  if (view.kind === 'connections') {
    return orgView ? <OrgConnectionsView orgId={orgId} /> : <ProjectConnectionsView projectId={projectId} />;
  }
  return <OverviewView projectId={projectId} />;
}

function WithSearch({ match }: { match: Match }) {
  const params = useSearchParams();
  return (
    <View
      match={match}
      search={{ orgView: params.get('scope') === 'org', message: params.get('message') ?? '', branch: params.get('branch') }}
    />
  );
}

/** The page for one address. `?scope=org`, `?message=` and `?branch=` are read on the client, so the prerendered page is the project's own view, an empty composer and the default branch. */
export default function DashPage({ match }: { match: Match }) {
  return (
    <Suspense fallback={<View match={match} search={{ orgView: false, message: '', branch: null }} />}>
      <WithSearch match={match} />
    </Suspense>
  );
}
