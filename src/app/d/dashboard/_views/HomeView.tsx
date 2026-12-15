'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useState } from 'react';

import { PRIMARY, ROW_LINK, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import Monogram from '../_components/Monogram';
import OrgRow, { plural } from '../_components/OrgRow';
import PageHead from '../_components/PageHead';
import PlanMark from '../_components/PlanMark';
import RowChevron from '../_components/RowChevron';
import RowList from '../_components/RowList';
import SearchField from '../_components/SearchField';
import { levelHref } from '../_lib/routes';
import { WORKSPACE, countProjects } from '../_lib/workspace';

const SEARCH_THRESHOLD = 3;
const MAX_NESTED = 5;

/** Every enterprise with the orgs it holds nested under it, then the orgs that stand alone. */
export default function HomeView() {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(needle);
  const standalone = WORKSPACE.orgs.filter((org) => org.enterpriseId === null);
  const enterprises = WORKSPACE.enterprises
    .map((enterprise) => {
      const held = WORKSPACE.orgs.filter((org) => org.enterpriseId === enterprise.id);
      const shown = matches(enterprise.name) ? held : held.filter((org) => matches(org.name));
      return { enterprise, orgCount: held.length, orgs: shown.slice(0, MAX_NESTED) };
    })
    .filter(({ enterprise, orgs }) => matches(enterprise.name) || orgs.length > 0);
  const orgs = standalone.filter((org) => matches(org.name));
  const projectCounts = countProjects(WORKSPACE.projects);

  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Workspaces'
        actions={
          <>
            {WORKSPACE.enterprises.length + WORKSPACE.orgs.length > SEARCH_THRESHOLD ? (
              <SearchField value={search} onChange={setSearch} label='Search workspaces' />
            ) : null}
            <button type='button' className={PRIMARY}>
              <Plus aria-hidden className='size-4' />
              New organization
            </button>
          </>
        }
      />

      {enterprises.length === 0 && orgs.length === 0 ? <EmptyState>No matching workspaces</EmptyState> : null}

      {enterprises.length > 0 ? (
        <section className='flex flex-col gap-2.5'>
          <h2 className={SECTION_LABEL}>Enterprises</h2>
          <RowList>
            {enterprises.map(({ enterprise, orgCount, orgs: held }) => (
              <Fragment key={enterprise.id}>
                <Link
                  href={levelHref({ kind: 'enterprise', id: enterprise.id })}
                  data-plate-key={enterprise.id}
                  className={ROW_LINK}
                >
                  <Monogram id={enterprise.id} name={enterprise.name} />
                  <span className='flex min-w-0 flex-1 items-center gap-2'>
                    <span className='truncate'>{enterprise.name}</span>
                    <PlanMark planId={enterprise.planId} />
                  </span>
                  {enterprise.role ? (
                    <span className='text-(--titanium) hidden text-[14px] sm:inline'>{enterprise.role}</span>
                  ) : null}
                  <span className='text-(--ink-2) w-32 text-right text-[14px] tabular-nums'>
                    {plural(orgCount, 'organization', 'organizations', 'No organizations')}
                  </span>
                  <RowChevron />
                </Link>
                {held.map((org) => (
                  <OrgRow key={org.id} org={org} projectCount={projectCounts.get(org.id) ?? 0} nested />
                ))}
              </Fragment>
            ))}
          </RowList>
        </section>
      ) : null}

      {orgs.length > 0 ? (
        <section className='flex flex-col gap-2.5'>
          <h2 className={SECTION_LABEL}>Organizations</h2>
          <RowList>
            {orgs.map((org) => (
              <OrgRow key={org.id} org={org} projectCount={projectCounts.get(org.id) ?? 0} />
            ))}
          </RowList>
        </section>
      ) : null}
    </div>
  );
}
