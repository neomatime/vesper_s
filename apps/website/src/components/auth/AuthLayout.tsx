import Image from 'next/image';
import type { ReactNode } from 'react';
import { images } from '@/lib/images';
import { Logo } from '../layout/Logo';
import { AuthHeader } from './AuthTabs';

/**
 * Split-screen authentication shell, rendered once by app/(auth)/layout.tsx so the
 * photograph, logo and tabs persist while switching between Sign in and Create account;
 * only the form below the tabs transitions.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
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
          data-hero-media
          className="-z-10 object-cover object-[30%_60%] lg:object-[40%_100%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal-900/70 via-charcoal-900/45 to-charcoal-900/30 lg:from-charcoal-900/55 lg:via-charcoal-900/20 lg:to-charcoal-900/10" />
        <Logo tone="light" showTagline={false} href="/" />
        <div data-hero-step className="mt-10 max-w-md lg:mt-14">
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

      <main
        id="main"
        tabIndex={-1}
        className="outline-none flex items-center justify-center bg-surface px-5 py-12 sm:px-10"
      >
        <div className="w-full max-w-[28rem]">
          <AuthHeader />
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
