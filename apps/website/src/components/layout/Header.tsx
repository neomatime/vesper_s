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
    <header
      data-site-header
      className="absolute inset-x-0 top-0 z-40"
      style={{ viewTransitionName: 'site-header' }}
    >
      <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-[4.6vw]">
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
                      'relative inline-block px-3 py-2 text-sm transition-colors duration-[var(--dur-fast)]',
                      'after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-brand-700 after:transition-transform after:duration-[var(--dur-standard)] after:ease-[var(--ease-out)]',
                      active
                        ? 'font-medium text-charcoal-900 after:scale-x-100'
                        : 'text-charcoal-800 after:scale-x-0 hover:text-brand-700 hover:after:scale-x-[0.35]',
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
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface/90 text-charcoal-900 shadow-subtle transition-[background-color,scale] duration-[var(--dur-fast)] hover:bg-surface active:scale-95 lg:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <Menu
            aria-hidden
            size={20}
            className={cx(
              'absolute transition-[opacity,rotate] duration-[var(--dur-standard)] ease-[var(--ease-out)]',
              open ? 'rotate-90 opacity-0' : 'opacity-100',
            )}
          />
          <X
            aria-hidden
            size={20}
            className={cx(
              'absolute transition-[opacity,rotate] duration-[var(--dur-standard)] ease-[var(--ease-out)]',
              open ? 'opacity-100' : '-rotate-90 opacity-0',
            )}
          />
        </button>
      </div>

      <div
        id={panelId}
        inert={!open}
        className={cx(
          'mx-4 origin-top rounded-xl border border-border bg-surface p-4 shadow-floating lg:hidden',
          'transition-[opacity,translate,visibility] duration-[var(--dur-standard)] ease-[var(--ease-out)]',
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
        )}
      >
        <nav aria-label="Mobile">
          <ul className="flex flex-col">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cx(
                    'block rounded-md px-3 py-3 text-base transition-colors duration-[var(--dur-fast)]',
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
