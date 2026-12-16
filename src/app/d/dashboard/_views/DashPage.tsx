'use client';

import { locadexKeep, type Match } from '../_lib/routes';
import { useDashSearch } from '../_lib/search';
import { useMatch } from '../_lib/useMatch';
import { OrgConnectionsView, ProjectConnectionsView } from './ConnectionsView';
import { OrgContextView, ProjectContextView } from './ContextView';
import EnterpriseView from './EnterpriseView';
import HomeView from './HomeView';
import LocadexView from './LocadexView';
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
  if (scope.kind === 'home') return null;
  if (view.kind === 'locadex') {
    const reach = scope.kind === 'project' && !orgView ? { orgId: scope.orgId, projectId: scope.projectId } : { orgId: scope.orgId };
    return (
      <LocadexView
        reach={reach}
        keep={locadexKeep(scope, orgView)}
        orgView={orgView}
        page={view.page}
        id={view.id}
        message={message}
      />
    );
  }
  if (scope.kind === 'org') {
    if (view.kind === 'context') return <OrgContextView orgId={scope.orgId} />;
    if (view.kind === 'connections') return <OrgConnectionsView orgId={scope.orgId} />;
    return <ProjectsView orgId={scope.orgId} />;
  }
  const { orgId, projectId } = scope;
  if (view.kind === 'translations') return <TranslationsView projectId={projectId} tab={view.tab} branch={branch} />;
  if (view.kind === 'context') {
    return orgView ? <OrgContextView orgId={orgId} /> : <ProjectContextView orgId={orgId} projectId={projectId} />;
  }
  if (view.kind === 'connections') {
    return orgView ? <OrgConnectionsView orgId={orgId} /> : <ProjectConnectionsView projectId={projectId} />;
  }
  return <OverviewView projectId={projectId} />;
}

/** The page for the current address. The query is read on the client, so the prerendered page is Locadex's first org, the project's own view, an empty composer and the default branch. */
export default function DashPage() {
  const match = useMatch();
  const search = useDashSearch();
  return (
    <View
      match={match}
      search={{ orgView: search.get('scope') === 'org', message: search.get('message') ?? '', branch: search.get('branch') }}
    />
  );
}
