'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';

import { GROUP, PRIMARY, SECONDARY, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';
import Pill from '../_components/Pill';
import RunTable from '../_components/RunTable';
import ScopeToggle from '../_components/ScopeToggle';
import SearchField from '../_components/SearchField';
import SkillMark from '../_components/SkillMark';
import ViewNav from '../_components/ViewNav';
import { AUTOMATIONS, LOCADEX_SKILLS, RUNS, RUN_TYPE_NAMES, type RunRow, type TemplateKind } from '../_lib/fixtures';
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

/** Locadex's skills as cards: what each does, a button that starts it, and whether it already runs on every change. */
function SkillList({ configured = [] }: { configured?: readonly TemplateKind[] }) {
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
            {skill.template && configured.includes(skill.template) ? <Pill tone='good'>On every change</Pill> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Run history, newest first, with a search by automation, branch or run ID. */
function Runs({ runs, showsProjects }: { runs: RunRow[]; showsProjects: boolean }) {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = runs.filter(
    (run) => !needle || [run.name ?? RUN_TYPE_NAMES[run.type], run.branch, run.id].some((field) => field?.toLowerCase().includes(needle))
  );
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

/** The skills with the ones this project runs on every change marked, then its five latest runs. */
function ProjectSkills({ projectId, runs }: { projectId: string; runs: RunRow[] }) {
  const configured = AUTOMATIONS.filter((automation) => automation.projectId === projectId).map(
    (automation) => automation.template
  );
  return (
    <div className='flex flex-col gap-10'>
      <SkillList configured={configured} />
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Recent runs</h2>
        {runs.length > 0 ? <RunTable runs={runs.slice(0, 5)} showsProjects={false} /> : <EmptyState>No runs yet.</EmptyState>}
      </section>
    </div>
  );
}

function orgRuns(orgId: string): RunRow[] {
  return RUNS.filter((run) => run.orgId === orgId);
}

/** An org's Locadex: its skills and its runs. */
export function OrgLocadexView({ orgId, tab }: { orgId: string; tab: 'skills' | 'runs' }) {
  const base = `${BASE}/org/${orgId}/locadex`;
  const tabs = [
    { key: 'skills', label: 'Skills', href: `${base}/skills` },
    { key: 'runs', label: 'Runs', href: `${base}/runs` },
  ];
  return (
    <div className='flex flex-col gap-8'>
      <PageHead title='Locadex' actions={<NewJobButton />} nav={<ViewNav tabs={tabs} activeKey={tab} />} />
      {tab === 'skills' ? <SkillList /> : <Runs runs={orgRuns(orgId)} showsProjects />}
    </div>
  );
}

/** A project's Locadex: the skills it runs and its runs, or the whole org's in place. */
export function ProjectLocadexView({
  orgId,
  projectId,
  tab,
  orgView,
}: {
  orgId: string;
  projectId: string;
  tab: 'skills' | 'runs';
  orgView: boolean;
}) {
  const base = `${BASE}/project/${projectId}/automations`;
  const query = orgView ? '?scope=org' : '';
  const tabs = [
    { key: 'skills', label: 'Skills', href: `${base}${query}` },
    { key: 'runs', label: 'Runs', href: `${base}/runs${query}` },
  ];
  const runs = orgView ? orgRuns(orgId) : orgRuns(orgId).filter((run) => run.projectIds.includes(projectId));
  let body;
  if (tab === 'runs') body = <Runs key={String(orgView)} runs={runs} showsProjects={orgView} />;
  else if (orgView) body = <SkillList />;
  else body = <ProjectSkills projectId={projectId} runs={runs} />;
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Locadex'
        scope={<ScopeToggle orgView={orgView} />}
        actions={<NewJobButton />}
        nav={<ViewNav tabs={tabs} activeKey={tab} />}
      />
      {body}
    </div>
  );
}
