'use client';

import { MessageSquare, Play } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import ChatSession from '../_components/ChatSession';
import AgentBoxes from '../_components/AgentBoxes';
import AgentStatus from '../_components/AgentStatus';
import AutomationCard from '../_components/AutomationCard';
import ChatStart from '../_components/ChatStart';
import { GROUP, PRIMARY, SECONDARY, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import LocadexDesk from '../_components/LocadexDesk';
import LocadexMark from '../_components/LocadexMark';
import PageHead from '../_components/PageHead';
import Pill from '../_components/Pill';
import RunTable from '../_components/RunTable';
import ScopeToggle from '../_components/ScopeToggle';
import SearchField from '../_components/SearchField';
import SkillMark from '../_components/SkillMark';
import ViewNav from '../_components/ViewNav';
import {
  AUTOMATIONS,
  CONVERSATIONS,
  LOCADEX_SKILLS,
  RUNS,
  RUN_TYPE_NAMES,
  agentRoutines,
  type RunRow,
  type TemplateKind,
} from '../_lib/fixtures';
import { BASE, locadexHref } from '../_lib/routes';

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

/** Locadex's agents as cards: what each does, a button that opens a conversation with it, and whether it already runs on every change. */
function SkillList({ orgId, configured = [] }: { orgId: string; configured?: readonly TemplateKind[] }) {
  return (
    <div className='@container'>
      <ul className='grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-3'>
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
              <Link href={locadexHref(orgId, skill.job)} className={`${SECONDARY} h-8 px-3 text-[13px]`}>
                <MessageSquare aria-hidden className='size-3.5' />
                Talk
              </Link>
              {skill.template && configured.includes(skill.template) ? <Pill tone='good'>On every change</Pill> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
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

/** The agents with the ones this project runs on every change marked, then its five latest runs. */
function ProjectAgents({ orgId, projectId, runs }: { orgId: string; projectId: string; runs: RunRow[] }) {
  const configured = AUTOMATIONS.filter((automation) => automation.projectId === projectId).map(
    (automation) => automation.template
  );
  return (
    <div className='flex flex-col gap-10'>
      <SkillList orgId={orgId} configured={configured} />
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

/** A new conversation: what Locadex should do, and under it the agents, each a conversation of its own to start. */
function NewConversation({ orgId, message }: { orgId: string; message: string }) {
  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col items-center gap-3 text-center'>
        <LocadexMark className='size-9' />
        <h2 className='text-[24px] font-medium tracking-[-0.02em]'>What should Locadex do?</h2>
      </div>
      <ChatStart key={message} orgId={orgId} initialMessage={message} />
      <section className='flex flex-col gap-2.5'>
        <h3 className={SECTION_LABEL}>Agents</h3>
        <AgentBoxes orgId={orgId} />
      </section>
    </div>
  );
}

/** A new conversation with one agent: its job already written in, and under it the automations that run it on their own. */
function AgentPage({ orgId, agentKey }: { orgId: string; agentKey: string }) {
  const skill = LOCADEX_SKILLS.find((candidate) => candidate.key === agentKey);
  if (!skill) return null;
  const own = agentRoutines(skill, orgId);
  return (
    <article className='flex flex-col gap-10'>
      <header className='flex flex-col items-center gap-3 text-center'>
        <span className='bg-background text-foreground grid size-14 place-items-center rounded-md shadow-(--chip-shadow)'>
          <SkillMark letter={skill.letter} className='size-9' />
        </span>
        <div className='flex flex-col items-center gap-1'>
          <h2 className='text-[24px] font-medium tracking-[-0.02em]'>{skill.name}</h2>
          <p className='text-(--ink-2) max-w-md text-[15px] leading-snug'>{skill.goal}</p>
          <AgentStatus routines={own} small />
        </div>
      </header>
      <ChatStart key={skill.key} orgId={orgId} initialMessage={skill.job} />
      <section className='flex flex-col gap-2.5'>
        <h3 className={SECTION_LABEL}>Automations</h3>
        {own.length > 0 ? (
          <ul className='flex flex-col gap-3'>
            {own.map((routine) => (
              <AutomationCard key={routine.id} routine={routine} />
            ))}
          </ul>
        ) : (
          <p className='text-(--ink-2) px-1 text-[14px]'>
            {skill.workflows
              ? `${skill.name} has no automation in this organization yet. Set one up from a project’s Locadex tab.`
              : `${skill.name} works when you ask it to.`}
          </p>
        )}
      </section>
    </article>
  );
}

/** An org's Locadex: the chat with its conversations and agents, its runs, and its secrets. */
export function OrgLocadexView({
  orgId,
  tab,
  sessionId,
  agentKey,
  message,
}: {
  orgId: string;
  tab: 'chat' | 'runs' | 'secrets';
  sessionId: string | null;
  agentKey: string | null;
  message: string;
}) {
  const base = `${BASE}/org/${orgId}/locadex`;
  const tabs = [
    { key: 'chat', label: 'Chat', href: base },
    { key: 'runs', label: 'Runs', href: `${base}/runs` },
    { key: 'secrets', label: 'Secrets', href: `${base}/secrets` },
  ];
  let body;
  const session = CONVERSATIONS.find((chat) => chat.id === sessionId && chat.orgId === orgId);
  if (tab === 'chat') {
    let pane;
    if (session) pane = <ChatSession key={session.id} sessionId={session.id} status={session.status} />;
    else if (agentKey) pane = <AgentPage orgId={orgId} agentKey={agentKey} />;
    else pane = <NewConversation orgId={orgId} message={message} />;
    body = (
      <LocadexDesk orgId={orgId} sessionId={session?.id ?? null} onAgent={agentKey !== null}>
        {pane}
      </LocadexDesk>
    );
  } else if (tab === 'runs') body = <Runs runs={orgRuns(orgId)} showsProjects />;
  else body = <EmptyState>Secrets are not part of the v1 prototype yet.</EmptyState>;
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Locadex'
        scope={<ScopeToggle orgView projectPage={tab === 'runs' ? 'automations/runs' : 'automations'} />}
        nav={<ViewNav tabs={tabs} activeKey={tab} />}
      />
      {body}
    </div>
  );
}

/** A project's Locadex: the agents it runs and its runs, or the whole org's in place. */
export function ProjectLocadexView({
  orgId,
  projectId,
  tab,
  orgView,
}: {
  orgId: string;
  projectId: string;
  tab: 'agents' | 'runs';
  orgView: boolean;
}) {
  const base = `${BASE}/project/${projectId}/automations`;
  const query = orgView ? '?scope=org' : '';
  const tabs = [
    { key: 'agents', label: 'Agents', href: `${base}${query}` },
    { key: 'runs', label: 'Runs', href: `${base}/runs${query}` },
  ];
  const runs = orgView ? orgRuns(orgId) : orgRuns(orgId).filter((run) => run.projectIds.includes(projectId));
  let body;
  if (tab === 'runs') body = <Runs key={String(orgView)} runs={runs} showsProjects={orgView} />;
  else if (orgView) body = <SkillList orgId={orgId} />;
  else body = <ProjectAgents orgId={orgId} projectId={projectId} runs={runs} />;
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Locadex'
        scope={<ScopeToggle orgView={orgView} projectPage={tab === 'runs' ? 'automations/runs' : 'automations'} />}
        actions={<NewJobButton />}
        nav={<ViewNav tabs={tabs} activeKey={tab} />}
      />
      {body}
    </div>
  );
}
