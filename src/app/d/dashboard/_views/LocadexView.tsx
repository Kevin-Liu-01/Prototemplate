'use client';

import Link from 'next/link';

import ActivityFeed from '../_components/ActivityFeed';
import AgentBoxes from '../_components/AgentBoxes';
import AgentMark from '../_components/AgentMark';
import AgentStatus from '../_components/AgentStatus';
import ChatSession from '../_components/ChatSession';
import ChatStart from '../_components/ChatStart';
import { GROUP, GROUP_ROWS, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import FactList, { type Fact } from '../_components/FactList';
import LocadexHeader from '../_components/LocadexHeader';
import RoutineCard from '../_components/RoutineCard';
import StatusDot from '../_components/StatusDot';
import {
  CONVERSATIONS,
  LOCADEX_AGENTS,
  RUNS,
  RUN_STATUS_NAMES,
  TRIGGER_NAMES,
  agentRoutines,
  formatDuration,
  formatStamp,
  locadexActivity,
  locadexNeedsYou,
  runAgent,
  runSteps,
  runTitle,
  type LocadexReach,
  type RunRow,
} from '../_lib/fixtures';
import { locadexHref, type LocadexKeep } from '../_lib/routes';
import { RUN_STATUS_TONE, STEP_STATUS_NAMES, STEP_STATUS_TONE } from '../_lib/runLabels';
import { projectNames } from '../_lib/workspace';

/** What a Locadex page reads, and the query its links carry to stay there. */
type Place = { reach: LocadexReach; keep: LocadexKeep };

/** Locadex's home: its agents and what each is doing, a job to hand it, the runs waiting on a person, and everything it has done. */
function LocadexHome({ reach, keep, message }: Place & { message: string }) {
  const needsYou = locadexNeedsYou(reach);
  const showsProjects = reach.projectId === undefined;
  return (
    <div className='flex flex-col gap-12'>
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Agents</h2>
        <AgentBoxes reach={reach} keep={keep} />
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Ask Locadex</h2>
        <ChatStart
          key={`${reach.orgId}:${reach.projectId}:${message}`}
          orgId={reach.orgId}
          projectId={reach.projectId}
          initialMessage={message}
        />
      </section>
      {needsYou.length > 0 ? (
        <section className='flex flex-col gap-3' data-testid='locadex-needs-you'>
          <h2 className={SECTION_LABEL}>Needs you</h2>
          <ActivityFeed items={needsYou} keep={keep} showsProjects={showsProjects} paged={false} />
        </section>
      ) : null}
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Activity</h2>
        <ActivityFeed
          key={`${reach.orgId}:${reach.projectId}`}
          items={locadexActivity(reach)}
          keep={keep}
          showsProjects={showsProjects}
          empty='Nothing yet. Ask Locadex for something, or turn on one of its agents’ routines.'
        />
      </section>
    </div>
  );
}

/** One agent: what it does, a job for it already written in, the routines that run it on their own, and its runs. */
function AgentPage({ reach, keep, agentKey }: Place & { agentKey: string }) {
  const agent = LOCADEX_AGENTS.find((candidate) => candidate.key === agentKey);
  if (!agent) return null;
  const own = agentRoutines(agent, reach);
  return (
    <article className='flex flex-col gap-12'>
      <header className='flex items-center gap-4'>
        <span className='bg-background text-foreground grid size-14 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)'>
          <AgentMark letter={agent.letter} className='size-9' />
        </span>
        <div className='flex min-w-0 flex-col gap-1'>
          <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
            <h2 className='text-[24px] font-medium tracking-[-0.02em]'>{agent.name}</h2>
            <AgentStatus routines={own} small />
          </div>
          <p className='text-(--ink-2) text-[15px] leading-snug'>{agent.goal}</p>
        </div>
      </header>
      <section className='flex flex-col gap-3'>
        <h3 className={SECTION_LABEL}>Ask {agent.name}</h3>
        <ChatStart
          key={`${reach.orgId}:${reach.projectId}:${agent.key}`}
          orgId={reach.orgId}
          projectId={reach.projectId}
          initialMessage={agent.job}
        />
      </section>
      <section className='flex flex-col gap-3'>
        <h3 className={SECTION_LABEL}>Routines</h3>
        {own.length > 0 ? (
          <ul className='flex flex-col gap-3'>
            {own.map((routine) => (
              <RoutineCard key={routine.id} routine={routine} />
            ))}
          </ul>
        ) : (
          <p className='text-(--ink-2) px-1 text-[14px]'>
            {agent.workflows
              ? `${agent.name} has no routines ${reach.projectId ? 'in this project' : 'in this organization'} yet.`
              : `${agent.name} works when you ask it to.`}
          </p>
        )}
      </section>
      {agent.workflows ? (
        <section className='flex flex-col gap-3'>
          <h3 className={SECTION_LABEL}>Runs</h3>
          <ActivityFeed
            key={`${reach.orgId}:${reach.projectId}:${agent.key}`}
            items={locadexActivity(reach, agent.key)}
            keep={keep}
            showsProjects={reach.projectId === undefined}
            empty={`${agent.name} has not run yet.`}
          />
        </section>
      ) : null}
    </article>
  );
}

function runFacts(run: RunRow, keep: LocadexKeep): Fact[] {
  const agent = runAgent(run);
  const facts: (Fact | null)[] = [
    agent
      ? {
          key: 'agent',
          label: 'Agent',
          value: (
            <Link
              href={locadexHref(`agents/${agent.key}`, keep)}
              className='hover:text-(--ink-2) underline decoration-(--hair) underline-offset-4'
            >
              {agent.name}
            </Link>
          ),
        }
      : null,
    run.projectIds.length > 0 ? { key: 'projects', label: 'Projects', value: projectNames(run.projectIds) } : null,
    run.triggerType ? { key: 'trigger', label: 'Started by', value: TRIGGER_NAMES[run.triggerType] } : null,
    run.startedAt ? { key: 'started', label: 'Started', value: formatStamp(run.startedAt) } : null,
    run.durationMs === null
      ? null
      : { key: 'duration', label: 'Took', value: <span className='tabular-nums'>{formatDuration(run.durationMs)}</span> },
    run.branch ? { key: 'branch', label: 'Branch', value: <code className='text-[14px]'>{run.branch}</code> } : null,
    run.prNumber === null
      ? null
      : { key: 'pr', label: 'Pull request', value: <span className='tabular-nums'>#{run.prNumber}</span> },
  ];
  return facts.filter((fact) => fact !== null);
}

/** One routine run: which agent ran it, how it went, what it touched, and each step it took. */
function RunPage({ keep, runId }: { keep: LocadexKeep; runId: string }) {
  const run = RUNS.find((candidate) => candidate.id === runId);
  if (!run) return null;
  const agent = runAgent(run);
  const steps = runSteps(run);
  return (
    <article className='flex flex-col gap-10'>
      <header className='flex items-center gap-4'>
        <span className='bg-background text-foreground grid size-12 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)'>
          {agent ? <AgentMark letter={agent.letter} className='size-8' /> : null}
        </span>
        <div className='flex min-w-0 flex-col gap-1'>
          <h2 className='truncate text-[24px] font-medium tracking-[-0.02em]'>{runTitle(run)}</h2>
          <StatusDot tone={RUN_STATUS_TONE[run.status]}>{RUN_STATUS_NAMES[run.status]}</StatusDot>
        </div>
      </header>
      {run.error ? (
        <p
          role='status'
          className={`${GROUP} px-4 py-3.5 text-[14px] whitespace-pre-wrap ${run.status === 'FAILED' ? 'text-status-error' : ''}`}
        >
          {run.error}
        </p>
      ) : null}
      <FactList facts={runFacts(run, keep)} />
      <section className='flex flex-col gap-3'>
        <h3 className={SECTION_LABEL}>Steps</h3>
        <ol className={GROUP_ROWS} data-testid='locadex-run-steps'>
          {steps.map((step) => (
            <li key={step.id} className='flex flex-col gap-1 py-3.5'>
              <div className='flex items-center gap-4'>
                <span className='min-w-0 flex-1 truncate text-[15px]'>{step.name}</span>
                <StatusDot tone={STEP_STATUS_TONE[step.status]} small>
                  {STEP_STATUS_NAMES[step.status]}
                  {step.durationMs === null ? null : (
                    <span className='text-(--titanium) tabular-nums'>{formatDuration(step.durationMs)}</span>
                  )}
                </StatusDot>
              </div>
              {step.error ? <p className='text-status-error text-[13px]'>{step.error}</p> : null}
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

/** Locadex's own place, read like Context: an org with every project's work, or one project's (the whole org's with `orgView`). Its head, then its home, an agent, a run, a conversation or its secrets. */
export default function LocadexView({
  reach,
  keep,
  orgView,
  page,
  id,
  message,
}: Place & {
  orgView: boolean;
  page: 'home' | 'agent' | 'run' | 'conversation' | 'secrets';
  id: string | null;
  message: string;
}) {
  const session = page === 'conversation' ? CONVERSATIONS.find((chat) => chat.id === id) : undefined;
  let body;
  if (page === 'agent' && id) body = <AgentPage reach={reach} keep={keep} agentKey={id} />;
  else if (page === 'run' && id) body = <RunPage keep={keep} runId={id} />;
  else if (session) {
    body = (
      <div className='flex flex-col gap-6 lg:min-h-[calc(100dvh-15rem)]'>
        <ChatSession key={session.id} sessionId={session.id} status={session.status} />
      </div>
    );
  } else if (page === 'secrets') {
    body = (
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Secrets</h2>
        <EmptyState>Secrets are not part of the v1 prototype yet.</EmptyState>
      </section>
    );
  } else body = <LocadexHome reach={reach} keep={keep} message={message} />;
  return (
    <div className='flex flex-col gap-10'>
      <LocadexHeader keep={keep} orgView={orgView} />
      {body}
    </div>
  );
}
