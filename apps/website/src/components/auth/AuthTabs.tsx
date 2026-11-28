import { cx } from '@vesper-s/ui-web';
import Link from 'next/link';
import { routes } from '@/config/site';

/** Sign In / Create Account switch. These navigate between pages, so they are links. */
export function AuthTabs({
  active,
  className,
}: {
  active: 'sign-in' | 'sign-up';
  className?: string;
}) {
  const tabs = [
    { id: 'sign-in' as const, href: routes.signIn, label: 'Sign in' },
    { id: 'sign-up' as const, href: routes.signUp, label: 'Create account' },
  ];
  return (
    <nav
      aria-label="Account"
      className={cx('grid grid-cols-2 rounded-md bg-mineral-100 p-0', className)}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={cx(
              'relative py-3.5 text-center text-[0.95rem] transition-colors',
              isActive
                ? 'rounded-t-md bg-surface font-medium text-charcoal-900 shadow-subtle after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-700'
                : 'text-charcoal-700 hover:text-charcoal-900',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
