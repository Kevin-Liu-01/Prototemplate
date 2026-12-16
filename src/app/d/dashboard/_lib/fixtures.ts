/**
 * What the prototype's Locadex, Context and Connections pages list, in the
 * row shapes of apps/dashboard-start's server functions (locadex.server.ts,
 * context.server.ts, integrations.server.ts, projectFiles.server.ts). Acme
 * has rows in every state; the other orgs are empty, so their pages show the
 * empty states. Every name is invented.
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
  /** What stopped it or what it needs, for a failed or blocked run. */
  error: string | null;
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
    error: null,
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
    error: null,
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
    error: 'Two new checkout strings need a context note before they can ship.',
  },
  {
    id: 'run_9',
    orgId: 'org_a',
    name: 'Translate on merge',
    type: 'T9N_CONTINUOUS',
    status: 'FAILED',
    projectIds: ['prj_web'],
    triggerType: 'COMMIT',
    branch: 'main',
    prNumber: null,
    startedAt: '2026-12-13T16:12:00Z',
    durationMs: 1_260_000,
    error: 'The Japanese pricing page timed out three times, so the run stopped.',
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
    error: null,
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
    error: 'The Korean locale file has a merge conflict with main.',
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
    error: null,
  },
  {
    id: 'run_2',
    orgId: 'org_a',
    name: 'Website pull requests',
    type: 'I18N_CONTINUOUS',
    status: 'CANCELLED',
    projectIds: ['prj_web'],
    triggerType: 'PULL_REQUEST',
    branch: 'feat/old-nav',
    prNumber: 398,
    startedAt: '2026-12-09T13:26:00Z',
    durationMs: 12_000,
    error: null,
  },
];

export type ChatStatus = 'working' | 'idle' | 'failed' | 'stopped';

/** Conversations with Locadex, newest first, with the projects whose repositories they were started on; only Acme has any. */
export const CONVERSATIONS: readonly {
  id: string;
  orgId: string;
  projectIds: string[];
  title: string;
  createdAt: string;
  status: ChatStatus;
}[] = [
  { id: 'chat_7', orgId: 'org_a', projectIds: ['prj_web'], title: 'Find untranslated UI in the checkout flow', createdAt: '2026-12-15T17:20:00Z', status: 'working' },
  { id: 'chat_6', orgId: 'org_a', projectIds: ['prj_web'], title: 'Translate the 2.0 release notes into Japanese', createdAt: '2026-12-15T15:02:00Z', status: 'working' },
  { id: 'chat_5', orgId: 'org_a', projectIds: ['prj_app'], title: 'Add Korean to the mobile app', createdAt: '2026-12-14T09:05:00Z', status: 'idle' },
  { id: 'chat_4', orgId: 'org_a', projectIds: ['prj_web'], title: 'Why did the Storyblok sync stop?', createdAt: '2026-12-13T10:31:00Z', status: 'idle' },
  { id: 'chat_3', orgId: 'org_a', projectIds: ['prj_help'], title: 'Review this week’s help center translations for tone', createdAt: '2026-12-11T15:42:00Z', status: 'idle' },
  { id: 'chat_2', orgId: 'org_a', projectIds: ['prj_help'], title: 'Add Brazilian Portuguese to the help center', createdAt: '2026-12-10T08:47:00Z', status: 'stopped' },
  { id: 'chat_1', orgId: 'org_a', projectIds: ['prj_web'], title: 'Build a glossary from the pricing page', createdAt: '2026-12-08T11:10:00Z', status: 'failed' },
];

export type ToolStatus = 'completed' | 'running' | 'failed' | 'interrupted';

export type ChatMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; text: string; tools: { name: string; status: ToolStatus }[] }
  | { id: string; role: 'error'; text: string }
  | { id: string; role: 'cancelled' };

const done = (...names: string[]) => names.map((name) => ({ name, status: 'completed' as const }));

/** Each conversation's messages, oldest first. */
export const TRANSCRIPTS: Record<string, ChatMessage[]> = {
  chat_7: [
    { id: 'm1', role: 'user', text: 'Find untranslated UI in the checkout flow across acme/website and acme/mobile.' },
    { id: 'm2', role: 'assistant', text: '', tools: [...done('search_code', 'read_file', 'read_file', 'read_file'), { name: 'read_file', status: 'running' }] },
  ],
  chat_6: [{ id: 'm1', role: 'user', text: 'Translate the 2.0 release notes into Japanese and open a pull request against release/2.0.' }],
  chat_5: [
    { id: 'm1', role: 'user', text: 'Add Korean to the mobile app.' },
    {
      id: 'm2',
      role: 'assistant',
      tools: done('read_file', 'edit_file', 'edit_file', 'open_pull_request'),
      text: 'I added ko to the project’s locales and to the app’s locale list, then translated the 214 strings in Localizable.xcstrings and strings.xml. The pull request is acme/mobile#81.',
    },
    { id: 'm3', role: 'user', text: 'Keep the store listing in English for now.' },
    { id: 'm4', role: 'assistant', tools: done('edit_file'), text: 'Done: store/listing.yaml now skips ko, and the pull request is updated.' },
  ],
  chat_4: [
    { id: 'm1', role: 'user', text: 'Why did the Storyblok sync stop?' },
    {
      id: 'm2',
      role: 'assistant',
      tools: done('get_connection', 'list_runs'),
      text: 'Space 284113 answers 401: its access token stopped working on Dec 12, so every sync since has failed before reading a story. Reconnect it from Connections, and the next sync picks up the 38 stories changed since.',
    },
  ],
  chat_3: [
    { id: 'm1', role: 'user', text: 'Review this week’s help center translations for tone.' },
    {
      id: 'm2',
      role: 'assistant',
      tools: done('list_files', 'read_file', 'read_file', 'read_context'),
      text: 'Three articles changed this week. The German billing article uses the formal Sie, as Help articles asks; the French getting-started article switches between tu and vous twice. I left suggestions on both lines in Reviews.',
    },
  ],
  chat_2: [
    { id: 'm1', role: 'user', text: 'Add Brazilian Portuguese to the help center.' },
    { id: 'm2', role: 'assistant', text: '', tools: [...done('read_file'), { name: 'edit_file', status: 'interrupted' }] },
    { id: 'm3', role: 'cancelled' },
  ],
  chat_1: [
    { id: 'm1', role: 'user', text: 'Build a glossary from the pricing page.' },
    { id: 'm2', role: 'assistant', text: '', tools: [{ name: 'read_file', status: 'failed' }] },
    { id: 'm3', role: 'error', text: 'Locadex could not read content/pricing.mdx: the file moved in the last commit on main.' },
  ],
};

export type WorkflowKind = 'I18N' | 'T9N' | 'UPDATE_LOCALES' | 'REPAIR_CODE' | 'INTEGRATION_SYNC';

export type RoutineRow = {
  id: string;
  orgId: string;
  kind: WorkflowKind;
  name: string;
  /** Whether its trigger fires: the routine's switch. */
  active: boolean;
  /** Whether Ada may flip `active`: only a project's own workflow can be switched here. */
  canToggle: boolean;
  triggerType: TriggerType | null;
  projectIds: string[];
  /** Newest first. */
  recentRuns: { id: string; status: RunStatus; at: string }[];
};

function runs(prefix: string, ...entries: [RunStatus, string][]) {
  return entries.map(([status, at], index) => ({ id: `${prefix}_${index}`, status, at }));
}

/** The workflows Locadex runs without a person. */
export const ROUTINES: RoutineRow[] = [
  {
    id: 'wf_merge',
    orgId: 'org_a',
    kind: 'T9N',
    name: 'Translate on merge',
    active: true,
    canToggle: true,
    triggerType: 'COMMIT',
    projectIds: ['prj_web', 'prj_help'],
    recentRuns: runs(
      'wf_merge',
      ['COMPLETED', '2026-12-15T14:05:00Z'],
      ['COMPLETED', '2026-12-14T10:30:00Z'],
      ['FAILED', '2026-12-13T16:12:00Z'],
      ['COMPLETED', '2026-12-12T09:44:00Z'],
      ['COMPLETED', '2026-12-10T22:17:00Z'],
      ['COMPLETED', '2026-12-09T15:02:00Z']
    ),
  },
  {
    id: 'wf_storyblok',
    orgId: 'org_a',
    kind: 'INTEGRATION_SYNC',
    name: 'Sync the Storyblok space',
    active: false,
    canToggle: false,
    triggerType: 'WEBHOOK',
    projectIds: ['prj_web'],
    recentRuns: runs(
      'wf_storyblok',
      ['FAILED', '2026-12-12T08:00:00Z'],
      ['FAILED', '2026-12-11T08:00:00Z'],
      ['COMPLETED', '2026-12-10T08:00:00Z']
    ),
  },
  {
    id: 'wf_prs',
    orgId: 'org_a',
    kind: 'I18N',
    name: 'Website pull requests',
    active: true,
    canToggle: true,
    triggerType: 'PULL_REQUEST',
    projectIds: ['prj_web'],
    recentRuns: runs(
      'wf_prs',
      ['RUNNING', '2026-12-15T16:42:00Z'],
      ['BLOCKED', '2026-12-14T19:12:00Z'],
      ['COMPLETED', '2026-12-13T12:20:00Z'],
      ['CANCELLED', '2026-12-09T13:26:00Z'],
      ['COMPLETED', '2026-12-08T17:51:00Z']
    ),
  },
  {
    id: 'wf_locales',
    orgId: 'org_a',
    kind: 'UPDATE_LOCALES',
    name: 'Keep app locales in sync',
    active: false,
    canToggle: true,
    triggerType: 'MANUAL',
    projectIds: ['prj_app'],
    recentRuns: runs('wf_locales', ['FAILED', '2026-12-11T09:30:00Z'], ['COMPLETED', '2026-12-02T11:00:00Z']),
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
  {
    id: 'cg_marketing',
    orgId: 'org_a',
    name: 'Marketing glossary',
    autoUpdate: true,
    projectIds: ['prj_web'],
    glossaryCount: 73,
    promptCount: 2,
  },
  {
    id: 'cg_store',
    orgId: 'org_a',
    name: 'App store copy',
    autoUpdate: true,
    projectIds: ['prj_app'],
    glossaryCount: 22,
    promptCount: 4,
  },
  {
    id: 'cg_help',
    orgId: 'org_a',
    name: 'Help articles',
    autoUpdate: true,
    projectIds: ['prj_help'],
    glossaryCount: 35,
    promptCount: 1,
  },
  {
    id: 'cg_japanese',
    orgId: 'org_a',
    name: 'Japanese style',
    autoUpdate: true,
    projectIds: ['prj_app', 'prj_web'],
    glossaryCount: 12,
    promptCount: 3,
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
    id: 'con_storyblok',
    orgId: 'org_a',
    provider: 'STORYBLOK',
    name: 'Space 284113',
    status: 'ERROR',
    projectIntegrationCount: 1,
    workflowTargetCount: 0,
  },
  {
    id: 'con_webflow',
    orgId: 'org_a',
    provider: 'WEBFLOW',
    name: 'Acme help site',
    status: 'REVOKED',
    projectIntegrationCount: 1,
    workflowTargetCount: 0,
  },
  {
    id: 'con_github_old',
    orgId: 'org_a',
    provider: 'GITHUB',
    name: 'acme-archive',
    status: 'DISCONNECTED',
    projectIntegrationCount: 0,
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
    id: 'int_help_webflow',
    projectId: 'prj_help',
    provider: 'WEBFLOW',
    name: 'Acme help site',
    resource: 'Site',
    missingConnection: false,
  },
];

export type FileLocaleState = 'approved' | 'translated' | 'in_progress' | 'missing';
export type FileFormat = 'JSON' | 'MD' | 'MDX' | 'SVG' | 'YAML' | 'XCSTRINGS' | 'ANDROID_STRINGS' | 'SRT';

export type ProjectFileRow = {
  fileId: string;
  name: string;
  format: FileFormat;
  updatedAt: string;
  locales: { locale: string; state: FileLocaleState }[];
};

/** Each project's branches, the default first. */
export const BRANCHES: Record<string, readonly string[]> = {
  prj_web: ['main', 'release/2.0'],
  prj_app: ['main'],
  prj_help: ['main'],
};

const STATE_CODES: Record<string, FileLocaleState> = { A: 'approved', T: 'translated', P: 'in_progress', M: 'missing' };

/** Files at each branch head; `states` gives one letter per target locale, in the project's order: Approved, Translated, in Progress, Missing. */
const FILES: readonly (Omit<ProjectFileRow, 'locales'> & { projectId: string; branch: string; states: string })[] = [
  { fileId: 'f_web_1', projectId: 'prj_web', branch: 'main', name: 'messages/en.json', format: 'JSON', updatedAt: '2026-12-15T16:10:00Z', states: 'AAAATT' },
  { fileId: 'f_web_2', projectId: 'prj_web', branch: 'main', name: 'content/pricing.mdx', format: 'MDX', updatedAt: '2026-12-14T12:30:00Z', states: 'AATPPM' },
  { fileId: 'f_web_3', projectId: 'prj_web', branch: 'main', name: 'content/blog/launch-week.mdx', format: 'MDX', updatedAt: '2026-12-12T09:00:00Z', states: 'TTTMMM' },
  { fileId: 'f_web_4', projectId: 'prj_web', branch: 'main', name: 'content/legal/terms.md', format: 'MD', updatedAt: '2026-12-02T18:45:00Z', states: 'AMMMMM' },
  { fileId: 'f_web_5', projectId: 'prj_web', branch: 'main', name: 'public/hero.svg', format: 'SVG', updatedAt: '2026-11-28T14:20:00Z', states: 'AATTPP' },
  { fileId: 'f_web_6', projectId: 'prj_web', branch: 'release/2.0', name: 'messages/en.json', format: 'JSON', updatedAt: '2026-12-15T17:05:00Z', states: 'TTPPMM' },
  { fileId: 'f_web_7', projectId: 'prj_web', branch: 'release/2.0', name: 'content/pricing.mdx', format: 'MDX', updatedAt: '2026-12-15T11:40:00Z', states: 'PPMMMM' },
  { fileId: 'f_web_8', projectId: 'prj_web', branch: 'release/2.0', name: 'content/checkout.mdx', format: 'MDX', updatedAt: '2026-12-15T10:15:00Z', states: 'MMMMMM' },
  { fileId: 'f_app_1', projectId: 'prj_app', branch: 'main', name: 'ios/Localizable.xcstrings', format: 'XCSTRINGS', updatedAt: '2026-12-14T08:00:00Z', states: 'AAP' },
  { fileId: 'f_app_2', projectId: 'prj_app', branch: 'main', name: 'android/res/values/strings.xml', format: 'ANDROID_STRINGS', updatedAt: '2026-12-13T16:30:00Z', states: 'ATM' },
  { fileId: 'f_app_3', projectId: 'prj_app', branch: 'main', name: 'store/listing.yaml', format: 'YAML', updatedAt: '2026-12-09T10:00:00Z', states: 'TTM' },
  { fileId: 'f_help_1', projectId: 'prj_help', branch: 'main', name: 'articles/getting-started.md', format: 'MD', updatedAt: '2026-12-11T13:00:00Z', states: 'AA' },
  { fileId: 'f_help_2', projectId: 'prj_help', branch: 'main', name: 'articles/billing.md', format: 'MD', updatedAt: '2026-12-10T15:20:00Z', states: 'TP' },
  { fileId: 'f_help_3', projectId: 'prj_help', branch: 'main', name: 'articles/api-keys.md', format: 'MD', updatedAt: '2026-12-08T09:40:00Z', states: 'MM' },
  { fileId: 'f_help_4', projectId: 'prj_help', branch: 'main', name: 'videos/onboarding.srt', format: 'SRT', updatedAt: '2026-12-04T11:00:00Z', states: 'AT' },
];

/** A project's files at a branch head, each with its target locales' states. */
export function projectFiles(projectId: string, branch: string, locales: readonly string[]): ProjectFileRow[] {
  return FILES.filter((file) => file.projectId === projectId && file.branch === branch).map(
    ({ fileId, name, format, updatedAt, states }) => ({
      fileId,
      name,
      format,
      updatedAt,
      locales: locales.map((locale, index) => ({ locale, state: STATE_CODES[states[index] ?? 'M'] ?? 'missing' })),
    })
  );
}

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

export type AgentLetter = 'sigma' | 'delta' | 'omega' | 'phi' | 'gamma' | 'theta';

/** The agents Locadex starts from a template (apps/dashboard-start/src/lib/locadexAgents.ts). */
export const LOCADEX_AGENTS: readonly {
  key: string;
  letter: AgentLetter;
  name: string;
  job: string;
  goal: string;
  template?: TemplateKind;
  /** The kinds of org workflow that run this agent on their own. */
  workflows?: readonly WorkflowKind[];
}[] = [
  {
    key: 'sync',
    letter: 'sigma',
    name: 'Sync',
    job: 'Sync my translations',
    goal: 'Finds changed source strings and updates every locale.',
    template: 'T9N',
    workflows: ['T9N', 'INTEGRATION_SYNC'],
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
    workflows: ['I18N', 'REPAIR_CODE'],
  },
  {
    key: 'locales',
    letter: 'omega',
    name: 'Locales',
    job: 'Open a pull request with new locales',
    goal: 'Adds the locales you choose to the project and the code.',
    template: 'UPDATE_LOCALES',
    workflows: ['UPDATE_LOCALES'],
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

/** What Locadex reads: an org with every project's work, or one project's. */
export type LocadexReach = { orgId: string; projectId?: string };

function within(reach: LocadexReach, row: { orgId: string; projectIds: readonly string[] }): boolean {
  return row.orgId === reach.orgId && (reach.projectId === undefined || row.projectIds.includes(reach.projectId));
}

/** The workflows in reach that are an agent running on its own. */
export function agentRoutines(agent: { workflows?: readonly WorkflowKind[] }, reach: LocadexReach): RoutineRow[] {
  return ROUTINES.filter((routine) => within(reach, routine) && agent.workflows?.includes(routine.kind));
}

export type LocadexAgent = (typeof LOCADEX_AGENTS)[number];

const RUN_KIND: Record<RunType, WorkflowKind> = {
  I18N_SETUP: 'I18N',
  I18N_CONTINUOUS: 'I18N',
  T9N_CONTINUOUS: 'T9N',
  T9N_MANUAL: 'T9N',
  UPDATE_LOCALES: 'UPDATE_LOCALES',
};

/** The agent whose routines run workflows of this run's kind. */
export function runAgent(run: Pick<RunRow, 'type'>): LocadexAgent | undefined {
  return LOCADEX_AGENTS.find((agent) => agent.workflows?.includes(RUN_KIND[run.type]));
}

export function runTitle(run: Pick<RunRow, 'name' | 'type'>): string {
  return run.name ?? RUN_TYPE_NAMES[run.type];
}

/** The fixtures' present moment, so "the last three days" reads the same everywhere. */
export const NOW = '2026-12-15T18:00:00Z';
const FAILED_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
const NEEDS_YOU_LIMIT = 5;

/** One line of Locadex's activity: a routine run or a conversation. */
export type ActivityItem =
  | {
      kind: 'run';
      id: string;
      title: string;
      agentKey: string | null;
      status: RunStatus;
      projectIds: string[];
      prNumber: number | null;
      at: string;
    }
  | { kind: 'conversation'; id: string; title: string; status: ChatStatus; projectIds: string[]; at: string };

function runActivity(run: RunRow): ActivityItem {
  return {
    kind: 'run',
    id: run.id,
    title: runTitle(run),
    agentKey: runAgent(run)?.key ?? null,
    status: run.status,
    projectIds: run.projectIds,
    prNumber: run.prNumber,
    at: run.startedAt ?? NOW,
  };
}

const newestFirst = (a: { at: string }, b: { at: string }) => b.at.localeCompare(a.at);

/** Conversations and routine runs in reach in one list, newest first, or one agent's runs. */
export function locadexActivity(reach: LocadexReach, agentKey?: string): ActivityItem[] {
  const runs = RUNS.filter((run) => within(reach, run)).map(runActivity);
  if (agentKey) return runs.filter((item) => item.kind === 'run' && item.agentKey === agentKey).sort(newestFirst);
  const chats: ActivityItem[] = CONVERSATIONS.filter((chat) => within(reach, chat)).map((chat) => ({
    kind: 'conversation',
    id: chat.id,
    title: chat.title,
    status: chat.status,
    projectIds: chat.projectIds,
    at: chat.createdAt,
  }));
  return [...runs, ...chats].sort(newestFirst);
}

/** The runs in reach waiting on a person: every blocked run, and the ones that failed in the last three days. */
export function locadexNeedsYou(reach: LocadexReach): ActivityItem[] {
  const since = Date.parse(NOW) - FAILED_WINDOW_MS;
  return RUNS.filter(
    (run) =>
      within(reach, run) &&
      (run.status === 'BLOCKED' || (run.status === 'FAILED' && Date.parse(run.startedAt ?? NOW) >= since))
  )
    .map(runActivity)
    .sort(newestFirst)
    .slice(0, NEEDS_YOU_LIMIT);
}

export type StepStatus = 'COMPLETED' | 'COMPLETED_WITH_WARNINGS' | 'FAILED' | 'RUNNING' | 'PENDING' | 'SKIPPED' | 'CANCELLED';

export type RunStep = { id: string; name: string; status: StepStatus; durationMs: number | null; error: string | null };

const MAIN_STEP: Record<RunType, string> = {
  I18N_SETUP: 'Set up i18n',
  I18N_CONTINUOUS: 'Update i18n',
  T9N_CONTINUOUS: 'Translate',
  T9N_MANUAL: 'Translate',
  UPDATE_LOCALES: 'Update locales',
};

/** Each step's share of a run's time, in the order the workflow takes them. */
const STEP_WEIGHTS = [1, 6, 10, 4, 60, 4, 1, 2];
const MAIN = 4;

function stepStatuses(status: RunStatus): StepStatus[] {
  const before: StepStatus[] = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED'];
  if (status === 'COMPLETED') return STEP_WEIGHTS.map(() => 'COMPLETED');
  if (status === 'RUNNING') return [...before, 'RUNNING', 'PENDING', 'PENDING', 'PENDING'];
  if (status === 'FAILED') return [...before, 'FAILED', 'SKIPPED', 'SKIPPED', 'COMPLETED'];
  if (status === 'BLOCKED') return [...before, 'COMPLETED_WITH_WARNINGS', 'SKIPPED', 'COMPLETED', 'COMPLETED'];
  if (status === 'CANCELLED') return ['COMPLETED', 'COMPLETED', 'COMPLETED', 'CANCELLED', 'SKIPPED', 'SKIPPED', 'SKIPPED', 'SKIPPED'];
  return STEP_WEIGHTS.map(() => 'PENDING');
}

const TIMED: readonly StepStatus[] = ['COMPLETED', 'COMPLETED_WITH_WARNINGS', 'FAILED', 'CANCELLED'];

/** The steps a run took, drawn from its status: the workflow's fixed order, its time shared out by weight. */
export function runSteps(run: RunRow): RunStep[] {
  const names = ['Check whether to run', 'Create sandbox', 'Set up sandbox', 'Prepare', MAIN_STEP[run.type], 'Commit', 'Notify', 'Clean up'];
  const statuses = stepStatuses(run.status);
  const total = STEP_WEIGHTS.reduce((sum, weight, index) => sum + (TIMED.includes(statuses[index]) ? weight : 0), 0);
  return names.map((name, index) => {
    const status = statuses[index];
    const timed = run.durationMs !== null && total > 0 && TIMED.includes(status);
    return {
      id: `${run.id}_step_${index}`,
      name,
      status,
      durationMs: timed ? Math.round(((run.durationMs ?? 0) * STEP_WEIGHTS[index]) / total) : null,
      error: index === MAIN && status === 'FAILED' ? run.error : null,
    };
  });
}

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
const SHORT_DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** A date the way the desk writes it: Dec 15. */
export function formatShortDay(iso: string): string {
  return SHORT_DAY.format(new Date(iso));
}

/** A date the way the conversations list writes it: Dec 15, 2026. */
export function formatDay(iso: string): string {
  return DAY.format(new Date(iso));
}
