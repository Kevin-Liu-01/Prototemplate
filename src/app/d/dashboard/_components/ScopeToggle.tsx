'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';

import { BASE, locadexHref } from '../_lib/routes';
import { useDashSearch } from '../_lib/search';
import { useMatch } from '../_lib/useMatch';
import { WORKSPACE } from '../_lib/workspace';
import { MENU, MENU_ITEM } from './controls';
import Monogram from './Monogram';

const GROUP =
  'flex w-fit max-w-full items-center gap-0.5 rounded-md bg-(--group) p-0.5 ring-1 ring-(--group-ring) ring-inset';
const SEGMENT =
  'gt-press text-(--ink-2) hover:text-foreground aria-[current=true]:text-foreground aria-[current=true]:bg-(--chip) aria-[current=true]:shadow-(--chip-shadow) focus-visible:ring-ring flex h-7 min-w-0 items-center rounded-md px-2.5 text-[13px] outline-none transition-colors duration-(--dur-fast) ease-out focus-visible:ring-2';

/** The project page that matches an org page an org shares with its projects. */
export type ProjectPage = 'context' | 'integrations' | 'locadex';

function projectHref(page: ProjectPage, projectId: string): string {
  return page === 'locadex' ? locadexHref('', { project: projectId }) : `${BASE}/project/${projectId}/${page}`;
}

/** On an org's page: the org's view, on, and a menu of its projects that opens the same page for one of them. */
function OrgScopeToggle({ orgId, projectPage }: { orgId: string; projectPage: ProjectPage }) {
  const org = WORKSPACE.orgs.find((candidate) => candidate.id === orgId);
  const projects = WORKSPACE.projects.filter((project) => project.orgId === orgId);
  if (!org || projects.length === 0) return null;
  return (
    <nav aria-label='Scope' className={GROUP}>
      <span aria-current className={SEGMENT}>
        <span className='truncate'>{org.name}</span>
      </span>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger data-testid='scope-toggle-project' className={`${SEGMENT} gap-1`}>
          Project
          <ChevronDown aria-hidden className='size-3.5' />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align='start'
            sideOffset={4}
            className={`${MENU} max-h-[min(var(--radix-dropdown-menu-content-available-height),360px)] min-w-56`}
          >
            {projects.map((project) => (
              <DropdownMenu.Item key={project.id} asChild className={MENU_ITEM}>
                <Link href={projectHref(projectPage, project.id)}>
                  <Monogram id={project.id} name={project.name} size={20} />
                  <span className='truncate'>{project.name}</span>
                </Link>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </nav>
  );
}

/** A page an org shares with its projects, read as the whole org's or one project's part of it: switched in place on a project, by a project menu on the org. */
export default function ScopeToggle({ orgView, projectPage }: { orgView: boolean; projectPage: ProjectPage }) {
  const pathname = usePathname();
  const search = useDashSearch();
  const { scope } = useMatch();
  if (scope.kind === 'org') return <OrgScopeToggle orgId={scope.orgId} projectPage={projectPage} />;
  if (scope.kind !== 'project') return null;
  const org = WORKSPACE.orgs.find((candidate) => candidate.id === scope.orgId);
  const project = WORKSPACE.projects.find((candidate) => candidate.id === scope.projectId);
  if (!org || !project) return null;
  const withScope = (orgWide: boolean) => {
    const query = new URLSearchParams(search.toString());
    if (orgWide) query.set('scope', 'org');
    else query.delete('scope');
    const text = query.toString();
    return text ? `${pathname}?${text}` : pathname;
  };
  return (
    <nav aria-label='Scope' className={GROUP}>
      <Link
        href={withScope(true)}
        replace
        scroll={false}
        aria-current={orgView ? true : undefined}
        data-testid='scope-toggle-org'
        className={SEGMENT}
      >
        <span className='truncate'>{org.name}</span>
      </Link>
      <Link
        href={withScope(false)}
        replace
        scroll={false}
        aria-current={orgView ? undefined : true}
        data-testid='scope-toggle-project'
        className={SEGMENT}
      >
        <span className='truncate'>{project.name}</span>
      </Link>
    </nav>
  );
}
