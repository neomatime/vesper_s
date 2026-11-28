import { Wordmark } from '@vesper-s/ui-web';
import type { ReactNode } from 'react';

/** Split-screen authentication layout: form on the left, brand panel on the right. */
export default function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-8 py-10 sm:px-16">
        <Wordmark tagline="Mining Service Providers" />
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-md py-12">{children}</div>
        </div>
      </div>
      <div className="hidden flex-col justify-end bg-brand-900 p-16 text-mineral-0 lg:flex">
        <p className="max-w-md text-3xl font-light leading-snug">
          Manage jobs, teams, equipment and customers — from the workshop to the mine site.
        </p>
      </div>
    </div>
  );
}
