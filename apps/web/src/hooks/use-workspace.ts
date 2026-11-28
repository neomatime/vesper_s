'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { can } from '@/data/selectors';
import { useDatabase } from '@/data/store';
import type { Database, PermissionKey } from '@/data/types';

/**
 * The loaded database. Pages render inside <AppShell>, which only mounts its children
 * once the store has loaded, so this is never null there.
 */
export function useDb(): Database {
  const db = useDatabase();
  if (!db) throw new Error('useDb() used before the workspace data loaded.');
  return db;
}

export function useCan(permission: PermissionKey) {
  return can(useDb(), permission);
}

/**
 * URL-driven detail and create panels: `?open=<id>` opens a record, `?new=1` opens the
 * create form. Links from anywhere in the app can deep-link straight into a record.
 */
export function usePanelParams() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const openId = params.get('open');
  const isNew = params.get('new') === '1';
  const tab = params.get('tab');

  const setParams = useCallback(
    (next: Record<string, string | undefined>, replace = false) => {
      const query = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(next)) {
        if (value === undefined) query.delete(key);
        else query.set(key, value);
      }
      const url = query.size ? `${pathname}?${query}` : pathname;
      if (replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [params, pathname, router],
  );

  return {
    openId,
    isNew,
    tab,
    open: (id: string) => setParams({ open: id, new: undefined }),
    create: () => setParams({ new: '1', open: undefined }),
    close: () => setParams({ open: undefined, new: undefined }, true),
    setTab: (value?: string) => setParams({ tab: value || undefined }, true),
  };
}
