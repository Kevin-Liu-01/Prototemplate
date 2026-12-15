import type { ContextGroupRow } from '../_lib/fixtures';
import { projectNames } from '../_lib/workspace';
import { ROW_LINK, stay } from './controls';
import Monogram from './Monogram';
import { plural } from './OrgRow';
import RowChevron from './RowChevron';
import RowList from './RowList';

/** Context groups as rows that would open their glossary; `rank` numbers them in the order a project applies them. */
export default function ContextGroupRows({ groups, rank = false }: { groups: ContextGroupRow[]; rank?: boolean }) {
  return (
    <RowList>
      {groups.map((group, index) => (
        <a key={group.id} href='#' onClick={stay} data-plate-key={group.id} className={ROW_LINK}>
          {rank ? (
            <span className='text-(--titanium) grid size-6 shrink-0 place-items-center text-[13px] tabular-nums'>
              {index + 1}
            </span>
          ) : (
            <Monogram id={group.id} name={group.name} />
          )}
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='flex min-w-0 items-center gap-2'>
              <span className='truncate'>{group.name}</span>
              {group.autoUpdate ? (
                <span className='text-(--ink-2) shrink-0 rounded-md bg-(--accent-soft) px-2 text-[12px] leading-5'>
                  Learns
                </span>
              ) : null}
            </span>
            {group.projectIds.length > 0 ? (
              <span className='text-(--titanium) truncate text-[13px]'>{projectNames(group.projectIds)}</span>
            ) : null}
          </span>
          <span className='text-(--ink-2) hidden text-[14px] tabular-nums sm:inline'>
            {plural(group.glossaryCount, 'term', 'terms', 'No terms')}
            <span aria-hidden className='text-(--titanium) px-1.5'>
              ·
            </span>
            {plural(group.promptCount, 'prompt', 'prompts', 'No prompts')}
          </span>
          <RowChevron />
        </a>
      ))}
    </RowList>
  );
}
