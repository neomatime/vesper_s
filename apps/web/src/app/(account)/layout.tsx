import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/app-shell';

/** Account area (My Profile, Settings, Activity History): top bar only, reached via the profile menu. */
export default function AccountLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AppShell withSidebar={false}>{children}</AppShell>;
}
