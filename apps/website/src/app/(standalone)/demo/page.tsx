import { Headset, Layers, MonitorPlay } from 'lucide-react';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { Logo } from '@/components/layout/Logo';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { DemoRequestForm } from '@/components/marketing/DemoRequestForm';
import { routes } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Request a demo',
  description:
    'Request a personalised demo of VESPER S — service requests, work orders, field teams and invoicing for mining service providers.',
  path: '/demo',
});

const highlights = [
  { icon: Layers, label: 'Operational workflows' },
  { icon: MonitorPlay, label: 'Live walkthrough' },
  { icon: Headset, label: 'Product guidance' },
];

function Rule() {
  return <span aria-hidden className="block h-[3px] w-14 bg-brand-700" />;
}

export default function DemoPage() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-mineral-100">
      {/* Soft lighter diagonal panel behind the content, as in the design. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-mineral-50 [clip-path:polygon(0_0,57%_0,36%_100%,0_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-surface/60 [clip-path:polygon(57%_0,100%_0,100%_100%,36%_100%)]"
      />

      <header className="border-b border-border/60 bg-mineral-50/80">
        <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between px-5 sm:px-8 lg:px-[4.6vw]">
          <Logo />
          <ButtonLink
            href={routes.signIn}
            variant="secondary"
            size="sm"
            className="border-charcoal-400"
          >
            Sign in
          </ButtonLink>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto grid max-w-[1520px] outline-none gap-14 px-5 pb-0 pt-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-[5vw] lg:px-[6vw] lg:pt-[4.5vw]"
      >
        <section aria-labelledby="demo-title" className="flex flex-col">
          <Rule />
          <h1
            data-hero-step
            style={{ '--step': 0 } as CSSProperties}
            id="demo-title"
            className="mt-10 text-5xl leading-[1.08] text-charcoal-900 lg:text-[clamp(3rem,4.4vw,5rem)]"
          >
            See VESPER S <br className="hidden sm:block" />
            in action.
          </h1>
          <p
            data-hero-step
            style={{ '--step': 1 } as CSSProperties}
            className="mt-6 max-w-[38rem] text-lg leading-relaxed text-charcoal-800 lg:text-[clamp(1.1rem,1.45vw,1.4rem)]"
          >
            Request a personalised demo to see how VESPER S helps you manage service requests, work
            orders, field teams, and invoicing.
          </p>
          <ul data-reveal-stagger className="mt-8 flex flex-col gap-5">
            {highlights.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-6">
                <Icon aria-hidden size={40} strokeWidth={1.2} className="shrink-0 text-brand-700" />
                <span className="text-xl font-medium text-charcoal-900">{label}</span>
              </li>
            ))}
          </ul>
          <div
            data-reveal="soft"
            className="relative -ml-[3vw] mt-10 aspect-[16/5] w-[min(40rem,92%)] overflow-hidden rounded-xl lg:mt-[3vw]"
            style={{ clipPath: 'polygon(10% 0, 100% 0, 90% 100%, 0 100%)' }}
          >
            <Image
              src={images.miningPitSunset.src}
              alt={images.miningPitSunset.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 92vw"
              className="object-cover object-[60%_50%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-mineral-50/60 via-transparent to-transparent" />
          </div>
        </section>

        <section
          aria-labelledby="request-title"
          data-hero-step
          style={{ '--step': 2 } as CSSProperties}
          className="pb-16 lg:pt-[5vw]"
        >
          <Rule />
          <h2
            id="request-title"
            className="mt-10 text-4xl text-charcoal-900 lg:text-[clamp(2.5rem,3.6vw,4rem)]"
          >
            Request a demo
          </h2>
          <div className="mt-8 lg:mt-[3vw]">
            <DemoRequestForm />
          </div>
        </section>
      </main>
    </div>
  );
}
