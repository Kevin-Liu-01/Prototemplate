import EmptyState from '../_components/EmptyState';
import PageHead from '../_components/PageHead';

/** A sidebar page the v1 prototype does not draw yet: its title and one line that says so. */
export default function StubView({ title }: { title: string }) {
  return (
    <div className='flex flex-col gap-6'>
      <PageHead title={title} />
      <EmptyState>This page is not part of the v1 prototype yet.</EmptyState>
    </div>
  );
}
