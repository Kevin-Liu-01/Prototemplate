import Link from 'next/link';

import { LOCADEX_AGENTS, agentRoutines, type LocadexReach } from '../_lib/fixtures';
import { locadexHref, type LocadexKeep } from '../_lib/routes';
import AgentMark from './AgentMark';
import AgentStatus from './AgentStatus';
import { GROUP } from './controls';

/** Every Locadex agent as a box that opens its page: its mark, what it does, and what it is doing now. */
export default function AgentBoxes({ reach, keep }: { reach: LocadexReach; keep: LocadexKeep }) {
  return (
    <div className='@container'>
      <ul className='grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-3'>
        {LOCADEX_AGENTS.map((agent) => (
          <li key={agent.key}>
            <Link
              href={locadexHref(`agents/${agent.key}`, keep)}
              data-testid={`locadex-agent-box-${agent.key}`}
              className={`${GROUP} gt-press focus-visible:ring-ring flex h-full flex-col gap-3 p-4 transition-shadow duration-(--dur-fast) outline-none hover:shadow-(--chip-shadow) focus-visible:ring-2`}
            >
              <div className='flex items-center gap-3'>
                <span className='bg-background text-foreground grid size-11 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)'>
                  <AgentMark letter={agent.letter} className='size-7' />
                </span>
                <div className='flex min-w-0 flex-col'>
                  <h3 className='text-[15px] font-medium tracking-[-0.01em]'>{agent.name}</h3>
                  <AgentStatus routines={agentRoutines(agent, reach)} small />
                </div>
              </div>
              <p className='text-(--ink-2) text-[13px] leading-snug'>{agent.goal}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
