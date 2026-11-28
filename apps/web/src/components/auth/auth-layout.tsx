'use client';

import { cx } from '@vesper-s/ui-web';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/shell/theme-toggle';
import { env } from '@/lib/env';

/** "VESPER [S]" lock-up. `tone="light"` for use over dark imagery. */
export function AuthLogo({ tone = 'dark', size = 'md', className }: { tone?: 'dark' | 'light'; size?: 'md' | 'lg'; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-3', className)}>
      <span className={cx('font-semibold tracking-[0.42em]', size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl', tone === 'light' ? 'text-white' : 'text-charcoal-900')}>VESPER</span>
      <span aria-hidden className={cx('inline-flex items-center justify-center rounded-[5px] font-medium text-white', tone === 'light' ? 'bg-[#11733f]' : 'bg-brand-800', size === 'lg' ? 'h-11 w-11 text-2xl' : 'h-8 w-8 text-lg')}>
        S
      </span>
      <span className="sr-only">S</span>
    </span>
  );
}

const tabs = [
  { href: '/sign-in', label: 'Sign in' },
  { href: '/sign-up', label: 'Create account' },
] as const;

const subtitles: Record<string, string> = {
  '/sign-in': 'Access your VESPER S account.',
  '/sign-up': 'Create your VESPER S account.',
  '/forgot-password': 'Reset your password.',
  '/verify-email': 'Check your inbox.',
};

/**
 * Logo, page subtitle and the Sign in / Create account switch. Lives in the persistent
 * auth layout, so the selected tab slides between pages instead of re-rendering.
 */
function AuthHeader() {
  const pathname = usePathname();
  const activeIndex = tabs.findIndex((t) => t.href === pathname);
  const subtitle = subtitles[pathname] ?? subtitles['/sign-in'];
  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <AuthLogo size="lg" className="hidden lg:inline-flex" />
        <h1 key={subtitle} className="vs-fade text-2xl font-light text-charcoal-700 lg:mt-5">
          {subtitle}
        </h1>
      </div>
      {activeIndex >= 0 ? (
        <nav aria-label="Account" className="relative mt-8 grid grid-cols-2 rounded-md bg-mineral-100">
          <span
            aria-hidden
            className={cx(
              'absolute inset-y-0 left-0 w-1/2 rounded-t-md bg-surface shadow-subtle',
              'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-700',
              'transition-transform duration-200 ease-[var(--ease-out)]',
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
                  'relative z-10 rounded-t-md py-3.5 text-center text-[0.95rem] transition-colors duration-200',
                  isActive ? 'font-medium text-charcoal-900' : 'text-charcoal-700 hover:text-charcoal-900',
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}

/**
 * Split-screen authentication shell (moved from the marketing website). Rendered once by
 * app/(auth)/layout.tsx so the photograph, logo and tabs persist while switching pages.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[0.95fr_1.05fr]">
      <section aria-label="VESPER S" className="relative isolate flex min-h-[300px] flex-col overflow-hidden bg-[#063d23] px-6 py-8 text-white sm:px-12 lg:min-h-screen lg:py-14">
        <Image
          src="/images/auth-worker-portrait.webp"
          alt="Mining technician in protective gear at an open-pit mine"
          fill
          priority
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="-z-10 object-cover object-[30%_60%] lg:object-[40%_100%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/65 via-black/40 to-black/25 lg:from-black/50 lg:via-black/20 lg:to-black/10" />
        <a href={env.websiteUrl} aria-label="VESPER S — home" className="w-fit rounded-sm">
          <AuthLogo tone="light" />
        </a>
        <div className="vs-rise mt-10 max-w-md lg:mt-14">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-white/90">Mining Service Providers</p>
          <span aria-hidden className="mt-4 block h-px w-14 bg-white/80" />
          <p className="mt-6 text-3xl font-light leading-tight sm:text-4xl xl:text-5xl">Run a more efficient service business.</p>
          <p className="mt-5 hidden max-w-sm text-lg leading-relaxed text-white/90 sm:block">
            Manage jobs, teams, equipment and customers — from the workshop to the mine site.
          </p>
        </div>
      </section>

      <main id="main" tabIndex={-1} className="relative flex items-center justify-center px-5 py-16 outline-none sm:px-10">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[28rem]">
          <AuthHeader />
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
