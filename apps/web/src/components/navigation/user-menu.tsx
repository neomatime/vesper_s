import Link from 'next/link';
import { accountNavigation } from './navigation';

/**
 * Account entry point in the top bar. Account pages are reached from here, not from the
 * operational sidebar. User identity is shown once authentication is implemented.
 */
export function UserMenu() {
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-muted">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-sm text-text-muted">
          —
        </span>
        <span className="hidden text-sm text-text md:inline">Account</span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg border border-border bg-surface p-1.5 shadow-floating">
        {accountNavigation.map((entry) => (
          <Link
            key={entry.slug}
            href={entry.href}
            className="block rounded-md px-3 py-2 text-sm text-text hover:bg-surface-muted"
          >
            {entry.title}
          </Link>
        ))}
        <div className="my-1 border-t border-border" />
        <Link
          href="/sign-in"
          className="block rounded-md px-3 py-2 text-sm text-text-muted hover:bg-surface-muted"
        >
          Sign out
        </Link>
      </div>
    </details>
  );
}
