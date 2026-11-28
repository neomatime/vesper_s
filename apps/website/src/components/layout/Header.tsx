'use client';

import { cx } from '@vesper-s/ui-web';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { mainNavigation, routes } from '@/config/site';
import { Logo } from './Logo';
import { ButtonLink } from '../marketing/ButtonLink';

/** Global marketing navigation. Overlays the top of each page's hero. */
export function Header() {
  const pathname = usePathname();
  // The menu is open only for the path it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpenOn(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-6">
            {mainNavigation.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cx(
                      'relative inline-block px-3 py-2 text-sm transition-colors',
                      'after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-brand-700 after:transition-transform',
                      active
                        ? 'font-medium text-charcoal-900 after:scale-x-100'
                        : 'text-charcoal-800 after:scale-x-0 hover:text-brand-700',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink href={routes.signIn} variant="light" size="sm">
            Sign in
          </ButtonLink>
          <ButtonLink href={routes.signUp} size="sm">
            Start free trial
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface/90 text-charcoal-900 shadow-subtle lg:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
        </button>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="mx-4 rounded-xl border border-border bg-surface p-4 shadow-floating lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="flex flex-col">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cx(
                    'block rounded-md px-3 py-3 text-base',
                    isActive(item.href)
                      ? 'bg-accent-surface font-medium text-brand-800'
                      : 'text-charcoal-900 hover:bg-surface-muted',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
          <ButtonLink href={routes.signIn} variant="secondary">
            Sign in
          </ButtonLink>
          <ButtonLink href={routes.signUp}>Start free trial</ButtonLink>
        </div>
      </div>
    </header>
  );
}
