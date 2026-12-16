'use client';

import { Check, ChevronsUpDown } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import { Fragment, type ReactNode } from 'react';

import { BASE, groupOrgs, levelHref, scopeChain, type Level } from '../_lib/routes';
import { useMatch } from '../_lib/useMatch';
import { WORKSPACE } from '../_lib/workspace';
import { MENU, MENU_ITEM, MENU_LABEL, MENU_SEPARATOR } from './controls';
import Monogram from './Monogram';

const PRESS =
  'gt-press rounded-md outline-none transition-colors duration-(--dur-fast) ease-out hover:bg-(--plate-hover) focus-visible:ring-2 focus-visible:ring-ring';
const ROW = `${PRESS} flex min-w-0 items-center gap-2.5 px-2 py-1.5 text-left`;
const ARROWS = `${PRESS} text-(--titanium) hover:text-foreground grid size-8 shrink-0 place-items-center data-[state=open]:bg-(--plate-active) data-[state=open]:text-foreground`;
const CONTENT = `${MENU} max-h-[min(var(--radix-dropdown-menu-content-available-height),440px)] w-64`;

/** Each nested level's indent, and the elbow from its parent's monogram to its own. */
const DEPTH = [
  { pad: '', elbow: '' },
  { pad: 'pl-5', elbow: 'left-[19px]' },
  { pad: 'pl-10', elbow: 'left-[37px]' },
] as const;

const KIND_LABEL: Record<Level['kind'], string> = {
  enterprise: 'Enterprise',
  org: 'Organization',
  project: 'Project',
};

type LevelProps = { kind: string; tag?: string; entry: Level | null; size: 20 | 24 };

function LevelLabel({ kind, tag, entry, size }: LevelProps) {
  return (
    <>
      {entry ? <Monogram id={entry.id} name={entry.name} size={size} /> : null}
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='text-(--titanium) flex items-center gap-1.5 text-[11px] leading-4'>
          {kind}
          {tag ? (
            <span className='rounded-md bg-(--accent-soft) px-1 text-[10px] leading-[14px] font-medium text-(--accent-ink)'>{tag}</span>
          ) : null}
        </span>
        <span className='text-foreground truncate text-[14px] leading-5 font-medium'>
          {entry ? entry.name : 'Choose one'}
        </span>
      </span>
    </>
  );
}

/** One level: its name opens its home page, and the arrows beside it open the menu that switches it. With nothing chosen yet, the whole row opens the menu. */
function LevelRow({ onNavigate, ...label }: LevelProps & { onNavigate?: () => void }) {
  const arrows = <ChevronsUpDown aria-hidden className='size-3.5' />;
  if (!label.entry) {
    return (
      <DropdownMenu.Trigger className={`${ROW} w-full data-[state=open]:bg-(--plate-active)`}>
        <LevelLabel {...label} />
        <span className='text-(--titanium)'>{arrows}</span>
      </DropdownMenu.Trigger>
    );
  }
  return (
    <div className='flex items-center gap-0.5'>
      <Link
        href={levelHref(label.entry)}
        onClick={onNavigate}
        data-testid={`scope-home-${label.entry.kind}`}
        className={`${ROW} flex-1`}
      >
        <LevelLabel {...label} />
      </Link>
      <DropdownMenu.Trigger
        aria-label={`Switch ${label.entry.name}`}
        data-testid={`scope-switch-${label.entry.kind}`}
        className={ARROWS}
      >
        {arrows}
      </DropdownMenu.Trigger>
    </div>
  );
}

function Choice({
  entry,
  href,
  current,
  onNavigate,
}: {
  entry: { id: string; name: string };
  href: string;
  current: boolean;
  onNavigate?: () => void;
}) {
  return (
    <DropdownMenu.Item asChild className={MENU_ITEM} onSelect={onNavigate}>
      <Link href={href}>
        <Monogram id={entry.id} name={entry.name} size={20} />
        <span className='truncate'>{entry.name}</span>
        {current ? <Check aria-hidden className='ml-auto size-3.5' /> : null}
      </Link>
    </DropdownMenu.Item>
  );
}

function AllWorkspaces({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <DropdownMenu.Separator className={MENU_SEPARATOR} />
      <DropdownMenu.Item asChild className={MENU_ITEM} onSelect={onNavigate}>
        <Link href={BASE}>All workspaces</Link>
      </DropdownMenu.Item>
    </>
  );
}

function Menu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content align='end' sideOffset={4} className={CONTENT} aria-label={label}>
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

function EnterpriseMenu({ current, onNavigate }: { current: string | undefined; onNavigate?: () => void }) {
  return (
    <Menu label='Switch enterprise'>
      <DropdownMenu.Label className={MENU_LABEL}>Enterprises</DropdownMenu.Label>
      {WORKSPACE.enterprises.map((enterprise) => (
        <Choice
          key={enterprise.id}
          entry={enterprise}
          href={levelHref({ kind: 'enterprise', id: enterprise.id })}
          current={enterprise.id === current}
          onNavigate={onNavigate}
        />
      ))}
      <AllWorkspaces onNavigate={onNavigate} />
    </Menu>
  );
}

/** Every org, under the enterprise that holds it. */
function OrgMenu({ current, onNavigate }: { current: string | undefined; onNavigate?: () => void }) {
  return (
    <Menu label='Switch organization'>
      {groupOrgs().map((group, index) => (
        <Fragment key={group.enterprise?.id ?? 'standalone'}>
          {index > 0 ? <DropdownMenu.Separator className={MENU_SEPARATOR} /> : null}
          <DropdownMenu.Label className={`${MENU_LABEL} truncate`}>
            {group.enterprise ? `In ${group.enterprise.name}` : 'Organizations'}
          </DropdownMenu.Label>
          {group.orgs.map((org) => (
            <Choice
              key={org.id}
              entry={org}
              href={levelHref({ kind: 'org', id: org.id })}
              current={org.id === current}
              onNavigate={onNavigate}
            />
          ))}
        </Fragment>
      ))}
      <AllWorkspaces onNavigate={onNavigate} />
    </Menu>
  );
}

function ProjectMenu({ org, current, onNavigate }: { org: Level; current: string; onNavigate?: () => void }) {
  return (
    <Menu label='Switch project'>
      <DropdownMenu.Label className={MENU_LABEL}>Projects in {org.name}</DropdownMenu.Label>
      {WORKSPACE.projects
        .filter((project) => project.orgId === org.id)
        .map((project) => (
          <Choice
            key={project.id}
            entry={project}
            href={levelHref({ kind: 'project', id: project.id })}
            current={project.id === current}
            onNavigate={onNavigate}
          />
        ))}
    </Menu>
  );
}

const CARD = 'flex flex-col rounded-md bg-(--chip) p-1 shadow-(--chip-shadow)';

/** Where the reader is: the enterprise on its own pages, otherwise the org and the project inside it, with the org tagged when an enterprise holds it. Each name opens its level's home page; the arrows beside it switch the level. */
export default function ScopeSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const { scope } = useMatch();
  const chain = scopeChain(scope);
  const org = chain.find((level) => level.kind === 'org');
  const inEnterprise = chain.some((level) => level.kind === 'enterprise');
  const levels = scope.kind === 'enterprise' ? chain : chain.filter((level) => level.kind !== 'enterprise');

  if (chain.length === 0) {
    return (
      <div className={CARD}>
        <DropdownMenu.Root modal={false}>
          <LevelRow kind='Workspace' entry={null} size={24} />
          <OrgMenu current={undefined} onNavigate={onNavigate} />
        </DropdownMenu.Root>
      </div>
    );
  }

  return (
    <div className={CARD}>
      {levels.map((level, depth) => {
        const indent = DEPTH[depth] ?? DEPTH[2];
        return (
          <div key={level.kind} className={`relative ${indent.pad}`}>
            {depth > 0 ? (
              <span
                aria-hidden
                className={`absolute -top-3 h-9 w-2 rounded-bl-md border-b border-l border-(--hair) ${indent.elbow}`}
              />
            ) : null}
            <DropdownMenu.Root modal={false}>
              <LevelRow
                kind={KIND_LABEL[level.kind]}
                tag={level.kind === 'org' && inEnterprise ? 'Enterprise' : undefined}
                entry={level}
                size={depth === 0 ? 24 : 20}
                onNavigate={onNavigate}
              />
              {level.kind === 'enterprise' ? (
                <EnterpriseMenu current={level.id} onNavigate={onNavigate} />
              ) : level.kind === 'project' && org ? (
                <ProjectMenu org={org} current={level.id} onNavigate={onNavigate} />
              ) : (
                <OrgMenu current={level.id} onNavigate={onNavigate} />
              )}
            </DropdownMenu.Root>
          </div>
        );
      })}
    </div>
  );
}
