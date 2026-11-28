import {
  BarChart3,
  CalendarDays,
  Cable,
  Cog,
  Droplets,
  Factory,
  HardHat,
  Smartphone,
  Timer,
  Wrench,
} from 'lucide-react';
import Image from 'next/image';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { HeroSection } from '@/components/marketing/HeroSection';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { pricingConfig } from '@/config/pricing';
import { routes, salesHref } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Customers',
  description:
    'VESPER S is designed for maintenance contractors, engineering workshops, hydraulic and electrical specialists, and equipment repair companies serving mining operations.',
  path: '/customers',
});

/*
 * The approved design shows customer logos, statistics and a testimonial. Those are
 * illustrative and are deliberately NOT published: no fictional customers, testimonials
 * or results. Replace the "who it's for" and "customer stories" sections with genuine,
 * customer-approved evidence when it exists.
 */

const highlights = [
  {
    icon: Smartphone,
    title: 'Web + mobile',
    description: 'Office and field teams on one platform',
  },
  {
    icon: CalendarDays,
    title: `${pricingConfig.trialDays}-day free trial`,
    description: 'For your whole organisation',
  },
  {
    icon: HardHat,
    title: 'Built for mining',
    description: 'Designed around service work on mine sites',
  },
];

const segments = [
  { icon: Cog, label: 'Maintenance contractors' },
  { icon: Factory, label: 'Engineering workshops' },
  { icon: Droplets, label: 'Hydraulic repair specialists' },
  { icon: Cable, label: 'Electrical contractors' },
  { icon: Wrench, label: 'Equipment repair companies' },
];

const benefits = [
  {
    icon: Timer,
    title: 'Faster job turnaround',
    description: 'Reduce delays and keep clients running.',
  },
  {
    icon: Wrench,
    title: 'Better team coordination',
    description: 'The right people, on the right job, faster.',
  },
  {
    icon: BarChart3,
    title: 'More visibility and control',
    description: 'Track work, costs and performance in real time.',
  },
];

export default function CustomersPage() {
  return (
    <>
      <HeroSection
        title="Built for mining service providers."
        description="From maintenance contractors to specialist workshops, VESPER S is designed to help mining service providers run more efficient, reliable and profitable operations."
        image={images.workerTruckWide}
        imagePosition="70% 30%"
        actions={
          <>
            <ButtonLink href={routes.signUp} size="lg" icon="arrow">
              Start your {pricingConfig.trialDays}-day free trial
            </ButtonLink>
            <ButtonLink href={salesHref} size="lg" variant="secondary" icon="arrow">
              Book a demo
            </ButtonLink>
          </>
        }
        className="lg:min-h-[560px]"
      />

      <PageContainer
        as="section"
        aria-labelledby="highlights"
        className="border-b border-border py-10"
      >
        <h2 id="highlights" className="sr-only">
          At a glance
        </h2>
        <div className="grid gap-8 sm:grid-cols-3 sm:divide-x sm:divide-border">
          {highlights.map((item) => (
            <FeatureCard
              key={item.title}
              {...item}
              variant="inline"
              className="sm:justify-center sm:px-6"
            />
          ))}
        </div>
      </PageContainer>

      <section aria-labelledby="segments" className="bg-surface py-16">
        <PageContainer>
          <SectionHeading
            id="segments"
            eyebrow="Used across the mining value chain"
            title="Supporting the businesses that keep mines running."
            align="center"
          />
          <ul className="mt-12 grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-border">
            {segments.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col items-center gap-3 px-4 text-center">
                <Icon aria-hidden size={34} strokeWidth={1.4} className="text-charcoal-800" />
                <span className="text-[0.95rem] font-medium text-charcoal-800">{label}</span>
              </li>
            ))}
          </ul>
        </PageContainer>
      </section>

      <section aria-labelledby="stories" className="bg-mineral-50">
        <div className="grid items-center lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative aspect-[16/10] lg:aspect-auto lg:h-[380px]">
            <Image
              src={images.serviceVehicleDiagonal.src}
              alt={images.serviceVehicleDiagonal.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="px-5 py-14 sm:px-8 lg:px-16">
            <SectionHeading
              id="stories"
              eyebrow="Customer stories"
              title="Real stories from real operations — coming soon."
              description="We will share customer stories once VESPER S customers have used it in live operations and approved what we publish. Until then, the best way to judge VESPER S is to try it with your own jobs, teams and equipment."
            />
            <div className="mt-8">
              <ButtonLink href={routes.signUp} icon="arrow">
                Start your free trial
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <PageContainer as="section" aria-labelledby="value" className="py-14">
        <h2 id="value" className="sr-only">
          What VESPER S helps you achieve
        </h2>
        <div className="grid gap-8 md:grid-cols-3 md:divide-x md:divide-border">
          {benefits.map((benefit) => (
            <FeatureCard
              key={benefit.title}
              {...benefit}
              variant="inline"
              className="md:px-6 first:md:pl-0"
            />
          ))}
        </div>
      </PageContainer>

      <CTASection
        title="Run your mining service business on VESPER S."
        description={`Get started with VESPER S free for ${pricingConfig.trialDays} days. No credit card required.`}
      />
    </>
  );
}
