import Link from 'next/link';
import { mainNavigation, routes } from '@/config/site';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-forest text-mineral-0/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Logo tone="light" />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-mineral-0">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={routes.terms} className="hover:text-mineral-0">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href={routes.privacy} className="hover:text-mineral-0">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-sm text-mineral-0/60">VESPER S is a HIMARK product.</p>
      </div>
    </footer>
  );
}
