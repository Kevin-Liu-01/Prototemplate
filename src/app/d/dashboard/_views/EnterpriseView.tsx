import OrgRow from '../_components/OrgRow';
import PageHead from '../_components/PageHead';
import RowList from '../_components/RowList';
import { WORKSPACE, countProjects } from '../_lib/workspace';

/** An enterprise's organizations. */
export default function EnterpriseView({ enterpriseId }: { enterpriseId: string }) {
  const orgs = WORKSPACE.orgs.filter((org) => org.enterpriseId === enterpriseId);
  const projectCounts = countProjects(WORKSPACE.projects);
  return (
    <div className='flex flex-col gap-6'>
      <PageHead title='Organizations' />
      <RowList>
        {orgs.map((org) => (
          <OrgRow key={org.id} org={org} projectCount={projectCounts.get(org.id) ?? 0} />
        ))}
      </RowList>
    </div>
  );
}
