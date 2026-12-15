import { AUTOMATION_TEMPLATES, type TemplateKind } from '../_lib/fixtures';
import { ROW_LINK, stay } from './controls';
import RowChevron from './RowChevron';
import RowList from './RowList';

/** The automations Locadex offers; one already set up carries a Configured mark. */
export default function TemplateRows({ configured = [] }: { configured?: readonly TemplateKind[] }) {
  return (
    <RowList>
      {AUTOMATION_TEMPLATES.map((template) => (
        <a key={template.kind} href='#' onClick={stay} data-plate-key={template.kind} className={ROW_LINK}>
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='flex min-w-0 items-center gap-2'>
              <span className='truncate'>{template.title}</span>
              {configured.includes(template.kind) ? (
                <span className='text-(--ink-2) shrink-0 rounded-md bg-(--accent-soft) px-2 text-[12px] leading-5'>
                  Configured
                </span>
              ) : null}
            </span>
            <span className='text-(--titanium) text-[13px]'>{template.preset}</span>
          </span>
          <RowChevron />
        </a>
      ))}
    </RowList>
  );
}
