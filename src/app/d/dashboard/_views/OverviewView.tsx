import FactList from '../_components/FactList';
import PageHead from '../_components/PageHead';
import { WORKSPACE, localeName } from '../_lib/workspace';

function OnOff({ on }: { on: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${on ? '' : 'text-(--ink-2)'}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${on ? 'bg-(--accent-ink)' : 'bg-(--hair)'}`} />
      {on ? 'On' : 'Off'}
    </span>
  );
}

/** A project's facts: its locales, its delivery and review switches, and its ID. */
export default function OverviewView({ projectId }: { projectId: string }) {
  const project = WORKSPACE.projects.find((candidate) => candidate.id === projectId);
  if (!project) return null;
  return (
    <div className='flex flex-col gap-6'>
      <PageHead title={project.name} />
      <FactList
        facts={[
          {
            key: 'source',
            label: 'Source locale',
            value: <span suppressHydrationWarning>{localeName(project.sourceLocale)}</span>,
          },
          {
            key: 'targets',
            label: 'Target locales',
            value:
              project.locales.length === 0 ? (
                <span className='text-(--ink-2)'>None yet</span>
              ) : (
                <ul className='flex flex-wrap gap-1.5'>
                  {project.locales.map((locale) => (
                    <li
                      key={locale}
                      suppressHydrationWarning
                      className='rounded-md bg-(--chip) px-2.5 py-0.5 text-[14px] shadow-(--chip-shadow)'
                    >
                      {localeName(locale)}
                    </li>
                  ))}
                </ul>
              ),
          },
          { key: 'cdn', label: 'CDN delivery', value: <OnOff on={project.cdnEnabled} /> },
          { key: 'context', label: 'Context', value: <OnOff on={project.contextEnabled} /> },
          { key: 'auto-approve', label: 'Auto-approve', value: <OnOff on={project.autoApprove} /> },
          { key: 'id', label: 'Project ID', value: <code className='font-mono text-[14px]'>{project.id}</code> },
        ]}
      />
    </div>
  );
}
