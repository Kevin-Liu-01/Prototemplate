/**
 * What the prototype's Locadex, Context and Connections pages list, in the
 * row shapes of apps/dashboard-start's server functions (locadex.server.ts,
 * context.server.ts, integrations.server.ts). Acme has rows; the other orgs
 * are empty, so their pages show the empty states. Every name is invented.
 */

export type TriggerType = 'PULL_REQUEST' | 'COMMIT' | 'WEBHOOK' | 'MANUAL';
export type RunStatus = 'COMPLETED' | 'BLOCKED' | 'FAILED' | 'RUNNING' | 'PENDING' | 'CANCELLED';
export type RunType = 'I18N_SETUP' | 'I18N_CONTINUOUS' | 'T9N_CONTINUOUS' | 'T9N_MANUAL' | 'UPDATE_LOCALES';
export type Provider = 'GITHUB' | 'FIGMA' | 'GOOGLE_DRIVE' | 'STORYBLOK' | 'WEBFLOW';
export type TemplateKind = 'I18N' | 'T9N' | 'UPDATE_LOCALES';
export type ConnectionState = 'PENDING' | 'ACTIVE' | 'REVOKED' | 'ERROR' | 'DISCONNECTED';

export type RunRow = {
  id: string;
  orgId: string;
  name: string | null;
  type: RunType;
  status: RunStatus;
  projectIds: string[];
  triggerType: TriggerType | null;
  branch: string | null;
  prNumber: number | null;
  startedAt: string | null;
  durationMs: number | null;
};

export type ContextGroupRow = {
  id: string;
  orgId: string;
  name: string;
  autoUpdate: boolean;
  /** In the order each project applies the group: the first project lists it first. */
  projectIds: string[];
  glossaryCount: number;
  promptCount: number;
};

export type ConnectionRow = {
  id: string;
  orgId: string;
  provider: Provider;
  name: string;
  status: ConnectionState;
  projectIntegrationCount: number;
  workflowTargetCount: number;
};

export type RepositoryRow = {
  id: string;
  name: string;
  projectId: string;
  workflowCount: number;
  connected: boolean;
};

export type IntegrationRow = {
  id: string;
  projectId: string;
  provider: Provider;
  name: string;
  resource: string;
  missingConnection: boolean;
};

/** What each project runs on every change, by the template the automation was set up from. */
export const AUTOMATIONS: readonly { projectId: string; template: TemplateKind }[] = [
  { projectId: 'prj_web', template: 'I18N' },
  { projectId: 'prj_web', template: 'T9N' },
  { projectId: 'prj_help', template: 'T9N' },
  { projectId: 'prj_app', template: 'UPDATE_LOCALES' },
];

export const RUNS: RunRow[] = [
  {
    id: 'run_8',
    orgId: 'org_a',
    name: 'Website pull requests',
    type: 'I18N_CONTINUOUS',
    status: 'RUNNING',
    projectIds: ['prj_web'],
    triggerType: 'PULL_REQUEST',
    branch: 'feat/pricing-table',
    prNumber: 412,
    startedAt: '2026-12-15T16:42:00Z',
    durationMs: null,
  },
  {
    id: 'run_7',
    orgId: 'org_a',
    name: 'Translate on merge',
    type: 'T9N_CONTINUOUS',
    status: 'COMPLETED',
    projectIds: ['prj_web', 'prj_help'],
    triggerType: 'COMMIT',
    branch: 'main',
    prNumber: null,
    startedAt: '2026-12-15T14:05:00Z',
    durationMs: 184_000,
  },
  {
    id: 'run_6',
    orgId: 'org_a',
    name: 'Website pull requests',
    type: 'I18N_CONTINUOUS',
    status: 'BLOCKED',
    projectIds: ['prj_web'],
    triggerType: 'PULL_REQUEST',
    branch: 'fix/checkout-copy',
    prNumber: 409,
    startedAt: '2026-12-14T19:12:00Z',
    durationMs: 96_000,
  },
  {
    id: 'run_5',
    orgId: 'org_a',
    name: null,
    type: 'T9N_MANUAL',
    status: 'COMPLETED',
    projectIds: ['prj_app'],
    triggerType: 'MANUAL',
    branch: 'release/4.2',
    prNumber: null,
    startedAt: '2026-12-13T11:48:00Z',
    durationMs: 342_000,
  },
  {
    id: 'run_4',
    orgId: 'org_a',
    name: 'Keep app locales in sync',
    type: 'UPDATE_LOCALES',
    status: 'FAILED',
    projectIds: ['prj_app'],
    triggerType: 'MANUAL',
    branch: 'chore/add-korean',
    prNumber: 77,
    startedAt: '2026-12-11T09:30:00Z',
    durationMs: 41_000,
  },
  {
    id: 'run_3',
    orgId: 'org_a',
    name: 'Translate on merge',
    type: 'T9N_CONTINUOUS',
    status: 'COMPLETED',
    projectIds: ['prj_help'],
    triggerType: 'COMMIT',
    branch: 'main',
    prNumber: null,
    startedAt: '2026-12-10T22:17:00Z',
    durationMs: 4_380_000,
  },
];

export type ChatStatus = 'working' | 'idle' | 'failed' | 'stopped';

/** Conversations with Locadex, newest first; only Acme has any. */
export const CONVERSATIONS: readonly { id: string; orgId: string; title: string; createdAt: string; status: ChatStatus }[] = [
  { id: 'chat_1', orgId: 'org_a', title: 'Find untranslated UI in the checkout flow', createdAt: '2026-12-15T17:20:00Z', status: 'working' },
  { id: 'chat_2', orgId: 'org_a', title: 'Add Korean to the mobile app', createdAt: '2026-12-14T09:05:00Z', status: 'idle' },
  { id: 'chat_3', orgId: 'org_a', title: 'Review this week’s help center translations for tone', createdAt: '2026-12-11T15:42:00Z', status: 'idle' },
  { id: 'chat_4', orgId: 'org_a', title: 'Build a glossary from the pricing page', createdAt: '2026-12-08T11:10:00Z', status: 'failed' },
];

export const CONTEXT_GROUPS: ContextGroupRow[] = [
  {
    id: 'cg_brand',
    orgId: 'org_a',
    name: 'Brand voice',
    autoUpdate: true,
    projectIds: ['prj_web', 'prj_app', 'prj_help'],
    glossaryCount: 48,
    promptCount: 3,
  },
  {
    id: 'cg_product',
    orgId: 'org_a',
    name: 'Product terms',
    autoUpdate: false,
    projectIds: ['prj_web', 'prj_app'],
    glossaryCount: 126,
    promptCount: 1,
  },
  {
    id: 'cg_legal',
    orgId: 'org_a',
    name: 'Legal',
    autoUpdate: false,
    projectIds: ['prj_web'],
    glossaryCount: 19,
    promptCount: 2,
  },
  {
    id: 'cg_support',
    orgId: 'org_a',
    name: 'Support tone',
    autoUpdate: true,
    projectIds: [],
    glossaryCount: 0,
    promptCount: 1,
  },
];

export const CONNECTIONS: ConnectionRow[] = [
  {
    id: 'con_github',
    orgId: 'org_a',
    provider: 'GITHUB',
    name: 'acme',
    status: 'ACTIVE',
    projectIntegrationCount: 3,
    workflowTargetCount: 3,
  },
  {
    id: 'con_drive',
    orgId: 'org_a',
    provider: 'GOOGLE_DRIVE',
    name: 'Shared Drives service account',
    status: 'ACTIVE',
    projectIntegrationCount: 1,
    workflowTargetCount: 1,
  },
  {
    id: 'con_figma',
    orgId: 'org_a',
    provider: 'FIGMA',
    name: 'Figma',
    status: 'PENDING',
    projectIntegrationCount: 0,
    workflowTargetCount: 0,
  },
  {
    id: 'con_storyblok',
    orgId: 'org_a',
    provider: 'STORYBLOK',
    name: 'Space 284113',
    status: 'ERROR',
    projectIntegrationCount: 1,
    workflowTargetCount: 0,
  },
];

export const REPOSITORIES: RepositoryRow[] = [
  { id: 'repo_web', name: 'acme/website', projectId: 'prj_web', workflowCount: 2, connected: true },
  { id: 'repo_mobile', name: 'acme/mobile', projectId: 'prj_app', workflowCount: 1, connected: true },
  { id: 'repo_help', name: 'acme/help-center', projectId: 'prj_help', workflowCount: 0, connected: false },
];

export const INTEGRATIONS: IntegrationRow[] = [
  {
    id: 'int_web_gh',
    projectId: 'prj_web',
    provider: 'GITHUB',
    name: 'acme/website',
    resource: 'Repository',
    missingConnection: false,
  },
  {
    id: 'int_web_sb',
    projectId: 'prj_web',
    provider: 'STORYBLOK',
    name: 'Marketing space',
    resource: 'Space',
    missingConnection: true,
  },
  {
    id: 'int_app_gh',
    projectId: 'prj_app',
    provider: 'GITHUB',
    name: 'acme/mobile',
    resource: 'Repository',
    missingConnection: false,
  },
  {
    id: 'int_help_drive',
    projectId: 'prj_help',
    provider: 'GOOGLE_DRIVE',
    name: 'Help articles',
    resource: 'Folder',
    missingConnection: false,
  },
];

export const PROVIDER_NAMES: Record<Provider, string> = {
  GITHUB: 'GitHub',
  FIGMA: 'Figma',
  GOOGLE_DRIVE: 'Google Drive',
  STORYBLOK: 'Storyblok',
  WEBFLOW: 'Webflow',
};

export const RUN_STATUS_NAMES: Record<RunStatus, string> = {
  COMPLETED: 'Completed',
  BLOCKED: 'Needs attention',
  FAILED: 'Failed',
  RUNNING: 'Running',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
};

export const TRIGGER_NAMES: Record<TriggerType, string> = {
  PULL_REQUEST: 'On pull requests',
  COMMIT: 'On commits',
  WEBHOOK: 'From a webhook',
  MANUAL: 'Manual',
};

export const RUN_TYPE_NAMES: Record<RunType, string> = {
  I18N_SETUP: 'Setup',
  I18N_CONTINUOUS: 'Codegen',
  T9N_CONTINUOUS: 'Translation',
  T9N_MANUAL: 'Translation (Manual)',
  UPDATE_LOCALES: 'Update Locales',
};

export type SkillLetter = 'sigma' | 'delta' | 'omega' | 'phi' | 'gamma' | 'theta';

/** The skills Locadex starts from a template (apps/dashboard-start/src/lib/locadexSkills.ts). */
export const LOCADEX_SKILLS: readonly {
  key: string;
  letter: SkillLetter;
  name: string;
  job: string;
  goal: string;
  template?: TemplateKind;
}[] = [
  {
    key: 'sync',
    letter: 'sigma',
    name: 'Sync',
    job: 'Sync my translations',
    goal: 'Finds changed source strings and updates every locale.',
    template: 'T9N',
  },
  {
    key: 'lint',
    letter: 'phi',
    name: 'Lint',
    job: 'Add a lint for missing translations',
    goal: 'Adds a check that fails when UI text ships untranslated.',
  },
  {
    key: 'watch',
    letter: 'delta',
    name: 'Watch',
    job: 'Find untranslated UI in my open pull requests',
    goal: 'Reads each pull request and opens a review with fixes.',
    template: 'I18N',
  },
  {
    key: 'locales',
    letter: 'omega',
    name: 'Locales',
    job: 'Open a pull request with new locales',
    goal: 'Adds the locales you choose to the project and the code.',
    template: 'UPDATE_LOCALES',
  },
  {
    key: 'glossary',
    letter: 'gamma',
    name: 'Glossary',
    job: 'Build a glossary from my product’s terms',
    goal: 'Collects names and terms so every locale says them the same.',
  },
  {
    key: 'review',
    letter: 'theta',
    name: 'Review',
    job: 'Review this week’s translations for tone',
    goal: 'Reads new translations against your context and flags drift.',
  },
];

/** A run's length as the current dashboard writes it: 42s, 3m 5s, 1h 12m. */
export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

const STAMP = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** A fixture time, the same on the server and the client. */
export function formatStamp(iso: string): string {
  return STAMP.format(new Date(iso));
}

const DAY = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

/** A date the way the conversations list writes it: Dec 15, 2026. */
export function formatDay(iso: string): string {
  return DAY.format(new Date(iso));
}
