/**
 * The workspace the dashboard prototype renders: the fixture of
 * apps/dashboard-start/src/lib/__tests__/workspaceFixture.ts in gt-cloud,
 * extended with an enterprise that holds two orgs and with a few more
 * projects so every list has rows. Every name is invented.
 */

export type PlanId = 'free' | 'starter' | 'pro' | 'team' | 'enterprise';

export type WorkspaceEnterprise = {
  id: string;
  name: string;
  planId: PlanId;
  role: string | null;
};

export type WorkspaceOrg = {
  id: string;
  name: string;
  enterpriseId: string | null;
  planId: PlanId;
  role: string | null;
  canCreateProject: boolean;
};

export type WorkspaceProject = {
  id: string;
  name: string;
  orgId: string;
  sourceLocale: string;
  locales: string[];
  cdnEnabled: boolean;
  contextEnabled: boolean;
  autoApprove: boolean;
};

export type Workspace = {
  user: { id: string; name: string; email: string };
  enterprises: WorkspaceEnterprise[];
  orgs: WorkspaceOrg[];
  projects: WorkspaceProject[];
};

export const WORKSPACE: Workspace = {
  user: { id: 'usr_1', name: 'Ada', email: 'ada@example.com' },
  enterprises: [
    { id: 'ent_a', name: 'Atlas Group', planId: 'enterprise', role: 'Enterprise Admin' },
  ],
  orgs: [
    {
      id: 'org_a',
      name: 'Acme',
      enterpriseId: 'ent_a',
      planId: 'enterprise',
      role: 'Admin',
      canCreateProject: true,
    },
    {
      id: 'org_c',
      name: 'Cinder',
      enterpriseId: 'ent_a',
      planId: 'enterprise',
      role: 'Member',
      canCreateProject: false,
    },
    {
      id: 'org_b',
      name: 'Bolt',
      enterpriseId: null,
      planId: 'free',
      role: 'Member',
      canCreateProject: false,
    },
  ],
  projects: [
    {
      id: 'prj_web',
      name: 'Website',
      orgId: 'org_a',
      sourceLocale: 'en-US',
      locales: ['fr', 'ja', 'de', 'es', 'pt-BR', 'zh-CN'],
      cdnEnabled: true,
      contextEnabled: true,
      autoApprove: false,
    },
    {
      id: 'prj_app',
      name: 'Mobile app',
      orgId: 'org_a',
      sourceLocale: 'en-US',
      locales: ['fr', 'ja', 'ko'],
      cdnEnabled: false,
      contextEnabled: true,
      autoApprove: true,
    },
    {
      id: 'prj_help',
      name: 'Help center',
      orgId: 'org_a',
      sourceLocale: 'en-US',
      locales: ['fr', 'de'],
      cdnEnabled: true,
      contextEnabled: false,
      autoApprove: false,
    },
    {
      id: 'prj_store',
      name: 'Storefront',
      orgId: 'org_c',
      sourceLocale: 'en-US',
      locales: ['es', 'it'],
      cdnEnabled: true,
      contextEnabled: false,
      autoApprove: false,
    },
    {
      id: 'prj_docs',
      name: 'Docs',
      orgId: 'org_b',
      sourceLocale: 'en-US',
      locales: [],
      cdnEnabled: false,
      contextEnabled: false,
      autoApprove: false,
    },
  ],
};

export const PLAN_NAMES: Record<PlanId, string> = {
  free: 'Free',
  starter: 'Starter',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise',
};

/** How many of the workspace's projects each org holds. */
export function countProjects(projects: { orgId: string }[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const project of projects) {
    counts.set(project.orgId, (counts.get(project.orgId) ?? 0) + 1);
  }
  return counts;
}

/** A locale's English name, as the dashboard's LocaleName shows it. */
export function localeName(locale: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(locale) ?? locale;
  } catch {
    return locale;
  }
}

/** Project names for a list of ids, joined with commas. */
export function projectNames(ids: readonly string[]): string {
  return ids
    .map((id) => WORKSPACE.projects.find((project) => project.id === id)?.name)
    .filter(Boolean)
    .join(', ');
}
