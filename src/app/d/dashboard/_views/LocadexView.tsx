'use client';

import { Play } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import AutomationRows from '../_components/AutomationRows';
import { GROUP, PRIMARY, SECONDARY, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';
import RunTable from '../_components/RunTable';
import ScopeToggle from '../_components/ScopeToggle';
import SearchField from '../_components/SearchField';
import SkillMark from '../_components/SkillMark';
import TemplateRows from '../_components/TemplateRows';
import ViewNav from '../_components/ViewNav';
import { AUTOMATIONS, LOCADEX_SKILLS, RUNS, RUN_TYPE_NAMES, type RunRow } from '../_lib/fixtures';
import { BASE } from '../_lib/routes';

function focusAskBar() {
  document.querySelector<HTMLInputElement>('[data-ask-launcher] input')?.focus();
}

/** Puts the cursor in the ask bar, where a job for Locadex starts. */
function NewJobButton() {
  return (
    <button type='button' className={PRIMARY} onClick={focusAskBar}>
      <Play aria-hidden className='size-3.5 fill-current' />
      New job
    </button>
  );
}

/** Every Locadex skill as a template with a goal: start one now, or make it run on every change. */
function Skills() {
  return (
    <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
      {LOCADEX_SKILLS.map((skill) => (
        <li key={skill.key} className={`${GROUP} flex flex-col gap-4 p-4`} data-testid={`locadex-skill-${skill.key}`}>
          <div className='flex items-start gap-3'>
            <span className='bg-background text-foreground grid size-11 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)'>
              <SkillMark letter={skill.letter} className='size-7' />
            </span>
            <div className='flex min-w-0 flex-col gap-0.5'>
              <h3 className='text-[15px] font-medium tracking-[-0.01em]'>{skill.name}</h3>
              <p className='text-(--ink-2) text-[13px] leading-snug'>{skill.goal}</p>
            </div>
          </div>
          <div className='mt-auto flex flex-wrap items-center gap-2'>
            <button type='button' className={`${SECONDARY} h-8 px-3 text-[13px]`} onClick={focusAskBar}>
              <Play aria-hidden className='size-3 fill-current' />
              Start
            </button>
            {skill.template ? <span className='text-(--ink-2) text-[13px]'>Runs on every change</span> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function matchesQuery(needle: string, ...fields: (string | null)[]): boolean {
  return !needle || fields.some((field) => field?.toLowerCase().includes(needle));
}

/** The configured automations with a search, then the templates to start one from. */
export function Automations({ projectId }: { projectId?: string }) {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const scoped = AUTOMATIONS.filter(
    (automation) => automation.orgId === 'org_a' && (!projectId || automation.projectIds.includes(projectId))
  );
  const shown = scoped.filter((automation) => matchesQuery(needle, automation.name, automation.locator));
  let list: ReactNode;
  if (shown.length > 0) list = <AutomationRows automations={shown} />;
  else if (needle) list = <EmptyState>No automations match this search.</EmptyState>;
  else list = <EmptyState>No automations yet. Choose a template below to set one up.</EmptyState>;
  const configured = scoped.map((automation) => automation.template);

  return (
    <div className='flex flex-col gap-10'>
      <section className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h2 className={SECTION_LABEL}>Configured</h2>
          <SearchField value={search} onChange={setSearch} label='Search automations or projects' />
        </div>
        {list}
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Start with a template</h2>
        <TemplateRows configured={projectId ? configured : []} />
      </section>
    </div>
  );
}

/** Run history, newest first, with a search by automation, branch or run ID. */
export function Runs({ runs, showsProjects }: { runs: RunRow[]; showsProjects: boolean }) {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = runs.filter((run) => matchesQuery(needle, run.name ?? RUN_TYPE_NAMES[run.type], run.branch, run.id));
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-2'>
        <SearchField value={search} onChange={setSearch} label='Search by automation, branch, or run ID' />
      </div>
      {shown.length > 0 ? (
        <RunTable runs={shown} showsProjects={showsProjects} />
      ) : (
        <EmptyState>{needle ? 'No runs match this search.' : 'No runs yet.'}</EmptyState>
      )}
    </div>
  );
}

function orgRuns(orgId: string): RunRow[] {
  return RUNS.filter((run) => run.orgId === orgId);
}

/** An org's Locadex: its skills, its automations and their runs. */
export function OrgLocadexView({ orgId, tab }: { orgId: string; tab: 'skills' | 'automations' | 'runs' }) {
  const base = `${BASE}/org/${orgId}/locadex`;
  const tabs = [
    { key: 'skills', label: 'Skills', href: `${base}/skills` },
    { key: 'automations', label: 'Automations', href: `${base}/automations` },
    { key: 'runs', label: 'Runs', href: `${base}/runs` },
  ];
  return (
    <div className='flex flex-col gap-8'>
      <PageHead title='Locadex' actions={<NewJobButton />} nav={<ViewNav tabs={tabs} activeKey={tab} />} />
      {tab === 'skills' ? <Skills /> : null}
      {tab === 'automations' ? orgId === 'org_a' ? <Automations /> : <EmptyAutomations /> : null}
      {tab === 'runs' ? <Runs runs={orgRuns(orgId)} showsProjects /> : null}
    </div>
  );
}

function EmptyAutomations() {
  return (
    <div className='flex flex-col gap-10'>
      <EmptyState>No automations yet. Choose a template below to set one up.</EmptyState>
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Start with a template</h2>
        <TemplateRows />
      </section>
    </div>
  );
}

/** A project's Locadex: the automations that touch it and their runs, or the whole org's in place. */
export function ProjectLocadexView({
  orgId,
  projectId,
  tab,
  orgView,
}: {
  orgId: string;
  projectId: string;
  tab: 'automations' | 'runs';
  orgView: boolean;
}) {
  const base = `${BASE}/project/${projectId}/automations`;
  const query = orgView ? '?scope=org' : '';
  const tabs = [
    { key: 'automations', label: 'Automations', href: `${base}${query}` },
    { key: 'runs', label: 'Runs', href: `${base}/runs${query}` },
  ];
  const runs = orgView ? orgRuns(orgId) : orgRuns(orgId).filter((run) => run.projectIds.includes(projectId));
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Locadex'
        scope={<ScopeToggle orgView={orgView} />}
        actions={<NewJobButton />}
        nav={<ViewNav tabs={tabs} activeKey={tab} />}
      />
      {tab === 'automations' ? (
        orgId === 'org_a' ? (
          <Automations key={String(orgView)} projectId={orgView ? undefined : projectId} />
        ) : (
          <EmptyAutomations />
        )
      ) : (
        <Runs key={String(orgView)} runs={runs} showsProjects={orgView} />
      )}
    </div>
  );
}
