'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { PRIMARY, ROW_LINK } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import Monogram from '../_components/Monogram';
import { plural } from '../_components/OrgRow';
import PageHead from '../_components/PageHead';
import RowChevron from '../_components/RowChevron';
import RowList from '../_components/RowList';
import SearchField from '../_components/SearchField';
import { levelHref } from '../_lib/routes';
import { WORKSPACE, localeName } from '../_lib/workspace';

function NewProject({ allowed }: { allowed: boolean }) {
  return (
    <span title={allowed ? undefined : 'Only organization admins can create projects.'} className='inline-flex rounded-md'>
      <button type='button' aria-disabled={allowed ? undefined : true} className={PRIMARY}>
        <Plus aria-hidden className='size-4' />
        New project
      </button>
    </span>
  );
}

/** An org's projects, with search and New project. */
export default function ProjectsView({ orgId }: { orgId: string }) {
  const [search, setSearch] = useState('');
  const org = WORKSPACE.orgs.find((candidate) => candidate.id === orgId);
  const projects = WORKSPACE.projects.filter((project) => project.orgId === orgId);
  const needle = search.trim().toLowerCase();
  const shown = projects.filter((project) => project.name.toLowerCase().includes(needle));
  const allowed = org?.canCreateProject ?? false;

  return (
    <div className='flex flex-col gap-6'>
      <PageHead
        title='Projects'
        actions={
          <>
            {projects.length > 1 ? <SearchField value={search} onChange={setSearch} label='Search projects' /> : null}
            <NewProject allowed={allowed} />
          </>
        }
      />
      {projects.length === 0 ? (
        <EmptyState>
          {allowed
            ? 'Create your first project to start translating your application.'
            : 'No projects yet. Ask an organization admin to create one.'}
        </EmptyState>
      ) : shown.length === 0 ? (
        <EmptyState>No matching projects</EmptyState>
      ) : (
        <RowList>
          {shown.map((project) => (
            <Link
              key={project.id}
              href={levelHref({ kind: 'project', id: project.id })}
              data-plate-key={project.id}
              className={ROW_LINK}
            >
              <Monogram id={project.id} name={project.name} />
              <span className='min-w-0 flex-1 truncate'>{project.name}</span>
              <span className='text-(--titanium) hidden text-[14px] sm:inline' suppressHydrationWarning>
                {localeName(project.sourceLocale)}
              </span>
              <span className='text-(--ink-2) w-28 text-right text-[14px] tabular-nums'>
                {plural(project.locales.length, 'locale', 'locales', 'No locales')}
              </span>
              <RowChevron />
            </Link>
          ))}
        </RowList>
      )}
    </div>
  );
}
