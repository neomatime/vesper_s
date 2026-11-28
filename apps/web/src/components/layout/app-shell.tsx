import { Wordmark } from '@vesper-s/ui-web';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { NavGroup } from '../navigation/navigation';
import { Sidebar } from '../navigation/sidebar';
import { UserMenu } from '../navigation/user-menu';

/**
 * Authenticated application frame: floating top bar plus a floating sidebar.
 * Used by both the operational dashboard and the account area with different sidebars.
 */
export function AppShell({
  navigation,
  navigationLabel,
  children,
}: {
  navigation: NavGroup[];
  navigationLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background p-4">
      <header className="sticky top-4 z-40 flex items-center justify-between gap-6 rounded-xl border border-border bg-surface/95 px-5 py-3 shadow-floating backdrop-blur">
        <Link href="/overview" aria-label="VESPER S overview">
          <Wordmark tagline="Mining Service Providers" />
        </Link>
        <div className="hidden flex-1 md:block">
          <input
            type="search"
            disabled
            placeholder="Search requests, sites, customers or equipment… (coming soon)"
            className="w-full max-w-xl rounded-md border border-border bg-background px-4 py-2 text-sm placeholder:text-text-subtle"
          />
        </div>
        <UserMenu />
      </header>

      <div className="mt-4 flex gap-4">
        <aside className="sticky top-24 hidden h-[calc(100vh-7rem)] w-64 shrink-0 overflow-y-auto rounded-xl border border-border bg-surface p-4 shadow-card lg:block">
          <Sidebar groups={navigation} label={navigationLabel} />
        </aside>
        <main className="min-w-0 flex-1 px-2 py-4 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
