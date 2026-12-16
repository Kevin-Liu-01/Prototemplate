import { Suspense } from 'react';

import DashShell from './_components/DashShell';
import { SearchReader } from './_lib/search';

import '@/components/motion/motion.css';
import './dashboard.css';

/** Every page of the dashboard prototype sits in one shell, so the sidebar and the ask bar persist across addresses. The query is read on the client; the prerender is the same shell with none. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashShell>{children}</DashShell>}>
      <SearchReader>
        <DashShell>{children}</DashShell>
      </SearchReader>
    </Suspense>
  );
}
