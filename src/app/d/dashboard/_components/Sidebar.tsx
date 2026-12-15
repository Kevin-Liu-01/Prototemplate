'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useRef } from 'react';

import GtLogoMotion from '@/components/brand/GtLogoMotion';
import PlateGroup from '@/components/motion/PlateGroup';
import { arrive, MS } from '@/lib/chrome-motion';

import { BASE, groupOrgs, levelHref, scopeChain, scopePages, type Page, type Scope } from '../_lib/routes';
import { useMatch } from '../_lib/useMatch';
import { WORKSPACE } from '../_lib/workspace';
import Monogram from './Monogram';
import PageGlyph from './PageGlyph';
import ScopeSwitcher from './ScopeSwitcher';
import SidebarLinks from './SidebarLinks';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

const ROW =
  'gt-press flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[14px] text-(--ink-2) outline-none transition-colors duration-(--dur-fast) ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-foreground';
const SECTION = 'text-(--titanium) flex h-7 items-center justify-between px-2.5 text-[12px]';
const MAX_SHORTCUTS = 5;

const GROUP_ORDER = ['main', 'shared', 'manage'] as const;
type PageGroup = (typeof GROUP_ORDER)[number];

function NavRow({ page, active, onNavigate }: { page: Page; active: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={page.href}
      data-plate-key={page.key}
      aria-current={active ? 'page' : undefined}
      className={ROW}
      onClick={onNavigate}
    >
      <PageGlyph icon={page.icon} />
      <span className='min-w-0 flex-1 truncate'>{page.label}</span>
    </Link>
  );
}

/** The org's projects, nested under the Projects row so the list lives in one place at the top. */
function ProjectRows({ orgId, onNavigate }: { orgId: string; onNavigate?: () => void }) {
  const projects = WORKSPACE.projects.filter((project) => project.orgId === orgId);
  if (projects.length === 0) return null;
  return (
    <div className='ml-[19px] flex flex-col gap-px border-l border-(--hair-soft) pl-2'>
      {projects.slice(0, MAX_SHORTCUTS).map((project) => (
        <Link
          key={project.id}
          href={levelHref({ kind: 'project', id: project.id })}
          data-plate-key={`project:${project.id}`}
          className={`${ROW} h-8 gap-2 px-2 text-[13px]`}
          onClick={onNavigate}
        >
          <Monogram id={project.id} name={project.name} size={20} />
          <span className='min-w-0 flex-1 truncate'>{project.name}</span>
        </Link>
      ))}
      {projects.length > MAX_SHORTCUTS ? (
        <Link
          href={levelHref({ kind: 'org', id: orgId })}
          className={`${ROW} text-(--titanium) h-8 px-2 text-[13px]`}
          onClick={onNavigate}
        >
          All {projects.length} projects
        </Link>
      ) : null}
    </div>
  );
}

/** Every org on the home page, a click away, under the enterprise that holds it. */
function OrgShortcuts({ onNavigate }: { onNavigate?: () => void }) {
  return groupOrgs().map((group) => (
    <section key={group.enterprise?.id ?? 'standalone'} className='flex flex-col gap-px'>
      <div className={`${SECTION} min-w-0`}>
        {group.enterprise ? (
          <Link
            href={levelHref({ kind: 'enterprise', id: group.enterprise.id })}
            className='hover:text-foreground focus-visible:ring-ring truncate rounded-md outline-none focus-visible:ring-2'
            onClick={onNavigate}
          >
            {group.enterprise.name}
          </Link>
        ) : (
          'Organizations'
        )}
      </div>
      {group.orgs.slice(0, MAX_SHORTCUTS).map((org) => (
        <Link
          key={org.id}
          href={levelHref({ kind: 'org', id: org.id })}
          data-plate-key={`org:${org.id}`}
          className={ROW}
          onClick={onNavigate}
        >
          <Monogram id={org.id} name={org.name} size={20} />
          <span className='min-w-0 flex-1 truncate'>{org.name}</span>
        </Link>
      ))}
    </section>
  ));
}

/** One level up as the first row: a project's org, or an org's enterprise. */
function UpRow({ scope, onNavigate }: { scope: Scope; onNavigate?: () => void }) {
  const chain = scopeChain(scope);
  const parent = scope.kind === 'project' || scope.kind === 'org' ? chain.at(-2) : undefined;
  if (!parent) return null;
  return (
    <Link href={levelHref(parent)} data-testid='sidebar-up' className={`${ROW} group/up -mb-3`} onClick={onNavigate}>
      <span className='grid size-5 shrink-0 place-items-center'>
        <ArrowLeft
          aria-hidden
          className='size-4 transition-transform duration-(--dur-fast) ease-out group-hover/up:-translate-x-0.5'
        />
      </span>
      <span className='min-w-0 flex-1 truncate'>Back to {parent.name}</span>
    </Link>
  );
}

/** The heading over one group of a scope's pages: what the scope is, what it shares, and what it manages. */
function groupHeading(scope: Scope, group: PageGroup): string {
  if (group === 'manage') return 'Manage';
  if (group === 'shared') {
    if (scope.kind !== 'project') return 'Shared with projects';
    const org = WORKSPACE.orgs.find((candidate) => candidate.id === scope.orgId);
    return `Shared from ${org?.name ?? ''}`;
  }
  if (scope.kind === 'project') return 'Project';
  if (scope.kind === 'enterprise') return 'Enterprise';
  return 'Organization';
}

function scopeKeyOf(scope: Scope): string {
  if (scope.kind === 'project') return `project:${scope.projectId}`;
  if (scope.kind === 'org') return `org:${scope.orgId}`;
  if (scope.kind === 'enterprise') return `enterprise:${scope.enterpriseId}`;
  return 'home';
}

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { scope, activeKey } = useMatch();
  const pages = scopePages(scope);
  const scopeKey = scopeKeyOf(scope);
  const mountedScope = useRef<string | null>(null);

  // Rows present at load draw still; rows a scope change brought rise in, as Captions' dock groups do.
  const riseOnScopeChange = (list: HTMLDivElement | null) => {
    if (!list) return;
    if (mountedScope.current !== null && mountedScope.current !== scopeKey) {
      arrive(list, { rise: 3, ms: MS.fast });
    }
    mountedScope.current = scopeKey;
  };

  return (
    <div className='isolate flex h-full flex-col'>
      <div className='flex h-14 shrink-0 items-center px-4 pt-1'>
        <Link href={BASE} aria-label='General Translation' className='text-foreground gt-press flex items-center gap-2.5 rounded-md' onClick={onNavigate}>
          <GtLogoMotion mode='hover' size={24} />
          <span aria-hidden className='text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap'>General Translation</span>
        </Link>
      </div>
      <div className='px-2.5'>
        <ScopeSwitcher onNavigate={onNavigate} />
      </div>
      <nav className='no-scrollbar mt-5 min-h-0 flex-1 overflow-y-auto px-2.5'>
        <PlateGroup activeKey={activeKey} data-tone='raised'>
          <div ref={riseOnScopeChange} className='flex flex-col gap-5'>
            <UpRow scope={scope} onNavigate={onNavigate} />
            {GROUP_ORDER.map((group) => {
              const rows = pages.filter((page) => (page.group ?? 'main') === group);
              if (rows.length === 0) return null;
              return (
                <div key={group} className='flex flex-col gap-px'>
                  <div className={`${SECTION} min-w-0`}>
                    <span className='truncate'>{groupHeading(scope, group)}</span>
                  </div>
                  {rows.map((page) => (
                    <Fragment key={page.key}>
                      <NavRow page={page} active={activeKey === page.key} onNavigate={onNavigate} />
                      {page.key === 'projects' && scope.kind === 'org' ? (
                        <ProjectRows orgId={scope.orgId} onNavigate={onNavigate} />
                      ) : null}
                    </Fragment>
                  ))}
                </div>
              );
            })}
            {scope.kind === 'home' ? <OrgShortcuts onNavigate={onNavigate} /> : null}
          </div>
        </PlateGroup>
      </nav>
      <div className='shrink-0 p-2.5 pt-6'>
        <div className='bg-background flex flex-col rounded-md shadow-(--chip-shadow)'>
          <SidebarLinks />
          <div className='flex items-center gap-1 border-t border-(--hair-soft) p-1'>
            <div className='min-w-0 flex-1'>
              <UserMenu />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>
  );
}
