import Link from 'next/link';

import { LOCADEX_SKILLS, agentRoutines } from '../_lib/fixtures';
import { agentHref } from '../_lib/routes';
import AgentStatus from './AgentStatus';
import { GROUP } from './controls';
import SkillMark from './SkillMark';

/** Every Locadex agent as a box that opens its page: its mark, what it does, and what it is doing now. */
export default function AgentBoxes({ orgId }: { orgId: string }) {
  return (
    <div className='@container'>
      <ul className='grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-3'>
        {LOCADEX_SKILLS.map((skill) => (
          <li key={skill.key}>
            <Link
              href={agentHref(orgId, skill.key)}
              data-testid={`locadex-agent-box-${skill.key}`}
              className={`${GROUP} gt-press focus-visible:ring-ring flex h-full flex-col gap-3 p-4 transition-shadow duration-(--dur-fast) outline-none hover:shadow-(--chip-shadow) focus-visible:ring-2`}
            >
              <div className='flex items-center gap-3'>
                <span className='bg-background text-foreground grid size-11 shrink-0 place-items-center rounded-md shadow-(--chip-shadow)'>
                  <SkillMark letter={skill.letter} className='size-7' />
                </span>
                <div className='flex min-w-0 flex-col'>
                  <h3 className='text-[15px] font-medium tracking-[-0.01em]'>{skill.name}</h3>
                  <AgentStatus routines={agentRoutines(skill, orgId)} small />
                </div>
              </div>
              <p className='text-(--ink-2) text-[13px] leading-snug'>{skill.goal}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
