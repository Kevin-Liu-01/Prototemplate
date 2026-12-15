/**
 * What the prototype's Locadex, Context and Connections pages list, in the
 * row shapes of apps/dashboard-start's server functions (locadex.server.ts,
 * context.server.ts, integrations.server.ts). Acme has rows; the other orgs
 * are empty, so their pages show the empty states. Every name is invented.
 */

export type AutomationState = 'ACTIVE' | 'PAUSED' | 'DISCONNECTED' | 'NEEDS_ATTENTION';
export type TriggerType = 'PULL_REQUEST' | 'COMMIT' | 'WEBHOOK' | 'MANUAL';
export type RunStatus = 'COMPLETED' | 'BLOCKED' | 'FAILED' | 'RUNNING' | 'PENDING' | 'CANCELLED';
export type RunType = 'I18N_SETUP' | 'I18N_CONTINUOUS' | 'T9N_CONTINUOUS' | 'T9N_MANUAL' | 'UPDATE_LOCALES';
export type Provider = 'GITHUB' | 'FIGMA' | 'GOOGLE_DRIVE' | 'STORYBLOK' | 'WEBFLOW';
export type TemplateKind = 'I18N' | 'T9N' | 'UPDATE_LOCALES';
export type ConnectionState = 'PENDING' | 'ACTIVE' | 'REVOKED' | 'ERROR' | 'DISCONNECTED';

export type AutomationRow = {
  id: string;
  orgId: string;
  name: string;
  shared: boolean;
  provider: Provider | null;
  locator: string | null;
  triggerType: TriggerType | null;
  projectIds: string[];
  lastRunAt: string | null;
  state: AutomationState;
  /** The template it was set up from, which marks that template Configured. */
  template: TemplateKind;
};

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

export const AUTOMATIONS: AutomationRow[] = [
  {
    id: 'aut_web_i18n',
    orgId: 'org_a',
    name: 'Website pull requests',
    shared: false,
    provider: 'GITHUB',
    locator: 'acme/website',
    triggerType: 'PULL_REQUEST',
    projectIds: ['prj_web'],
    lastRunAt: '2026-12-15T16:42:00Z',
    state: 'ACTIVE',
    template: 'I18N',
  },
  {
    id: 'aut_web_t9n',
    orgId: 'org_a',
    name: 'Translate on merge',
    shared: true,
    provider: 'GITHUB',
    locator: '.',
    triggerType: 'COMMIT',
    projectIds: ['prj_web', 'prj_help'],
    lastRunAt: '2026-12-15T14:05:00Z',
    state: 'ACTIVE',
    template: 'T9N',
  },
  {
    id: 'aut_app_locales',
    orgId: 'org_a',
    name: 'Keep app locales in sync',
    shared: false,
    provider: 'GITHUB',
    locator: 'acme/mobile',
    triggerType: 'MANUAL',
    projectIds: ['prj_app'],
    lastRunAt: '2026-12-11T09:30:00Z',
    state: 'PAUSED',
    template: 'UPDATE_LOCALES',
  },
  {
    id: 'aut_help_drive',
    orgId: 'org_a',
    name: 'Help articles from Drive',
    shared: false,
    provider: 'GOOGLE_DRIVE',
    locator: 'Help center',
    triggerType: null,
    projectIds: ['prj_help'],
    lastRunAt: null,
    state: 'NEEDS_ATTENTION',
    template: 'T9N',
  },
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

export const AUTOMATION_STATE_NAMES: Record<AutomationState, string> = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  DISCONNECTED: 'Disconnected',
  NEEDS_ATTENTION: 'Needs attention',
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

export const AUTOMATION_TEMPLATES: readonly { kind: TemplateKind; title: string; preset: string }[] = [
  {
    kind: 'I18N',
    title: 'Generate code',
    preset: 'Pull request changes → detect untranslated UI → open a review PR',
  },
  {
    kind: 'T9N',
    title: 'Generate translations and push',
    preset: 'Source changes → generate locale files → push an update',
  },
  {
    kind: 'UPDATE_LOCALES',
    title: 'Keep locales in sync',
    preset: 'Locale list changes → update project config → open a pull request',
  },
];

export type SkillLetter = 'sigma' | 'delta' | 'omega' | 'phi' | 'gamma' | 'theta';

/** The skills Locadex starts from a template (apps/dashboard-start/src/lib/locadexSkills.ts). */
export const LOCADEX_SKILLS: readonly {
  key: string;
  letter: SkillLetter;
  name: string;
  job: string;
  goal: string;
  template?: boolean;
}[] = [
  {
    key: 'sync',
    letter: 'sigma',
    name: 'Sync',
    job: 'Sync my translations',
    goal: 'Finds changed source strings and updates every locale.',
    template: true,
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
    template: true,
  },
  {
    key: 'locales',
    letter: 'omega',
    name: 'Locales',
    job: 'Open a pull request with new locales',
    goal: 'Adds the locales you choose to the project and the code.',
    template: true,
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
