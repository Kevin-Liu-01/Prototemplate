'use client';

import { ChevronDown, GitBranch } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';

import { GROUP, MENU, MENU_ITEM, SECONDARY, stay } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';
import ViewNav from '../_components/ViewNav';
import { BRANCHES, formatDay, projectFiles, type FileLocaleState, type ProjectFileRow } from '../_lib/fixtures';
import { BASE } from '../_lib/routes';
import { WORKSPACE } from '../_lib/workspace';

const STATE: Record<FileLocaleState, { label: string; dot: string }> = {
  approved: { label: 'Approved', dot: 'bg-status-success' },
  translated: { label: 'Translated', dot: 'bg-(--accent-ink)' },
  in_progress: { label: 'In progress', dot: 'bg-status-in-progress' },
  missing: { label: 'Not translated', dot: 'bg-(--hair)' },
};

function Legend() {
  return (
    <ul className='text-(--ink-2) flex flex-wrap gap-x-4 gap-y-1 px-1 text-[13px]'>
      {Object.entries(STATE).map(([state, { label, dot }]) => (
        <li key={state} className='inline-flex items-center gap-1.5'>
          <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}

function LocaleStates({ locales }: { locales: ProjectFileRow['locales'] }) {
  if (locales.length === 0) return <span className='text-(--titanium) text-[14px]'>No target locales</span>;
  return (
    <ul className='flex flex-wrap gap-1'>
      {locales.map(({ locale, state }) => (
        <li
          key={locale}
          title={STATE[state].label}
          className={`inline-flex items-center gap-1 rounded-md bg-(--chip) px-2 font-mono text-[12px] leading-5 shadow-(--chip-shadow) ${state === 'missing' ? 'text-(--titanium)' : ''}`}
        >
          <span aria-hidden className={`size-1.5 rounded-full ${STATE[state].dot}`} />
          {locale}
          <span className='sr-only'>{STATE[state].label}</span>
        </li>
      ))}
    </ul>
  );
}

/** A branch's files and each target locale's state. */
function FileTable({ files }: { files: ProjectFileRow[] }) {
  return (
    <div className='flex flex-col gap-3'>
      <Legend />
      <div className={`${GROUP} overflow-x-auto px-4`}>
        <table className='w-full text-left text-[15px]'>
          <thead className='text-(--titanium) text-[13px]'>
            <tr>
              <th className='py-3 pr-4 font-normal'>File</th>
              <th className='py-3 pr-4 font-normal'>Locales</th>
              <th className='hidden py-3 text-right font-normal sm:table-cell'>Updated</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.fileId} className='border-t border-(--hair-soft) align-top'>
                <td className='py-3.5 pr-4'>
                  <a
                    href='#'
                    onClick={stay}
                    className='focus-visible:ring-ring block max-w-40 truncate rounded-md outline-none hover:underline focus-visible:ring-2 sm:max-w-72'
                  >
                    {file.name}
                  </a>
                  <span className='text-(--titanium) font-mono text-[12px]'>{file.format}</span>
                </td>
                <td className='py-3.5 pr-4'>
                  <LocaleStates locales={file.locales} />
                </td>
                <td className='text-(--ink-2) hidden py-3.5 text-right text-[14px] whitespace-nowrap tabular-nums sm:table-cell'>
                  {formatDay(file.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Which branch's files the list shows; the first branch is the default and drops out of the address. */
function BranchSelect({ branch, branches }: { branch: string; branches: readonly string[] }) {
  const pathname = usePathname();
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label='Branch'
        className='gt-press focus-visible:ring-ring flex h-9 w-fit max-w-64 items-center gap-2 rounded-md bg-(--group) px-4 text-[14px] ring-1 ring-(--group-ring) outline-none ring-inset focus-visible:ring-2'
      >
        <GitBranch aria-hidden className='text-(--titanium) size-4 shrink-0' />
        <span className='truncate font-mono text-[13px]'>{branch}</span>
        <ChevronDown aria-hidden className='text-(--titanium) size-3.5 shrink-0' />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align='start' sideOffset={4} className={`${MENU} min-w-48`}>
          {branches.map((name, index) => (
            <DropdownMenu.Item key={name} asChild className={MENU_ITEM}>
              <Link
                href={index === 0 ? pathname : `${pathname}?branch=${encodeURIComponent(name)}`}
                replace
                scroll={false}
                aria-current={name === branch ? true : undefined}
                className='font-mono text-[13px] aria-[current=true]:text-foreground'
              >
                {name}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function Files({ projectId, branch }: { projectId: string; branch: string | null }) {
  const project = WORKSPACE.projects.find((candidate) => candidate.id === projectId);
  const branches = BRANCHES[projectId] ?? ['main'];
  const active = branch && branches.includes(branch) ? branch : (branches[0] ?? 'main');
  const files = projectFiles(projectId, active, project?.locales ?? []);
  return (
    <div className='flex flex-col gap-4'>
      {branches.length > 1 ? <BranchSelect branch={active} branches={branches} /> : null}
      {files.length === 0 ? (
        <EmptyState>No files yet. Translate files here, or push them with the CLI or an integration.</EmptyState>
      ) : (
        <FileTable files={files} />
      )}
    </div>
  );
}

/** A project's translations: its files at a branch head with each locale's state, and how they are delivered. */
export default function TranslationsView({
  projectId,
  tab,
  branch,
}: {
  projectId: string;
  tab: 'files' | 'delivery';
  branch: string | null;
}) {
  const base = `${BASE}/project/${projectId}/translations`;
  const tabs = [
    { key: 'files', label: 'Files', href: base },
    { key: 'delivery', label: 'Delivery', href: `${base}/delivery` },
  ];
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Translations'
        actions={
          <Link href={`${BASE}/project/${projectId}/translate`} className={SECONDARY}>
            Translate files
          </Link>
        }
        nav={<ViewNav tabs={tabs} activeKey={tab} />}
      />
      {tab === 'files' ? (
        <Files projectId={projectId} branch={branch} />
      ) : (
        <EmptyState>Delivery is not part of the v1 prototype yet.</EmptyState>
      )}
    </div>
  );
}
