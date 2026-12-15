'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';

import ConnectionStatus from '../_components/ConnectionStatus';
import { ROW_LINK, SECONDARY, SECTION_LABEL, stay } from '../_components/controls';
import EmptyState from '../_components/EmptyState';
import { plural } from '../_components/OrgRow';
import PageHead from '../_components/PageHead';
import Pill from '../_components/Pill';
import ProviderLogo from '../_components/ProviderLogo';
import RowChevron from '../_components/RowChevron';
import RowList from '../_components/RowList';
import ScopeToggle from '../_components/ScopeToggle';
import { CONNECTIONS, INTEGRATIONS, PROVIDER_NAMES, REPOSITORIES } from '../_lib/fixtures';
import { BASE, levelHref } from '../_lib/routes';
import { WORKSPACE } from '../_lib/workspace';

function Repositories({ orgId }: { orgId: string }) {
  const projectIds = new Set(WORKSPACE.projects.filter((project) => project.orgId === orgId).map((project) => project.id));
  const repositories = REPOSITORIES.filter((repository) => projectIds.has(repository.projectId));
  if (repositories.length === 0) {
    return (
      <EmptyState
        action={
          <Link href={levelHref({ kind: 'org', id: orgId })} className={SECONDARY}>
            Choose a project
          </Link>
        }
      >
        No repositories connected yet. Add one from a project’s Connections page.
      </EmptyState>
    );
  }
  return (
    <RowList>
      {repositories.map((repository) => (
        <Link
          key={repository.id}
          href={`${BASE}/project/${repository.projectId}/integrations`}
          data-plate-key={repository.id}
          className={ROW_LINK}
        >
          <ProviderLogo provider='GITHUB' name='GitHub' />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate'>{repository.name}</span>
            <span className='text-(--titanium) truncate text-[13px]'>
              {WORKSPACE.projects.find((project) => project.id === repository.projectId)?.name} ·{' '}
              {plural(repository.workflowCount, 'workflow', 'workflows', 'no workflows')}
            </span>
          </span>
          <Pill tone={repository.connected ? 'good' : 'plain'}>{repository.connected ? 'Connected' : 'Unavailable'}</Pill>
          <RowChevron />
        </Link>
      ))}
    </RowList>
  );
}

/** An org's connected accounts and the GitHub repositories its projects use; on a project's page, the same in place. */
export function OrgConnectionsView({ orgId, inProject = false }: { orgId: string; inProject?: boolean }) {
  const connections = CONNECTIONS.filter((connection) => connection.orgId === orgId);
  const add = (
    <button type='button' className={SECONDARY}>
      <Plus aria-hidden className='size-4' />
      Add connection
    </button>
  );
  return (
    <div className='flex flex-col gap-6'>
      <PageHead title='Connections' scope={inProject ? <ScopeToggle orgView /> : undefined} actions={add} />
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>Accounts</h2>
        {connections.length === 0 ? (
          <EmptyState>
            No connections yet. They appear here when a project connects an integration, or when an admin adds one.
          </EmptyState>
        ) : (
          <RowList>
            {connections.map((connection) => (
              <a key={connection.id} href='#' onClick={stay} data-plate-key={connection.id} className={ROW_LINK}>
                <ProviderLogo provider={connection.provider} name={PROVIDER_NAMES[connection.provider]} />
                <span className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate'>{connection.name}</span>
                  <span className='text-(--titanium) truncate text-[13px]'>
                    {PROVIDER_NAMES[connection.provider]} · Used by {connection.projectIntegrationCount} project
                    integrations and {connection.workflowTargetCount} workflow targets
                  </span>
                </span>
                <ConnectionStatus status={connection.status} />
                <RowChevron />
              </a>
            ))}
          </RowList>
        )}
      </section>
      <section className='flex flex-col gap-3'>
        <h2 className={SECTION_LABEL}>GitHub repositories</h2>
        <Repositories orgId={orgId} />
      </section>
    </div>
  );
}

/** What one project has connected. */
export function ProjectConnectionsView({ projectId }: { projectId: string }) {
  const integrations = INTEGRATIONS.filter((integration) => integration.projectId === projectId);
  return (
    <div className='flex flex-col gap-8'>
      <PageHead
        title='Connections'
        scope={<ScopeToggle orgView={false} />}
        actions={
          <button type='button' className={SECONDARY}>
            Browse the catalog
          </button>
        }
      />
      {integrations.length === 0 ? (
        <EmptyState>Nothing is connected yet.</EmptyState>
      ) : (
        <RowList>
          {integrations.map((integration) => (
            <a key={integration.id} href='#' onClick={stay} data-plate-key={integration.id} className={ROW_LINK}>
              <ProviderLogo provider={integration.provider} name={PROVIDER_NAMES[integration.provider]} />
              <span className='flex min-w-0 flex-1 flex-col'>
                <span className='truncate'>{integration.name}</span>
                <span className='text-(--titanium) truncate text-[13px]'>
                  {PROVIDER_NAMES[integration.provider]}
                  <span aria-hidden className='px-1.5'>
                    ·
                  </span>
                  {integration.resource}
                </span>
              </span>
              {integration.missingConnection ? <Pill tone='bad'>Connection missing</Pill> : null}
              <RowChevron />
            </a>
          ))}
        </RowList>
      )}
    </div>
  );
}
