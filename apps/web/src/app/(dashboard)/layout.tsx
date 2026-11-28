import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { operationalNavigation } from '@/components/navigation/navigation';

/**
 * Operational dashboard. Authentication and organisation-membership checks will gate this
 * layout once the auth module is implemented.
 */
export default function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell navigation={operationalNavigation} navigationLabel="Operations">
      {children}
    </AppShell>
  );
}
