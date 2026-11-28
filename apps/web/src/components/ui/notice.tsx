import type { ReactNode } from 'react';

/** Inline notice for capabilities that are scaffolded but not yet connected. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-border bg-surface-muted px-4 py-3 text-sm text-text-muted">
      {children}
    </p>
  );
}
