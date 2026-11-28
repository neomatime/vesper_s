import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { accountNavigation } from '@/components/navigation/navigation';

/** Account area — separate from the operational sidebar, reached via the user menu. */
export default function AccountLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AppShell
      navigation={[{ label: 'Account', items: accountNavigation }]}
      navigationLabel="Account"
    >
      {children}
    </AppShell>
  );
}
