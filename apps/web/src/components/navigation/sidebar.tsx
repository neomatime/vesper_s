'use client';

import { cx } from '@vesper-s/ui-web';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavGroup, NavItem } from './navigation';

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'block rounded-md px-3 py-2 text-sm transition-colors',
        active
          ? 'bg-accent-surface font-medium text-brand-800'
          : 'text-text hover:bg-surface-muted',
      )}
    >
      {item.title}
    </Link>
  );
}

/** Sidebar for either the operational modules (grouped) or the account area (flat). */
export function Sidebar({ groups, label }: { groups: NavGroup[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-2 text-xs font-medium uppercase tracking-[0.15em] text-text-subtle">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((entry) => (
              <SidebarLink
                key={entry.slug}
                item={entry}
                active={pathname === entry.href || pathname.startsWith(`${entry.href}/`)}
              />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
