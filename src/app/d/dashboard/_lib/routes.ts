import { CONVERSATIONS, LOCADEX_SKILLS } from './fixtures';
import { WORKSPACE, type Workspace, type WorkspaceOrg } from './workspace';

/**
 * The prototype's routes, scopes and sidebar pages: apps/dashboard-start's
 * lib/navigation.ts, lib/hierarchy.ts and lib/scope.ts with TanStack
 * Router's link options turned into plain hrefs under BASE. One optional
 * catch-all page renders every address; matchRoute reads it.
 */
export const BASE = '/d/dashboard';

export type Scope =
  | { kind: 'home' }
  | { kind: 'enterprise'; enterpriseId: string }
  | { kind: 'org'; orgId: string }
  | { kind: 'project'; orgId: string; projectId: string };

export type PageIcon =
  | 'organizations'
  | 'members'
  | 'billing'
  | 'settings'
  | 'projects'
  | 'locadex'
  | 'context'
  | 'connections'
  | 'developers'
  | 'overview'
  | 'translate'
  | 'translations'
  | 'reviews';

export type Page = {
  key: string;
  label: string;
  icon: PageIcon;
  href: string;
  /** Shared: the org owns it and every project uses it. Manage: the org's own administration. */
  group?: 'shared' | 'manage';
};

export function enterprisePages(enterpriseId: string): Page[] {
  const base = `${BASE}/enterprise/${enterpriseId}`;
  return [
    { key: 'organizations', label: 'Organizations', icon: 'organizations', href: base },
    { key: 'members', label: 'Members', icon: 'members', href: `${base}/members` },
    { key: 'billing', label: 'Billing', icon: 'billing', href: `${base}/billing` },
    { key: 'settings', label: 'Settings', icon: 'settings', href: `${base}/settings` },
  ];
}

export function orgPages(orgId: string): Page[] {
  const base = `${BASE}/org/${orgId}`;
  return [
    { key: 'projects', label: 'Projects', icon: 'projects', href: base },
    { key: 'locadex', label: 'Locadex', icon: 'locadex', href: `${base}/locadex`, group: 'shared' },
    { key: 'context', label: 'Context', icon: 'context', href: `${base}/context`, group: 'shared' },
    { key: 'connections', label: 'Connections', icon: 'connections', href: `${base}/connections`, group: 'shared' },
    { key: 'developers', label: 'Developers', icon: 'developers', href: `${base}/api-keys`, group: 'manage' },
    { key: 'billing', label: 'Billing', icon: 'billing', href: `${base}/billing`, group: 'manage' },
    { key: 'members', label: 'Members', icon: 'members', href: `${base}/members`, group: 'manage' },
    { key: 'settings', label: 'Settings', icon: 'settings', href: `${base}/settings`, group: 'manage' },
  ];
}

export function projectPages(projectId: string): Page[] {
  const base = `${BASE}/project/${projectId}`;
  return [
    { key: 'overview', label: 'Overview', icon: 'overview', href: base },
    { key: 'translate', label: 'Translate', icon: 'translate', href: `${base}/translate` },
    { key: 'translations', label: 'Translations', icon: 'translations', href: `${base}/translations` },
    { key: 'reviews', label: 'Reviews', icon: 'reviews', href: `${base}/reviews` },
    { key: 'settings', label: 'Settings', icon: 'settings', href: `${base}/settings` },
    { key: 'automations', label: 'Locadex', icon: 'locadex', href: `${base}/automations`, group: 'shared' },
    { key: 'context', label: 'Context', icon: 'context', href: `${base}/context`, group: 'shared' },
    { key: 'integrations', label: 'Connections', icon: 'connections', href: `${base}/integrations`, group: 'shared' },
  ];
}

export function scopePages(scope: Scope): Page[] {
  if (scope.kind === 'org') return orgPages(scope.orgId);
  if (scope.kind === 'project') return projectPages(scope.projectId);
  if (scope.kind === 'enterprise') return enterprisePages(scope.enterpriseId);
  return [];
}

/** What one address shows: the scope it sits in, the sidebar row it lights, and the view the page renders. */
export type View =
  | { kind: 'home' }
  | { kind: 'enterprise' }
  | { kind: 'projects' }
  | { kind: 'overview' }
  | { kind: 'locadex'; tab: 'chat' | 'runs' | 'secrets'; sessionId: string | null; agentKey: string | null }
  | { kind: 'project-locadex'; tab: 'agents' | 'runs' }
  | { kind: 'translations'; tab: 'files' | 'delivery' }
  | { kind: 'context' }
  | { kind: 'connections' }
  | { kind: 'stub'; title: string };

export type Match = { scope: Scope; activeKey: string | null; view: View };

const LOCADEX_TABS = ['runs', 'secrets'] as const;

function stubOf(pages: Page[], key: string): Match['view'] {
  return { kind: 'stub', title: pages.find((page) => page.key === key)?.label ?? '' };
}

function matchEnterprise(id: string, rest: string[], workspace: Workspace): Match | null {
  if (!workspace.enterprises.some((enterprise) => enterprise.id === id)) return null;
  const scope: Scope = { kind: 'enterprise', enterpriseId: id };
  const [head, ...more] = rest;
  if (head === undefined) return { scope, activeKey: 'organizations', view: { kind: 'enterprise' } };
  if (more.length > 0 || !['members', 'billing', 'settings'].includes(head)) return null;
  return { scope, activeKey: head, view: stubOf(enterprisePages(id), head) };
}

const ORG_STUBS: Record<string, string> = {
  'api-keys': 'developers',
  billing: 'billing',
  members: 'members',
  settings: 'settings',
};

function matchOrg(id: string, rest: string[], workspace: Workspace): Match | null {
  if (!workspace.orgs.some((org) => org.id === id)) return null;
  const scope: Scope = { kind: 'org', orgId: id };
  const [head, tab, ...more] = rest;
  if (head === undefined) return { scope, activeKey: 'projects', view: { kind: 'projects' } };
  if (head === 'locadex' && (tab === 'sessions' || tab === 'agents')) {
    const [key, ...after] = more;
    const known =
      tab === 'sessions'
        ? CONVERSATIONS.some((chat) => chat.id === key && chat.orgId === id)
        : LOCADEX_SKILLS.some((skill) => skill.key === key);
    if (!known || !key || after.length > 0) return null;
    const view: View = { kind: 'locadex', tab: 'chat', sessionId: null, agentKey: null };
    return { scope, activeKey: 'locadex', view: tab === 'sessions' ? { ...view, sessionId: key } : { ...view, agentKey: key } };
  }
  if (head === 'locadex' && more.length === 0) {
    const chosen = tab === undefined ? 'chat' : LOCADEX_TABS.find((candidate) => candidate === tab);
    return chosen
      ? { scope, activeKey: 'locadex', view: { kind: 'locadex', tab: chosen, sessionId: null, agentKey: null } }
      : null;
  }
  if (tab !== undefined) return null;
  if (head === 'context') return { scope, activeKey: 'context', view: { kind: 'context' } };
  if (head === 'connections') return { scope, activeKey: 'connections', view: { kind: 'connections' } };
  const key = ORG_STUBS[head];
  return key ? { scope, activeKey: key, view: stubOf(orgPages(id), key) } : null;
}

function matchProject(id: string, rest: string[], workspace: Workspace): Match | null {
  const project = workspace.projects.find((candidate) => candidate.id === id);
  if (!project) return null;
  const scope: Scope = { kind: 'project', orgId: project.orgId, projectId: id };
  const [head, tab, ...more] = rest;
  if (head === undefined) return { scope, activeKey: 'overview', view: { kind: 'overview' } };
  if (head === 'automations' && more.length === 0 && (tab === undefined || tab === 'runs')) {
    return {
      scope,
      activeKey: 'automations',
      view: { kind: 'project-locadex', tab: tab === 'runs' ? 'runs' : 'agents' },
    };
  }
  if (head === 'translations' && more.length === 0 && (tab === undefined || tab === 'delivery')) {
    return { scope, activeKey: 'translations', view: { kind: 'translations', tab: tab ?? 'files' } };
  }
  if (tab !== undefined) return null;
  if (head === 'context') return { scope, activeKey: 'context', view: { kind: 'context' } };
  if (head === 'integrations') return { scope, activeKey: 'integrations', view: { kind: 'connections' } };
  if (['translate', 'reviews', 'settings'].includes(head)) {
    return { scope, activeKey: head, view: stubOf(projectPages(id), head) };
  }
  return null;
}

/** The match for the segments after BASE, or null for an address that names nothing: the 404. */
export function matchRoute(segments: readonly string[], workspace: Workspace = WORKSPACE): Match | null {
  const [kind, id, ...rest] = segments;
  if (kind === undefined) return { scope: { kind: 'home' }, activeKey: null, view: { kind: 'home' } };
  if (id === undefined) return null;
  if (kind === 'enterprise') return matchEnterprise(id, rest, workspace);
  if (kind === 'org') return matchOrg(id, rest, workspace);
  if (kind === 'project') return matchProject(id, rest, workspace);
  return null;
}

/** The scope a pathname sits in, for the shell: a 404 inside an org keeps that org's sidebar. */
export function scopeOf(pathname: string, workspace: Workspace = WORKSPACE): Match {
  const segments = segmentsOf(pathname);
  const match = matchRoute(segments, workspace);
  if (match) return match;
  for (let length = segments.length - 1; length >= 2; length -= 1) {
    const parent = matchRoute(segments.slice(0, length), workspace);
    if (parent) return { scope: parent.scope, activeKey: null, view: parent.view };
  }
  return { scope: { kind: 'home' }, activeKey: null, view: { kind: 'home' } };
}

export function segmentsOf(pathname: string): string[] {
  const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return rest.split('/').filter(Boolean).map(decodeURIComponent);
}

/** Every address the prototype answers, as segments after BASE, for generateStaticParams. */
export function everyPath(workspace: Workspace = WORKSPACE): string[][] {
  const paths: string[][] = [[]];
  for (const enterprise of workspace.enterprises) {
    paths.push(['enterprise', enterprise.id]);
    for (const page of ['members', 'billing', 'settings']) paths.push(['enterprise', enterprise.id, page]);
  }
  for (const org of workspace.orgs) {
    paths.push(['org', org.id], ['org', org.id, 'context'], ['org', org.id, 'connections']);
    paths.push(['org', org.id, 'locadex']);
    for (const tab of LOCADEX_TABS) paths.push(['org', org.id, 'locadex', tab]);
    for (const chat of CONVERSATIONS) if (chat.orgId === org.id) paths.push(['org', org.id, 'locadex', 'sessions', chat.id]);
    for (const skill of LOCADEX_SKILLS) paths.push(['org', org.id, 'locadex', 'agents', skill.key]);
    for (const page of Object.keys(ORG_STUBS)) paths.push(['org', org.id, page]);
  }
  for (const project of workspace.projects) {
    const base = ['project', project.id];
    paths.push(base, [...base, 'automations'], [...base, 'automations', 'runs'], [...base, 'context']);
    paths.push([...base, 'integrations'], [...base, 'translations'], [...base, 'translations', 'delivery']);
    for (const page of ['translate', 'reviews', 'settings']) paths.push([...base, page]);
  }
  return paths;
}

export type Level = { kind: 'enterprise' | 'org' | 'project'; id: string; name: string };

/** Where a scope sits, outermost first: the org's enterprise, the org, then the project. */
export function scopeChain(scope: Scope, workspace: Workspace = WORKSPACE): Level[] {
  if (scope.kind === 'home') return [];
  if (scope.kind === 'enterprise') {
    const enterprise = workspace.enterprises.find((candidate) => candidate.id === scope.enterpriseId);
    return enterprise ? [{ kind: 'enterprise', id: enterprise.id, name: enterprise.name }] : [];
  }
  const org = workspace.orgs.find((candidate) => candidate.id === scope.orgId);
  if (!org) return [];
  const enterprise = workspace.enterprises.find((candidate) => candidate.id === org.enterpriseId);
  const project =
    scope.kind === 'project' ? workspace.projects.find((candidate) => candidate.id === scope.projectId) : undefined;
  return [
    ...(enterprise ? [{ kind: 'enterprise' as const, id: enterprise.id, name: enterprise.name }] : []),
    { kind: 'org', id: org.id, name: org.name },
    ...(project ? [{ kind: 'project' as const, id: project.id, name: project.name }] : []),
  ];
}

export function levelHref(level: Pick<Level, 'kind' | 'id'>): string {
  return `${BASE}/${level.kind}/${level.id}`;
}

export type OrgGroup = { enterprise: { id: string; name: string } | null; orgs: WorkspaceOrg[] };

/** Orgs under the enterprise that holds them, enterprises first, then the orgs that stand alone. */
export function groupOrgs(workspace: Workspace = WORKSPACE): OrgGroup[] {
  const groups: OrgGroup[] = workspace.enterprises
    .map((enterprise) => ({
      enterprise: { id: enterprise.id, name: enterprise.name },
      orgs: workspace.orgs.filter((org) => org.enterpriseId === enterprise.id),
    }))
    .filter((group) => group.orgs.length > 0);
  const held = new Set(groups.flatMap((group) => group.orgs.map((org) => org.id)));
  const standalone = workspace.orgs.filter((org) => !held.has(org.id));
  return standalone.length > 0 ? [...groups, { enterprise: null, orgs: standalone }] : groups;
}

/** Locadex's chat, its conversations and its agents' pages, where the composer is on the page and the ask bar is hidden. */
export function isChat(view: View): boolean {
  return view.kind === 'locadex' && view.tab === 'chat';
}

/** A Locadex agent's page. */
export function agentHref(orgId: string, key: string): string {
  return `${BASE}/org/${orgId}/locadex/agents/${key}`;
}

/** A Locadex conversation's page. */
export function sessionHref(orgId: string, sessionId: string): string {
  return `${BASE}/org/${orgId}/locadex/sessions/${sessionId}`;
}

/** The org's Locadex page, with `message` written into its composer. */
export function locadexHref(orgId: string, message = ''): string {
  const text = message.trim();
  return `${BASE}/org/${orgId}/locadex${text ? `?message=${encodeURIComponent(text)}` : ''}`;
}

/** The org Locadex answers for in this scope: the scope's own org, or the first. */
export function locadexOrgOf(scope: Scope, workspace: Workspace = WORKSPACE): string {
  if (scope.kind === 'org' || scope.kind === 'project') return scope.orgId;
  return workspace.orgs[0]?.id ?? '';
}

export type DockEntry = { key: string; title: string; href: string };

const MAX_PER_GROUP = 6;

/** What the ask bar finds for the typed words: the scope's pages, then projects, orgs and enterprises. */
export function dockEntries(scope: Scope, query: string, workspace: Workspace = WORKSPACE): DockEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const orgNames = new Map(workspace.orgs.map((org) => [org.id, org.name]));
  const matches = (haystack: string) => words.every((word) => haystack.toLowerCase().includes(word));
  const groups: { entry: DockEntry; terms: string }[][] = [
    scopePages(scope).map((page) => ({ entry: { key: `page:${page.key}`, title: page.label, href: page.href }, terms: '' })),
    workspace.projects.map((project) => ({
      entry: { key: `project:${project.id}`, title: project.name, href: levelHref({ kind: 'project', id: project.id }) },
      terms: orgNames.get(project.orgId) ?? '',
    })),
    workspace.orgs.map((org) => ({ entry: { key: `org:${org.id}`, title: org.name, href: levelHref({ kind: 'org', id: org.id }) }, terms: '' })),
    workspace.enterprises.map((enterprise) => ({
      entry: { key: `enterprise:${enterprise.id}`, title: enterprise.name, href: levelHref({ kind: 'enterprise', id: enterprise.id }) },
      terms: '',
    })),
  ];
  return groups.flatMap((group) =>
    group
      .filter(({ entry, terms }) => matches(`${entry.title} ${terms}`))
      .slice(0, MAX_PER_GROUP)
      .map(({ entry }) => entry)
  );
}
