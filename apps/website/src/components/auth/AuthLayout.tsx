import Image from 'next/image';
import type { ReactNode } from 'react';
import { images } from '@/lib/images';
import { Logo } from '../layout/Logo';
import { AuthTabs } from './AuthTabs';

/** Split-screen authentication layout: cinematic mining photograph left, form right. */
export function AuthLayout({
  active,
  subtitle,
  children,
}: {
  active: 'sign-in' | 'sign-up';
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
      <section
        aria-label="VESPER S"
        className="relative isolate flex min-h-[300px] flex-col overflow-hidden bg-forest px-6 py-8 text-mineral-0 sm:px-12 lg:min-h-screen lg:py-14"
      >
        <Image
          src={images.authWorkerPortrait.src}
          alt={images.authWorkerPortrait.alt}
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="-z-10 object-cover object-[30%_60%] lg:object-[40%_100%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal-900/70 via-charcoal-900/45 to-charcoal-900/30 lg:from-charcoal-900/55 lg:via-charcoal-900/20 lg:to-charcoal-900/10" />
        <Logo tone="light" showTagline={false} href="/" />
        <div className="mt-10 max-w-md lg:mt-14">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-mineral-0/90">
            Mining Service Providers
          </p>
          <span aria-hidden className="mt-4 block h-px w-14 bg-mineral-0/80" />
          <p className="mt-6 text-3xl font-light leading-tight sm:text-4xl xl:text-5xl">
            Run a more efficient service business.
          </p>
          <p className="mt-5 hidden max-w-sm text-lg leading-relaxed text-mineral-0/90 sm:block">
            Manage jobs, teams, equipment and customers — from the workshop to the mine site.
          </p>
        </div>
      </section>

      <main id="main" className="flex items-center justify-center bg-surface px-5 py-12 sm:px-10">
        <div className="w-full max-w-[28rem]">
          <div className="flex flex-col items-center text-center">
            <Logo size="lg" showTagline={false} href={null} className="hidden lg:inline-flex" />
            <h1 className="text-2xl font-light text-charcoal-700 lg:mt-5">{subtitle}</h1>
          </div>
          <AuthTabs active={active} className="mt-8" />
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
