'use client';

import { cx } from '@vesper-s/ui-web';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { routes } from '@/config/site';
import { Logo } from '../layout/Logo';

const tabs = [
  { href: routes.signIn, label: 'Sign in', subtitle: 'Access your VESPER S account.' },
  { href: routes.signUp, label: 'Create account', subtitle: 'Create your VESPER S account.' },
] as const;

/**
 * Logo, page subtitle and the Sign in / Create account switch. Lives in the persistent
 * auth layout, so the selected-tab background and underline slide between tabs instead of
 * re-rendering. The tabs navigate between pages, so they are links.
 */
export function AuthHeader() {
  const pathname = usePathname();
  const activeIndex = pathname === routes.signUp ? 1 : 0;
  const subtitle = tabs[activeIndex]?.subtitle ?? tabs[0].subtitle;

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <Logo size="lg" showTagline={false} href={null} className="hidden lg:inline-flex" />
        <h1 key={subtitle} className="motion-fade-in text-2xl font-light text-charcoal-700 lg:mt-5">
          {subtitle}
        </h1>
      </div>
      <nav
        aria-label="Account"
        className="relative mt-8 grid grid-cols-2 rounded-md bg-mineral-100"
      >
        <span
          aria-hidden
          className={cx(
            'absolute inset-y-0 left-0 w-1/2 rounded-t-md bg-surface shadow-subtle',
            'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-700',
            'transition-transform duration-[var(--dur-standard)] ease-[var(--ease-out)]',
            activeIndex === 1 && 'translate-x-full',
          )}
        />
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={cx(
                'relative z-10 rounded-t-md py-3.5 text-center text-[0.95rem]',
                'transition-colors duration-[var(--dur-standard)] ease-[var(--ease-out)]',
                isActive
                  ? 'font-medium text-charcoal-900'
                  : 'text-charcoal-700 hover:text-charcoal-900',
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
