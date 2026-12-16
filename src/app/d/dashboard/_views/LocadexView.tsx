'use client';

import { Ban, Check, CircleX, LoaderCircle, MessageSquare, Play } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import ChatStart from '../_components/ChatStart';
import { GROUP, PRIMARY, ROW_LINK, SECONDARY, SECTION_LABEL, stay } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';
import Pill from '../_components/Pill';
import RowList from '../_components/RowList';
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
  formatDay,
  type ChatStatus,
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
            <Link href={locadexHref(orgId, skill.job)} className={`${SECONDARY} h-8 px-3 text-[13px]`}>
              <MessageSquare aria-hidden className='size-3.5' />
              Talk
            </Link>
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

const CHAT_STATUS: Record<ChatStatus, { label: string; tone: string; icon: ReactNode }> = {
  working: { label: 'Working', tone: 'text-status-in-progress', icon: <LoaderCircle aria-hidden className='size-3.5 animate-spin' /> },
  idle: { label: 'Ready', tone: 'text-status-success', icon: <Check aria-hidden className='size-3.5' /> },
  failed: { label: 'Failed', tone: 'text-status-error', icon: <CircleX aria-hidden className='size-3.5' /> },
  stopped: { label: 'Stopped', tone: 'text-(--titanium)', icon: <Ban aria-hidden className='size-3.5' /> },
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='flex flex-col gap-2.5'>
      <h2 className={SECTION_LABEL}>{title}</h2>
      {children}
    </section>
  );
}

/** Locadex in one place: what to ask it, the agents that run on their own and take questions, and the conversations so far. */
function Agents({ orgId, message }: { orgId: string; message: string }) {
  const conversations = CONVERSATIONS.filter((chat) => chat.orgId === orgId);
  return (
    <div className='flex flex-col gap-10'>
      <ChatStart key={message} orgId={orgId} initialMessage={message} />
      <Section title='Agents'>
        <SkillList orgId={orgId} />
      </Section>
      {conversations.length > 0 ? (
        <Section title='Conversations'>
          <RowList>
            {conversations.map((chat) => {
              const status = CHAT_STATUS[chat.status];
              return (
                <a key={chat.id} href='#' onClick={stay} data-plate-key={chat.id} className={ROW_LINK}>
                  <span className='min-w-0 flex-1 truncate'>{chat.title}</span>
                  <span className='text-(--titanium) hidden text-[14px] tabular-nums sm:inline'>{formatDay(chat.createdAt)}</span>
                  <span className={`flex w-24 items-center gap-1.5 text-[14px] ${status.tone}`}>
                    {status.icon}
                    {status.label}
                  </span>
                </a>
              );
            })}
          </RowList>
        </Section>
      ) : null}
    </div>
  );
}

/** An org's Locadex: the composer, its agents and conversations, its runs, and its secrets. */
export function OrgLocadexView({ orgId, tab, message }: { orgId: string; tab: 'agents' | 'runs' | 'secrets'; message: string }) {
  const base = `${BASE}/org/${orgId}/locadex`;
  const tabs = [
    { key: 'agents', label: 'Agents', href: base },
    { key: 'runs', label: 'Runs', href: `${base}/runs` },
    { key: 'secrets', label: 'Secrets', href: `${base}/secrets` },
  ];
  let body;
  if (tab === 'agents') body = <Agents orgId={orgId} message={message} />;
  else if (tab === 'runs') body = <Runs runs={orgRuns(orgId)} showsProjects />;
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
