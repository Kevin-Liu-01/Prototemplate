import DashShell from './_components/DashShell';

import '@/components/motion/motion.css';
import './dashboard.css';

/** Every page of the dashboard prototype sits in one shell, so the sidebar and the ask bar persist across addresses. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashShell>{children}</DashShell>;
}
