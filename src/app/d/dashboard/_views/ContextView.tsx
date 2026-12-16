'use client';

import { Plus } from 'lucide-react';

import ContextGroupRows from '../_components/ContextGroupRows';
import { SECONDARY, SECTION_LABEL } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';
import ScopeToggle from '../_components/ScopeToggle';
import { CONTEXT_GROUPS } from '../_lib/fixtures';

function groupsOf(orgId: string) {
  return CONTEXT_GROUPS.filter((group) => group.orgId === orgId);
}

/** An org's context groups, under the org | project switch; on a project's page, the same list in place. */
export function OrgContextView({ orgId }: { orgId: string }) {
  const groups = groupsOf(orgId);
  const create = (
    <button type='button' className={SECONDARY}>
      <Plus aria-hidden className='size-4' />
      New group
    </button>
  );
  return (
    <div className='flex flex-col gap-6'>
      <PageHead title='Context' scope={<ScopeToggle orgView projectPage='context' />} actions={create} />
      {groups.length > 0 ? (
        <ContextGroupRows groups={groups} />
      ) : (
        <EmptyState action={create}>
          A context group holds a glossary and custom prompts, and every project it is assigned to translates with
          them.
        </EmptyState>
      )}
    </div>
  );
}

/** The groups a project translates with, in the order it applies them, then the org's other groups. */
export function ProjectContextView({ orgId, projectId }: { orgId: string; projectId: string }) {
  const groups = groupsOf(orgId);
  const assigned = groups.filter((group) => group.projectIds.includes(projectId));
  const available = groups.filter((group) => !group.projectIds.includes(projectId));
  const manage = (
    <button type='button' className={SECONDARY}>
      Assign groups
    </button>
  );
  return (
    <div className='flex flex-col gap-8'>
      <PageHead title='Context' scope={<ScopeToggle orgView={false} projectPage='context' />} actions={manage} />
      {assigned.length > 0 ? (
        <section className='flex flex-col gap-2'>
          <h2 className={SECTION_LABEL}>Used by this project, first to last</h2>
          <ContextGroupRows groups={assigned} rank />
        </section>
      ) : (
        <EmptyState action={manage}>
          Assign a context group to give this project a glossary and custom prompts.
        </EmptyState>
      )}
      {available.length > 0 ? (
        <section className='flex flex-col gap-2'>
          <h2 className={SECTION_LABEL}>Other groups in this organization</h2>
          <ContextGroupRows groups={available} />
        </section>
      ) : null}
    </div>
  );
}
