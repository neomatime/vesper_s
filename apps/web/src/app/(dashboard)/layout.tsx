import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/app-shell';

/**
 * Operational workspace: floating top bar + sidebar. Authentication and organisation
 * membership will gate this layout once the auth module is connected; until then the
 * workspace runs on clearly labelled demonstration data stored in the browser.
 */
export default function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
